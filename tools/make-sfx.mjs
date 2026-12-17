#!/usr/bin/env node
/* Generates the HaniRyu sound effects that are SYNTHESISED from maths + ffmpeg (no recordings, no third-party audio → nothing to license
 * and nothing a copyright system can match). Deterministic: the same ffmpeg gives byte-identical files (noise uses fixed seeds).
 *   node tools/make-sfx.mjs            writes any missing files        node tools/make-sfx.mjs --force    rewrites all
 * Each file is peak-normalised to −3 dBFS, 48 kHz mono 16-bit WAV, and recorded in 13_Sound_Effects/sources.json as "synthesised". */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, makeOpt } from './lib.mjs';

const DIR = path.join(ROOT, '13_Sound_Effects'), R = 48000, force = !!makeOpt(process.argv.slice(2))('force', false);
const ev = (expr, d) => `aevalsrc='${expr}':d=${d}:s=${R}`;                         // per-sample maths source (exact envelopes)
const noise = (d, color, seed) => `anoisesrc=d=${d}:c=${color}:seed=${seed}:a=1:r=${R}`;

/* name → { d: seconds, g: [filter_complex graph ending in [out]], what }  — inputs are declared inside the graph with the sources above */
const FX = {
  tick_glass: { what: 'tick variant — bright glassy', d: 0.2, g: `${ev('0.8*sin(2*PI*2900*t)*exp(-38*t)+0.3*sin(2*PI*5800*t)*exp(-52*t)', 0.2)}[out]` },
  tick_wood: { what: 'tick variant — dry wooden', d: 0.12, g: `${ev('0.9*sin(2*PI*760*t)*exp(-62*t)', 0.12)}[a];${noise(0.12, 'white', 31)},bandpass=f=1800:w=1200[n0];${ev('exp(-170*t)', 0.12)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  whoosh_air: { what: 'whoosh variant — airy, brighter', d: 1.0, g: `${noise(1.0, 'pink', 21)},highpass=f=900,lowpass=f=8000[n];${ev('pow(sin(PI*t/1.0),1.6)', 1.0)}[e];[n][e]amultiply[out]` },
  whoosh_low: { what: 'whoosh variant — low, heavy', d: 1.2, g: `${noise(1.2, 'brown', 22)},highpass=f=70,lowpass=f=1300[n];${ev('pow(sin(PI*t/1.2),2)', 1.2)}[e];[n][e]amultiply,volume=2[out]` },
  impact_thud: { what: 'impact variant — short body thud', d: 0.7, g: `${ev('sin(2*PI*(46*t+2*(1-exp(-25*t))))*exp(-6.5*t)', 0.7)}[a];${noise(0.7, 'brown', 23)},lowpass=f=420[n0];${ev('0.5*exp(-20*t)', 0.7)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  impact_crack: { what: 'impact variant — sharp crack + low body', d: 0.9, g: `${noise(0.9, 'white', 7)},highpass=f=1800,lowpass=f=9000[n0];${ev('0.9*exp(-45*t)', 0.9)}[e];[n0][e]amultiply[n];${ev('sin(2*PI*72*t)*exp(-7*t)', 0.9)}[b];[n][b]amix=inputs=2:normalize=0,aecho=0.7:0.5:60:0.25[out]` },
  slash_swish: { what: 'sword / slash swish (for HR.vfx.slash)', d: 0.5, g: `${noise(0.5, 'white', 11)},highpass=f=2200,lowpass=f=11000[n0];${ev('if(lt(t,0.07),t/0.07,exp(-7*(t-0.07)))', 0.5)}[e];[n0][e]amultiply[n];${ev('0.25*exp(-9*t)*sin(2*PI*(5200*t-1500*t*t))', 0.5)}[c];[n][c]amix=inputs=2:normalize=0[out]` },
  zap_arc: { what: 'electric crackle (for HR.vfx.arc)', d: 0.6, g: `${noise(0.6, 'white', 5)},highpass=f=2500[a];${noise(0.6, 'pink', 9)},lowpass=f=6000[b];[a][b]amultiply,volume=8,acrusher=bits=6:mode=lin:mix=0.6[g];${ev('exp(-3.2*t)*(0.6+0.4*sin(2*PI*45*t))', 0.6)}[e];[g][e]amultiply[n];${ev('0.2*(sin(2*PI*120*t)+0.5*sin(2*PI*240*t)+0.3*sin(2*PI*360*t))*exp(-3*t)', 0.6)}[h];[n][h]amix=inputs=2:normalize=0[out]` },
  boom_deep: { what: 'deep boom / sub drop (for shockwaves, big reveals)', d: 2.0, g: `${ev('0.9*exp(-1.9*t)*sin(2*PI*(28*t+12.4*(1-exp(-5*t))))', 2.0)}[a];${noise(2.0, 'brown', 3)},lowpass=f=240[n0];${ev('0.8*exp(-5*t)', 2.0)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  sparkle: { what: 'sparkle / magic glints', d: 1.0, g: `${ev([[0, 3136], [0.07, 3951], [0.15, 4699], [0.24, 5274], [0.34, 6272], [0.47, 7902]].map(([t0, f]) => `0.2*gte(t,${t0})*exp(-9*(t-${t0}))*sin(2*PI*${f}*t)`).join('+'), 1.0)},aecho=0.8:0.6:90:0.3[out]` },
  heartbeat: { what: 'heartbeat (lub-dub) for tension / fear beats', d: 1.3, g: `${ev('gte(t,0)*sin(2*PI*58*t)*exp(-14*t)+0.7*gte(t,0.3)*sin(2*PI*52*(t-0.3))*exp(-14*(t-0.3))', 1.3)},lowpass=f=170[out]` },
  stamp: { what: 'stamp / evidence slam', d: 0.5, g: `${ev('sin(2*PI*(110*t+1.5*(1-exp(-40*t))))*exp(-16*t)', 0.5)}[a];${noise(0.5, 'white', 2)},highpass=f=800,lowpass=f=5000[n0];${ev('0.6*exp(-60*t)', 0.5)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  page_turn: { what: 'page / paper turn (manga pages, documents)', d: 0.8, g: `${noise(0.8, 'pink', 4)},highpass=f=1200,lowpass=f=7000[n];${ev('pow(sin(PI*t/0.8),1.5)*(0.7+0.3*sin(2*PI*38*t))', 0.8)}[e];[n][e]amultiply[out]` },
  swipe_fast: { what: 'swipe — short rising sweep + air, for frame / card swipes', d: 0.45, g: `${ev('0.5*sin(2*PI*(500*t+3500*t*t))*pow(sin(PI*t/0.45),2)', 0.45)}[a];${noise(0.45, 'pink', 41)},highpass=f=1500,lowpass=f=9000[n0];${ev('pow(sin(PI*t/0.45),1.4)', 0.45)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  flip_burst: { what: 'rapid page flutter — manga pages flipping fast (montage start)', d: 0.9, g: `${noise(0.9, 'white', 42)},highpass=f=1500,lowpass=f=8000[n0];${ev('0.9*gte(t,0)*exp(-70*(t-0))+0.9*gte(t,0.06)*exp(-70*(t-0.06))+0.9*gte(t,0.115)*exp(-70*(t-0.115))+0.9*gte(t,0.165)*exp(-70*(t-0.165))+0.9*gte(t,0.21)*exp(-70*(t-0.21))+0.9*gte(t,0.25)*exp(-70*(t-0.25))+0.9*gte(t,0.29)*exp(-70*(t-0.29))+0.9*gte(t,0.325)*exp(-70*(t-0.325))+0.9*gte(t,0.36)*exp(-70*(t-0.36))+0.9*gte(t,0.4)*exp(-70*(t-0.4))+0.9*gte(t,0.45)*exp(-70*(t-0.45))+0.9*gte(t,0.52)*exp(-70*(t-0.52))', 0.9)}[e];[n0][e]amultiply[out]` },
  pop_soft: { what: 'speech-bubble pop', d: 0.22, g: `${ev('0.9*sin(2*PI*(380*t+2200*t*t))*exp(-22*t)', 0.22)}[a];${noise(0.22, 'white', 43)},highpass=f=2500[n0];${ev('0.25*exp(-120*t)', 0.22)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  thump_fall: { what: 'heavy thump with a small second bounce (a figure falling / landing)', d: 1.1, g: `${ev('sin(2*PI*(44*t+3*(1-exp(-14*t))))*exp(-5*t)+0.45*gte(t,0.38)*sin(2*PI*40*(t-0.38))*exp(-9*(t-0.38))', 1.1)}[a];${noise(1.1, 'brown', 44)},lowpass=f=300[n0];${ev('0.4*exp(-14*t)+0.2*gte(t,0.38)*exp(-18*(t-0.38))', 1.1)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  stinger_dark: { what: 'dissonant falling stinger (jump-scare / threat reveal)', d: 1.3, g: `${ev('(0.5*sin(2*PI*(880-300*t)*t)+0.5*sin(2*PI*(932-310*t)*t)+0.3*sin(2*PI*1480*t))*exp(-3.2*t)*(0.75+0.25*sin(2*PI*14*t))', 1.3)}[a];${noise(1.3, 'white', 45)},highpass=f=3000[n0];${ev('0.5*exp(-30*t)', 1.3)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
  drone_dark: { what: 'dark ambient drone bed (mystery sections); 8 s, fades in/out', d: 8, g: `${ev('(0.5*sin(2*PI*55*t)+0.35*sin(2*PI*55.4*t)+0.25*sin(2*PI*82.4*t)+0.18*sin(2*PI*110.7*t))*(0.8+0.2*sin(2*PI*0.25*t))*min(1,t/1.5)*min(1,(8-t)/1.5)', 8)}[a];${noise(8, 'brown', 6)},lowpass=f=300[n0];${ev('0.25*min(1,t/1.5)*min(1,(8-t)/1.5)', 8)}[e];[n0][e]amultiply[n];[a][n]amix=inputs=2:normalize=0[out]` },
};

const REG = path.join(DIR, 'sources.json');
const reg = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8')) : [];
const set = (file, what) => { const e = { file, origin: 'synthesised', license: 'Original — generated by tools/make-sfx.mjs (maths + ffmpeg), no third-party audio', author: 'HaniRyu library', source: 'tools/make-sfx.mjs', retrieved: '', notes: what }; const i = reg.findIndex((x) => x.file === file); i < 0 ? reg.push(e) : (reg[i] = { ...reg[i], ...e }); };

function run(args) { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr.trim().split('\n').slice(-3).join(' ')); }
function peakDb(file) { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }); const m = /max_volume: (-?[\d.]+) dB/.exec(r.stderr); return m ? +m[1] : null; }

let made = 0;
for (const [name, fx] of Object.entries(FX)) {
  const file = path.join(DIR, name + '.wav'); set(name + '.wav', fx.what);
  if (fs.existsSync(file) && !force) continue;
  const tmp = file + '.tmp.wav';
  run(['-filter_complex', fx.g, '-map', '[out]', '-t', String(fx.d), '-ar', String(R), '-ac', '1', '-c:a', 'pcm_s16le', tmp]);
  const pk = peakDb(tmp); if (pk == null || pk < -60) throw new Error(`${name}: generated silence`);
  run(['-i', tmp, '-af', `volume=${(-3 - pk).toFixed(2)}dB`, '-ar', String(R), '-ac', '1', '-c:a', 'pcm_s16le', file]); fs.rmSync(tmp);
  made++; console.log(`  ${name}.wav  ${fx.d}s  (${fx.what})`);
}
// the five original effects: same content, but levelled to −3 dBFS like the rest (the chime was ~30 dB too quiet to be heard in a mix).
// Balance between kinds is set by "gain" in sounds.json, not by file loudness. Idempotent: files already at −3 dBFS are left alone.
for (const f of ['ui_tick.wav', 'whoosh_soft.wav', 'reveal_chime.wav', 'impact_low.wav', 'riser_dark.wav']) {
  const file = path.join(DIR, f); if (!fs.existsSync(file)) continue; const pk = peakDb(file); if (pk == null || Math.abs(pk + 3) < 0.3) continue;
  const tmp = file + '.tmp.wav'; run(['-i', file, '-af', `volume=${(-3 - pk).toFixed(2)}dB`, '-c:a', 'pcm_s16le', tmp]); fs.renameSync(tmp, file); console.log(`  ${f} levelled ${pk.toFixed(1)} → -3 dBFS`);
}
// the five original effects were generated earlier with the one-liners in documentation/SOUND.md
for (const [f, what] of [['ui_tick.wav', 'tick'], ['whoosh_soft.wav', 'whoosh'], ['reveal_chime.wav', 'chime'], ['impact_low.wav', 'impact'], ['riser_dark.wav', 'riser']]) if (fs.existsSync(path.join(DIR, f))) set(f, `original ${what} (ffmpeg one-liner in documentation/SOUND.md)`);
fs.writeFileSync(REG, JSON.stringify(reg, null, 1) + '\n');
console.log(made ? `${made} effect(s) written to 13_Sound_Effects/` : 'all synthesised effects already exist (use --force to rewrite)', '· register updated');
