#!/usr/bin/env node
/* HaniRyu sound: turns a cue list into a mixed sound-effects track and muxes it into a video.
 *
 *   Library:  mixCues({ cues, duration, volumeDb }) → { path } · muxAudio({ video, wav, music, musicDb, duration })
 *   CLI:      node tools/sound.mjs --cues clip.cues.json --duration 8 --out clip.sfx.wav
 *             node tools/sound.mjs --mux clip.mp4 --wav clip.sfx.wav [--music bed.mp3 --music-db -22]
 *
 * A cue is { kind, at, gain }: kind ∈ tick | whoosh | chime | impact | riser (see 13_Sound_Effects/sounds.json),
 * at = seconds from the start of the clip. Cues come from the templates themselves (window.__cues() in the engine),
 * so the sound is locked to the animation and re-flows when you change the duration or the text.
 * Mixing is deterministic: the same cues always produce the same file (small pitch/pan variation is seeded). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, makeOpt } from './lib.mjs';

export const RATE = 48000;
export const TARGET_PEAK_DB = -12;
export const loadSounds = () => JSON.parse(fs.readFileSync(path.join(ROOT, '13_Sound_Effects/sounds.json'), 'utf8'));

/** Minimal RIFF/WAVE reader: PCM 8/16/24/32-bit or float32, any channel count → mono Float32Array + sample rate. */
export function parseWav(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error('not a WAV file');
  let off = 12, fmt = null, data = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4), body = off + 8;
    if (id === 'fmt ') fmt = { tag: buf.readUInt16LE(body), ch: buf.readUInt16LE(body + 2), rate: buf.readUInt32LE(body + 4), bits: buf.readUInt16LE(body + 14) };
    if (id === 'data') { data = buf.subarray(body, Math.min(buf.length, body + size)); break; }
    off = body + size + (size % 2);
  }
  if (!fmt || !data) throw new Error('WAV without fmt/data chunk');
  const bps = fmt.bits / 8, frames = Math.floor(data.length / (bps * fmt.ch)), out = new Float32Array(frames);
  const read = (o) => fmt.tag === 3 ? data.readFloatLE(o) : fmt.bits === 16 ? data.readInt16LE(o) / 32768 : fmt.bits === 24 ? data.readIntLE(o, 3) / 8388608 : fmt.bits === 32 ? data.readInt32LE(o) / 2147483648 : (data[o] - 128) / 128;
  for (let i = 0; i < frames; i++) { let sum = 0; for (let c = 0; c < fmt.ch; c++) sum += read((i * fmt.ch + c) * bps); out[i] = sum / fmt.ch; }
  return { samples: out, rate: fmt.rate };
}

function writeWav16(file, L, R, rate) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  const q = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) { buf.writeInt16LE(q(L[i]), 44 + i * 4); buf.writeInt16LE(q(R[i]), 46 + i * 4); }
  fs.writeFileSync(file, buf);
}

