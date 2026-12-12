#!/usr/bin/env node
/* HaniRyu renderer — frame-exact capture of a template with headless Chrome, encoded by ffmpeg.
 *
 *   node tools/render.mjs <template-id|all> [options]
 *     --config  my.json        override template defaults (see samples/*.json)
 *     --theme   name|file.json look & feel: colours + fonts (see themes/). Default = HaniRyu brand.
 *     --aspect  16:9|9:16      landscape 1920×1080 (default) or vertical 1080×1920 (Shorts / Reels / TikTok)
 *     --out     name           output basename (default: template id, "_9x16" added for vertical)
 *     --format  mp4|prores|webm|png|still   (default mp4)
 *     --transparent            alpha export (use with prores | webm | png)
 *     --fps N                  frame rate (default: settings.json → 60; a config may set "fps" too)
 *     --duration N             override length in seconds
 *     --jobs N                 parallel Chrome pages capturing frames (default: half your CPU cores, max 6)
 *     --fast                   capture JPEG instead of PNG for opaque exports — faster, visually lossless at q95
 *     --sound / --no-sound     bake the template's sound cues into the video (default: settings.json → on; off for --transparent
 *                              overlays unless you pass --sound). Also writes <name>.sfx.wav + <name>.cues.json for your editor.
 *     --music file.mp3         optional music bed under the effects (looped, faded)   --music-db -22   --sound-db 0 (master)
 *     --still T                write a single PNG at time T seconds (to exports/previews)
 *     --contact                write a 6-frame contact sheet PNG (for review)
 *     --thumb                  YouTube thumbnail: the finished frame as a 1280×720 JPEG (--format png for PNG) in exports/thumbnails.
 *                              `render.mjs thumbs --thumb` renders every thumbnail template.
 *     --dir exports/final      output directory
 *     --list-themes            print the available themes and exit
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { mixCues, muxAudio } from './sound.mjs';
import { ROOT, loadManifest, templateUrl, launchBrowser, makeOpt, loadSettings, loadTheme, listThemes, sizeFor } from './lib.mjs';

const args = process.argv.slice(2);
const target = args[0];
const opt = makeOpt(args);
if (opt('list-themes', false)) { console.log(listThemes().join('\n')); process.exit(0); }
if (!target || target === '--help') { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0]); process.exit(0); }

const manifest = loadManifest();
const thumb = !!opt('thumb', false), fmt = opt('format', thumb ? 'jpg' : 'mp4');
const transparent = !!opt('transparent', false);
const settings = loadSettings();
const cfgFile = opt('config', null);
const override = cfgFile ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {};
const fps = +opt('fps', override.fps ?? settings.fps); delete override.fps;
if (opt('duration', null)) override.duration = +opt('duration');
if (opt('theme', null)) override.theme = { ...loadTheme(opt('theme')), ...(typeof override.theme === 'object' ? override.theme : {}) };
const aspect = opt('aspect', override.aspect || settings.aspect);
if (thumb && aspect !== '16:9') { console.error('--thumb is 16:9 only'); process.exit(1); }
if (!['16:9', '9:16'].includes(aspect)) { console.error('--aspect must be 16:9 or 9:16'); process.exit(1); }
override.aspect = aspect;
const portrait = aspect === '9:16', size = sizeFor(aspect);
const jobs = Math.max(1, +opt('jobs', Math.min(6, Math.max(1, Math.floor(os.cpus().length / 2)))));
const jpeg = !!opt('fast', false) && !transparent;
/* sound: CLI flag > config file "sound" (bool or object) > settings.json; transparent overlays default to silent */
const sc = typeof override.sound === 'object' ? override.sound : override.sound === undefined ? {} : { enabled: !!override.sound };
const sset = { ...settings.sound, ...sc };
const soundOn = opt('no-sound', false) ? false : opt('sound', false) ? true : sc.enabled ?? (transparent ? false : sset.enabled);
const musicFile = opt('music', sset.music) || null, musicDb = +opt('music-db', sset.musicVolume), soundDb = +opt('sound-db', sset.volume);
const sub = transparent ? 'transparent' : 'final';
const outDir = path.resolve(ROOT, opt('dir', thumb ? 'exports/thumbnails' : fmt === 'still' || opt('still', null) || opt('contact', false) ? 'exports/previews' : 'exports/' + sub));
fs.mkdirSync(outDir, { recursive: true });

