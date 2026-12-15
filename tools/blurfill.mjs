#!/usr/bin/env node
/* Blur-fill: put an image or video that does not fill the frame on top of a blurred, dimmed copy of itself
 * (instead of black bars). For manga pages, panels, phone-shaped clips, anything not 16:9 / 9:16.
 *
 *   node tools/blurfill.mjs <input> [output] [--aspect 16:9|9:16] [--blur 40] [--dim 0.45]
 *                           [--fps 60] [--duration 6] [--scale 1.0] [--keep-audio]
 *   input: image (png/jpg/webp) or video. Images become a still clip of --duration seconds (default 6).
 *   --scale 0.9 shrinks the sharp layer a little so more blurred background shows (default 1 = fit inside the frame).
 * Output: exports/blurfill/<name>.mp4 (H.264, yuv420p, 1920x1080 or 1080x1920).
 * Only your own / licensed material belongs here; a blurred background does not change who owns it. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadSettings } from './lib.mjs';

const args = process.argv.slice(2), pos = [], o = {};
for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) { const k = args[i].slice(2); o[k] = (args[i + 1] && !args[i + 1].startsWith('--')) ? args[++i] : true; } else pos.push(args[i]); }
const input = pos[0];
if (!input || !fs.existsSync(input)) { console.error('usage: node tools/blurfill.mjs <image|video> [output] [--aspect 16:9|9:16] [--blur 40] [--dim 0.45] [--fps 60] [--duration 6] [--scale 1] [--keep-audio]'); process.exit(1); }
const vertical = o.aspect === '9:16', W = vertical ? 1080 : 1920, H = vertical ? 1920 : 1080;
const blur = Math.max(1, +(o.blur ?? 40)), dim = Math.min(0.95, Math.max(0, +(o.dim ?? 0.45))), scale = Math.min(1, Math.max(0.3, +(o.scale ?? 1)));
let fps = +o.fps; try { if (!fps) fps = loadSettings().fps || 60; } catch { fps = fps || 60; }
const isImage = /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i.test(input);
const name = path.basename(input).replace(/\.[^.]+$/, '');
const out = pos[1] || path.join(ROOT, 'exports', 'blurfill', `${name}${vertical ? '_9x16' : ''}.mp4`);
fs.mkdirSync(path.dirname(out), { recursive: true });

/* blur at 1/8 size (fast, and a soft blur is the goal anyway), scale back up; fill = "increase" + crop so no edge shows */
const sw = Math.round(W * scale / 2) * 2, sh = Math.round(H * scale / 2) * 2, r = Math.max(1, Math.round(blur / 8));
const fc = [
  `[0:v]split=2[a][b]`,
  `[a]scale=${W / 8}:${H / 8}:force_original_aspect_ratio=increase,crop=${W / 8}:${H / 8},gblur=sigma=${r},scale=${W}:${H}:flags=bicubic,eq=brightness=${(-dim * 0.5).toFixed(3)}:saturation=${(1 - dim * 0.3).toFixed(2)}[bg]`,
  `[b]scale=${sw}:${sh}:force_original_aspect_ratio=decrease:flags=lanczos,setsar=1[fg]`,
  `[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p,fps=${fps}[v]`,
].join(';');
const ff = ['-y', '-loglevel', 'error'];
if (isImage) ff.push('-loop', '1', '-t', String(o.duration || 6));
ff.push('-i', input, '-filter_complex', fc, '-map', '[v]');
if (!isImage && o['keep-audio']) ff.push('-map', '0:a?', '-c:a', 'aac', '-b:a', '192k');
ff.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-movflags', '+faststart', out);
const res = spawnSync('ffmpeg', ff, { stdio: 'inherit' });
if (res.status !== 0) { console.error('ffmpeg failed'); process.exit(1); }
console.log('blur-fill ->', out);