const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Mix cues into a stereo 48 kHz WAV, normalised to a −12 dBFS peak (+ volumeDb master offset). */
export function mixCues({ cues, duration, out, volumeDb = 0, seed = 7, sounds = loadSounds() }) {
  const N = Math.ceil(duration * RATE), L = new Float32Array(N), R = new Float32Array(N), cache = {}, rnd = mulberry32(seed);
  const load = (kind) => cache[kind] ??= (() => { const def = sounds[kind]; if (!def) return null; const w = parseWav(fs.readFileSync(path.join(ROOT, '13_Sound_Effects', def.file))); return { def, ...w }; })();
  for (const c of cues) {
    const snd = load(c.kind); if (!snd) { console.warn(`sound: unknown cue kind "${c.kind}" ignored`); continue; }
    const r1 = rnd(), r2 = rnd();                                  // always consume, so adding a cue never changes the others
    const pitch = 1 + (r1 * 2 - 1) * (snd.def.pitchVariation || 0), step = (snd.rate / RATE) * pitch;
    const pan = (r2 * 2 - 1) * (snd.def.pan || 0), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    const gain = (snd.def.gain ?? 1) * (c.gain ?? 1) * Math.SQRT2;  // ×√2 compensates the equal-power pan law at centre
    const start = Math.round(c.at * RATE), len = Math.floor((snd.samples.length - 1) / step);
    for (let i = 0; i < len; i++) {
      const o = start + i; if (o < 0 || o >= N) continue;
      const x = i * step, k = Math.floor(x), f = x - k, v = (snd.samples[k] * (1 - f) + snd.samples[k + 1] * f) * gain;
      const tail = Math.min(1, (N - o) / (RATE * 0.03));           // 30 ms fade if a sound runs past the end of the clip
      L[o] += v * gl * tail; R[o] += v * gr * tail;
    }
  }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  // normalise the effects bed so its loudest moment peaks at TARGET_PEAK_DB, then apply the master volume.
  // (−12 dBFS: clearly audible on its own, leaves headroom to sit under narration; lower `volume` to go quieter.)
  const k = peak ? 10 ** ((TARGET_PEAK_DB + volumeDb) / 20) / peak : 1;
  for (let i = 0; i < N; i++) { L[i] *= k; R[i] *= k; }
  writeWav16(out, L, R, RATE);
  return { path: out, peakDb: peak ? +(TARGET_PEAK_DB + volumeDb).toFixed(1) : -Infinity };
}

/** Replace/add the audio track of `video` with `wav` (+ optional looped music bed with fades). Video stream is copied untouched. */
export function muxAudio({ video, wav, music, musicDb = -22, duration }) {
  const ext = path.extname(video).slice(1), tmp = video.replace(/\.[^.]+$/, '') + '.mux.' + ext;
  const codec = { mp4: ['-c:a', 'aac', '-b:a', '192k'], webm: ['-c:a', 'libopus', '-b:a', '160k'], mov: ['-c:a', 'pcm_s16le'] }[ext];
  if (!codec) throw new Error(`cannot mux audio into .${ext}`);
  const mf = music ? path.resolve(ROOT, music) : null; if (mf && !fs.existsSync(mf)) throw new Error(`music file not found: ${music}`);
  const fade = Math.min(1.5, duration / 4);
  const filter = mf
    ? `[2:a]atrim=0:${duration},asetpts=PTS-STARTPTS,afade=t=in:d=${fade},afade=t=out:st=${Math.max(0, duration - fade)}:d=${fade},volume=${musicDb}dB[m];[1:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9[a]`
    : '[1:a]alimiter=limit=0.9[a]';
  const args = ['-y', '-loglevel', 'error', '-i', video, '-i', wav, ...(mf ? ['-stream_loop', '-1', '-i', mf] : []),
    '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', ...codec, '-t', String(duration), tmp];
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.status !== 0) { fs.rmSync(tmp, { force: true }); throw new Error('ffmpeg mux failed: ' + (r.stderr || '').trim().split('\n').slice(-3).join(' ')); }
  fs.renameSync(tmp, video);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = makeOpt(args);
  if (opt('cues', null)) {
    const j = JSON.parse(fs.readFileSync(opt('cues'), 'utf8')), cues = Array.isArray(j) ? j : j.cues;
    const r = mixCues({ cues, duration: +opt('duration', j.duration || 10), out: opt('out', 'sfx.wav'), volumeDb: +opt('volume', 0) });
    console.log(`mixed ${cues.length} cues -> ${r.path} (peak ${r.peakDb} dBFS)`);
  } else if (opt('mux', null)) {
    const v = opt('mux'), d = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], { encoding: 'utf8' }).stdout;
    muxAudio({ video: v, wav: opt('wav'), music: opt('music', null), musicDb: +opt('music-db', -22), duration: d }); console.log('audio muxed into', v);
  } else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
}