const list = target === 'all' ? manifest : target === 'thumbs' ? manifest.filter((m) => m.category === 'Thumbnail') : manifest.filter((m) => m.id === target);
if (!list.length) { console.error('Unknown template. Available:', manifest.map((m) => m.id).join(', ')); process.exit(1); }

/* One Chrome process per capture worker: tabs of a single headless Chrome compete for "foreground", so parallel screenshots
   on tabs of one browser stall. Separate processes are fully independent (and each gets its own CPU core for painting). */
const browsers = [];
async function openTemplate(m, cfg) {
  const browser = await launchBrowser({ aspect }); browsers.push(browser);
  const page = await browser.newPage();
  await page.setViewport({ ...size, deviceScaleFactor: thumb ? 2 / 3 : 1 }); // 1920×1080 design → 1280×720 thumbnail
  page.on('pageerror', (e) => console.error('  [page error]', e.message));
  page.on('console', (x) => { if (x.type() === 'error') console.error('  [console]', x.text()); });
  await page.evaluateOnNewDocument((o) => { window.HR_OVERRIDE = o; }, cfg);
  await page.goto(templateUrl(m, 'render=1' + (transparent ? '&bg=transparent' : '')), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready===true', { timeout: 60000 });
  return page;
}
const shot = (page) => (jpeg
  ? page.screenshot({ type: 'jpeg', quality: 95, optimizeForSpeed: true })
  : page.screenshot({ type: 'png', omitBackground: transparent, optimizeForSpeed: true }));
const closePool = async () => { await Promise.all(browsers.splice(0).map((b) => b.close().catch(() => {}))); };
const closeAll = closePool;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Capture frames 0..frames-1 on `pool` pages in parallel and hand them to `sink(i, buffer)` strictly in order.
   Memory is bounded: a worker never runs more than `pool.length*3` frames ahead of the writer. */
async function captureFrames(pool, frames, sink, onProgress) {
  const ready = new Map(); let next = 0, written = 0, failed = null;
  const worker = async (page) => {
    while (!failed) {
      const i = next++; if (i >= frames) return;
      while (i - written >= pool.length * 3 && !failed) await sleep(2);
      try { await page.evaluate((t) => __seek(t), i / fps); ready.set(i, await shot(page)); } catch (e) { failed = e; }
    }
  };
  const writer = (async () => {
    while (written < frames && !failed) {
      if (!ready.has(written)) { await sleep(1); continue; }
      const buf = ready.get(written); ready.delete(written);
      await sink(written, buf); written++; onProgress(written);
    }
  })();
  await Promise.all([...pool.map(worker), writer]);
  if (failed) throw failed;
}

try {
for (const m of list) {
  const cfg = JSON.parse(JSON.stringify(override)); if (cfgFile && cfg.template && cfg.template !== m.id) continue;
  delete cfg.template;
  if (portrait && m.portrait !== 'native') console.log(`${m.id}: no native 9:16 layout — the 16:9 layout is fitted to the frame width (see documentation/EXPORT.md)`);
  if (thumb) { // thumbnails: seek to the finished frame, export 1280×720
    const pg = (await openTemplate(m, cfg)); const t = await pg.evaluate('HR.duration'); await pg.evaluate((x) => __seek(x), t);
    const jp = fmt !== 'png', f = path.join(outDir, `${(opt('out', null) && list.length === 1 ? opt('out') : m.id)}.${jp ? 'jpg' : 'png'}`);
    const buf = await pg.screenshot(jp ? { type: 'jpeg', quality: 92 } : { type: 'png' }); fs.writeFileSync(f, buf); console.log('thumbnail ->', f, `(1280×720, ${(buf.length / 1024).toFixed(0)} KB${buf.length > 2e6 ? ' — over YouTube\'s 2 MB limit, use jpg' : ''})`); await closePool(); continue;
  }
  const stillT = opt('still', null), contact = opt('contact', false), single = !!stillT || contact;
  const nPages = single ? 1 : jobs;
  const pool = await Promise.all(Array.from({ length: nPages }, () => openTemplate(m, cfg)));
  const page = pool[0];
  const dur = await page.evaluate('HR.duration'); const frames = Math.round(dur * fps);
  const cues = await page.evaluate('window.__cues()');
  const base = (opt('out', null) && list.length === 1 ? opt('out') : m.id) + (portrait ? '_9x16' : '');
  if (stillT) { await page.evaluate((t) => __seek(t), +stillT); const f = path.join(outDir, `${base}_t${stillT}.png`); fs.writeFileSync(f, await page.screenshot({ type: 'png', omitBackground: transparent })); console.log('still ->', f); await closePool(); continue; }
  if (contact) {
    const times = [0.25, 0.12, 0.28, 0.5, 0.75, 0.97].map((p, i) => (i === 0 ? 0.3 : dur * p)); const tmp = [];
    for (let i = 0; i < times.length; i++) { await page.evaluate((t) => __seek(t), times[i]); const f = path.join(outDir, `.c${i}.png`); fs.writeFileSync(f, await page.screenshot({ type: 'png', omitBackground: transparent })); tmp.push(f); }
    const f = path.join(outDir, `${base}_contact.png`);
    const cols = portrait ? 3 : 2, tw = size.width / cols, th = Math.round((tw * size.height) / size.width);
    const layout = tmp.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|');
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...tmp.flatMap((x) => ['-i', x]), '-filter_complex', `${tmp.map((_, i) => `[${i}:v]scale=${tw}:-1[s${i}]`).join(';')};${tmp.map((_, i) => `[s${i}]`).join('')}xstack=inputs=6:layout=${layout}`, '-frames:v', '1', f]);
    tmp.forEach((x) => fs.unlinkSync(x)); console.log('contact ->', f); await closePool(); continue;
  }
  const ext = { mp4: 'mp4', prores: 'mov', webm: 'webm', png: 'png' }[fmt]; if (!ext) { console.error('bad --format'); process.exit(1); }
  const out = fmt === 'png' ? path.join(outDir, base) : path.join(outDir, `${base}.${ext}`);
  if (fmt === 'png') fs.mkdirSync(out, { recursive: true });
  const common = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', jpeg ? 'mjpeg' : 'png', '-i', '-'];
  const enc = {
    mp4: ['-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709'],
    prores: ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', transparent ? 'yuva444p10le' : 'yuv444p10le', '-vendor', 'apl0', '-qscale:v', '9'],
    webm: ['-c:v', 'libvpx-vp9', '-pix_fmt', transparent ? 'yuva420p' : 'yuv420p', '-crf', '24', '-b:v', '0', '-auto-alt-ref', '0', '-row-mt', '1'],
  };
  const ff = fmt === 'png' ? null : spawn('ffmpeg', [...common, ...enc[fmt], out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  const sink = async (i, buf) => {
    if (!ff) { fs.writeFileSync(path.join(out, `${base}_${String(i).padStart(4, '0')}.png`), buf); return; }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  };
  await captureFrames(pool, frames, sink, (n) => { if (n % 15 === 0) process.stdout.write(`\r${m.id}: frame ${n}/${frames} (${nPages} job${nPages > 1 ? 's' : ''})`); });
  if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
  let audioNote = '';
  if (soundOn && fmt !== 'png') {
    const wav = path.join(outDir, `${base}.sfx.wav`), exactDur = frames / fps;
    const mix = mixCues({ cues, duration: exactDur, out: wav, volumeDb: soundDb });
    fs.writeFileSync(path.join(outDir, `${base}.cues.json`), JSON.stringify({ template: m.id, duration: dur, fps, cues }, null, 1));
    muxAudio({ video: out, wav, music: musicFile, musicDb, duration: exactDur });
    audioNote = ` + sound (${cues.length} cues${musicFile ? ' + music' : ''}, peak ${mix.peakDb} dBFS)`;
  }
  const mb = fmt === 'png' ? '' : ` (${(fs.statSync(out).size / 1048576).toFixed(1)} MB)`;
  console.log(`\r${m.id}: ${frames} frames @${fps}fps ${size.width}×${size.height} in ${((Date.now() - t0) / 1000).toFixed(1)}s with ${nPages} job${nPages > 1 ? 's' : ''} -> ${path.relative(ROOT, out)}${mb}${audioNote}`);
  await closePool();
}
} catch (e) { console.error('\nrender failed:', e.message); await closeAll(); process.exit(1); }
await closeAll();
