#!/usr/bin/env node
/* HaniRyu sound: turns a cue list into a mixed sound-effects track and muxes it into a video.
 *
 *   Library:  mixCues({ cues, duration, volumeDb }) → { path } · muxAudio({ video, wav, music, musicDb, duration })
 *   CLI:      node tools/sound.mjs --cues clip.cues.json --duration 8 --out clip.sfx.wav
 *             node tools/sound.mjs --mux clip.mp4 --wav clip.sfx.wav [--music bed.mp3 --music-db -22]
 *             node tools/sound.mjs --import file.mp3 --kind impact --license CC0 --source <url> --author <name>   (real effects, with a licence record)
 *             node tools/sound.mjs --check      (levels + licence records)      node tools/sound.mjs --credits   (description credits + licence list)
 *
 * A cue is { kind, at, gain }: kind ∈ the keys of 13_Sound_Effects/sounds.json (tick whoosh chime impact riser slash zap boom sparkle heartbeat stamp page drone swipe flip pop thump stinger),
 * at = seconds from the start of the clip. Cues come from the templates themselves (window.__cues() in the engine),
 * so the sound is locked to the animation and re-flows when you change the duration or the text.
 * Mixing is deterministic: the same cues always produce the same file (variant choice and small pitch/pan variation are seeded). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, makeOpt, loadSettings } from './lib.mjs';

export const RATE = 48000;
export const TARGET_PEAK_DB = -12;
export const SFX_DIR = path.join(ROOT, '13_Sound_Effects');
export const LICENSES = ['CC0', 'Public Domain', 'Own work', 'YouTube Audio Library', 'CC-BY', 'Paid license'];
export const loadSounds = () => Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(SFX_DIR, 'sounds.json'), 'utf8'))).filter(([k]) => !k.startsWith('_')));
export const readRegister = () => { try { return JSON.parse(fs.readFileSync(path.join(SFX_DIR, 'sources.json'), 'utf8')); } catch { return []; } };
/** WAVs the user imported for a cue kind (13_Sound_Effects/library/<kind>/), as paths relative to 13_Sound_Effects. */
export const libraryFiles = (kind) => { const d = path.join(SFX_DIR, 'library', kind); return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /\.wav$/i.test(f)).sort().map((f) => `library/${kind}/${f}`) : []; };
/** Files a cue kind may play, weighted by repetition. library: 'prefer' (imported files replace the built-in ones when present) | 'mix' | 'off'. */
export function poolFor(kind, def, library = 'prefer') {
  const base = def.files ? def.files.flatMap((f, i) => Array(Math.max(1, def.weights?.[i] ?? 1)).fill(f)) : [def.file];
  const lib = libraryFiles(kind);
  return !lib.length || library === 'off' ? base : library === 'mix' ? [...base, ...lib] : lib;
}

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
export function mixCues({ cues, duration, out, volumeDb = 0, seed = 7, sounds = loadSounds(), library = loadSettings().sound.library ?? 'prefer' }) {
  const N = Math.ceil(duration * RATE), L = new Float32Array(N), R = new Float32Array(N), cache = {}, last = {}, rnd = mulberry32(seed);
  const file = (rel) => cache[rel] ??= parseWav(fs.readFileSync(path.join(SFX_DIR, rel)));
  const load = (kind, r3) => { // pick one variant of this kind (weighted, deterministic; never the same file twice in a row unless the kind opts out)
    const def = sounds[kind]; if (!def) return null; const pool = poolFor(kind, def, library); let i = Math.floor(r3 * pool.length);
    if (def.noRepeat !== false && pool.some((f) => f !== pool[i]) && pool[i] === last[kind]) while (pool[i] === last[kind]) i = (i + 1) % pool.length;
    last[kind] = pool[i]; return { def, ...file(pool[i]) };
  };
  for (const c of cues) {
    const r1 = rnd(), r2 = rnd(), r3 = rnd();                      // always consume, so adding a cue never changes the others
    const snd = load(c.kind, r3); if (!snd) { console.warn(`sound: unknown cue kind "${c.kind}" ignored`); continue; }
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

/* ---------------------------------------------------------------------------------------------------------------------------------
 * Library: bring in REAL sound effects safely. Every imported file gets a record (licence, author, source URL, date) in
 * 13_Sound_Effects/sources.json — that record is your proof if YouTube ever flags a sound. No record → QA fails.
 *   node tools/sound.mjs --import file.mp3 --kind impact --license CC0 --source https://… --author "Name"
 * ------------------------------------------------------------------------------------------------------------------------------- */
const peakOf = (samples) => { let p = 0; for (let i = 0; i < samples.length; i++) p = Math.max(p, Math.abs(samples[i])); return p; };
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const todayISO = () => new Date().toISOString().slice(0, 10);

export function importSound({ input, kind, license, source, author, name, retrieved, notes, force = false }) {
  const sounds = loadSounds();
  if (!sounds[kind]) throw new Error(`unknown --kind "${kind}". Kinds: ${Object.keys(sounds).join(', ')}`);
  if (!LICENSES.includes(license)) throw new Error(`--license must be one of: ${LICENSES.join(' | ')}  (if you are not sure of the licence, do not import the file)`);
  if (!author) throw new Error('--author is required (who made it; "me" for your own recordings)');
  if (!source && license !== 'Own work') throw new Error('--source is required (the page you got the file from, showing its licence)');
  if (!fs.existsSync(input)) throw new Error(`file not found: ${input}`);
  const base = (name || path.basename(input, path.extname(input))).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'sound';
  const dir = path.join(SFX_DIR, 'library', kind); fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, base + '.wav'), rel = `library/${kind}/${base}.wav`;
  if (fs.existsSync(dest) && !force) throw new Error(`${rel} already exists (use --force, or --name)`);
  const maxLen = kind === 'drone' ? 120 : 20, tmp = dest + '.tmp.wav';
  // mono 48 kHz, leading silence trimmed, 5 ms fades (no clicks), peak → −3 dBFS
  const r1 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-t', String(maxLen), '-af', 'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.02,afade=t=in:d=0.005', '-ar', String(RATE), '-ac', '1', '-c:a', 'pcm_s16le', tmp], { encoding: 'utf8' });
  if (r1.status !== 0) { fs.rmSync(tmp, { force: true }); throw new Error('ffmpeg could not read the file: ' + (r1.stderr || '').trim().split('\n').pop()); }
  const w = parseWav(fs.readFileSync(tmp)), pk = db(peakOf(w.samples)); if (!(pk > -60)) { fs.rmSync(tmp, { force: true }); throw new Error('the file is silent'); }
  const dur = w.samples.length / w.rate;
  const r2 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-af', `volume=${(-3 - pk).toFixed(2)}dB,afade=t=out:st=${Math.max(0, dur - 0.01).toFixed(3)}:d=0.01`, '-ar', String(RATE), '-ac', '1', '-c:a', 'pcm_s16le', dest], { encoding: 'utf8' });
  fs.rmSync(tmp, { force: true }); if (r2.status !== 0) throw new Error('ffmpeg normalise failed');
  const reg = readRegister().filter((e) => e.file !== rel);
  reg.push({ file: rel, kind, origin: 'library', license, author, source: source || 'own', retrieved: retrieved || todayISO(), notes: notes || '' });
  fs.writeFileSync(path.join(SFX_DIR, 'sources.json'), JSON.stringify(reg, null, 1) + '\n');
  return { file: rel, seconds: +dur.toFixed(2), license };
}

const walkWav = (d, base = d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walkWav(path.join(d, e.name), base) : /\.wav$/i.test(e.name) ? [path.relative(base, path.join(d, e.name)).split(path.sep).join('/')] : []) : [];

/** Problems with the sound set (empty array = fine): files decode, aren't clipped/silent, and EVERY file has a licence record. */
export function checkSounds() {
  const bad = [], sounds = loadSounds(), reg = readRegister(), byFile = Object.fromEntries(reg.map((e) => [e.file, e]));
  const all = walkWav(SFX_DIR), used = new Set();
  for (const [kind, def] of Object.entries(sounds)) for (const f of [...(def.files || [def.file]), ...libraryFiles(kind)]) used.add(f);
  for (const f of used) if (!all.includes(f)) bad.push(`sounds.json uses ${f} but the file is missing`);
  for (const f of all) {
    let w; try { w = parseWav(fs.readFileSync(path.join(SFX_DIR, f))); } catch (e) { bad.push(`${f}: not a readable WAV (${e.message})`); continue; }
    const pk = db(peakOf(w.samples)), dur = w.samples.length / w.rate;
    if (pk > -0.5) bad.push(`${f}: peaks at ${pk.toFixed(1)} dBFS (clipping risk)`); if (pk < -30) bad.push(`${f}: nearly silent (${pk.toFixed(1)} dBFS)`); if (dur < 0.03) bad.push(`${f}: shorter than 30 ms`);
    const e = byFile[f];
    if (!e) { bad.push(`${f}: NO licence record in sources.json (copyright proof missing)`); continue; }
    if (f.startsWith('library/')) {
      if (!LICENSES.includes(e.license)) bad.push(`${f}: licence "${e.license}" is not one of ${LICENSES.join(' | ')}`);
      if (!e.author) bad.push(`${f}: record has no author`); if (!e.source) bad.push(`${f}: record has no source`); if (!e.retrieved) bad.push(`${f}: record has no retrieved date`);
      if (!Object.keys(sounds).includes(f.split('/')[1])) bad.push(`${f}: folder is not a known cue kind`);
    }
  }
  for (const e of reg) if (!all.includes(e.file)) bad.push(`sources.json lists ${e.file} but the file is missing`);
  return bad;
}

export function creditsText() {
  const reg = readRegister(), lib = reg.filter((e) => e.origin === 'library'), syn = reg.filter((e) => e.origin === 'synthesised').length, ccby = lib.filter((e) => e.license === 'CC-BY');
  const out = [`Sound effects: ${syn} synthesised in-house (original, no third-party audio)${lib.length ? `, ${lib.length} from the library below` : ''}.`, ''];
  if (lib.length) { out.push('Library files (keep this list; it is your licence proof):'); lib.forEach((e) => out.push(`  ${e.file} — ${e.license} — ${e.author} — ${e.source} — retrieved ${e.retrieved}`)); out.push(''); }
  if (ccby.length) { out.push('PUT THIS IN THE VIDEO DESCRIPTION (CC-BY requires credit):'); ccby.forEach((e) => out.push(`  "${e.notes || path.basename(e.file, '.wav')}" by ${e.author} (${e.source}) — CC BY`)); }
  else out.push('No attribution lines needed (no CC-BY files).');
  return out.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = makeOpt(args);
  if (opt('cues', null)) {
    const j = JSON.parse(fs.readFileSync(opt('cues'), 'utf8')), cues = Array.isArray(j) ? j : j.cues;
    const r = mixCues({ cues, duration: +opt('duration', j.duration || 10), out: opt('out', 'sfx.wav'), volumeDb: +opt('volume', 0) });
    console.log(`mixed ${cues.length} cues -> ${r.path} (peak ${r.peakDb} dBFS)`);
  } else if (opt('import', null)) {
    try { const r = importSound({ input: opt('import'), kind: opt('kind', ''), license: opt('license', ''), source: opt('source', ''), author: opt('author', ''), name: opt('name', ''), retrieved: opt('retrieved', ''), notes: opt('notes', ''), force: !!opt('force', false) });
      console.log(`imported -> 13_Sound_Effects/${r.file} (${r.seconds}s, ${r.license}). Recorded in sources.json. Keep the source page / licence proof (screenshot or PDF) with your project files.`); }
    catch (e) { console.error('import failed:', e.message); process.exit(1); }
  } else if (opt('check', false)) {
    const bad = checkSounds(); if (bad.length) { console.error(bad.map((b) => '  ✗ ' + b).join('\n')); process.exit(1); } console.log('sound set OK: all files decode, none clipped, every file has a licence record');
  } else if (opt('credits', false)) console.log(creditsText());
  else if (opt('mux', null)) {
    const v = opt('mux'), d = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], { encoding: 'utf8' }).stdout;
    muxAudio({ video: v, wav: opt('wav'), music: opt('music', null), musicDb: +opt('music-db', -22), duration: d }); console.log('audio muxed into', v);
  } else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
}
