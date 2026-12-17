#!/usr/bin/env node
/* Bakes a "sticker" look into a cutout PNG (transparent background): solid outline + soft drop shadow, so cutouts pop off a scene
 * without any CSS filter at render time (heavy filters can crash headless Chrome).
 *   node tools/sticker.mjs <cutout.png> [out.png] [--width 14] [--color white|accent|#hex] [--shadow 1]
 * Default output: <name>_sticker.png next to the input. Colours: white = the brand warm white. */
import fs from 'node:fs'; import path from 'node:path';
import { launchBrowser, makeOpt } from './lib.mjs';
const args = process.argv.slice(2), pos = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const opt = makeOpt(args), input = pos[0]; if (!input) { console.error('usage: node tools/sticker.mjs <cutout.png> [out.png] [--width 14] [--color white|accent|#hex] [--shadow 1]'); process.exit(1); }
const out = pos[1] || input.replace(/(\.\w+)$/, '_sticker.png'), width = +opt('width', 14), shadow = +opt('shadow', 1);
const named = { white: '#efe9df', accent: '#c8232c', gold: '#b89b5e' }, c = String(opt('color', 'white')), color = named[c] || c;
const b64 = fs.readFileSync(input).toString('base64'), browser = await launchBrowser(), page = await browser.newPage();
const png = await page.evaluate(async ({ b64, width, color, shadow }) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const P = width * 2 + 50, W = img.width + P * 2, H = img.height + P * 2, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const tint = document.createElement('canvas'); tint.width = img.width; tint.height = img.height; const t = tint.getContext('2d'); t.drawImage(img, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, img.width, img.height);
  const ring = document.createElement('canvas'); ring.width = W; ring.height = H; const r = ring.getContext('2d');
  for (let a = 0; a < 72; a++) { const an = (a / 72) * Math.PI * 2; r.drawImage(tint, P + Math.cos(an) * width, P + Math.sin(an) * width); }
  r.drawImage(tint, P, P);
  if (shadow) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 28; x.shadowOffsetY = 14; }
  x.drawImage(ring, 0, 0); x.shadowColor = 'transparent'; x.drawImage(img, P, P);
  return cv.toDataURL('image/png').split(',')[1];
}, { b64, width, color, shadow });
fs.writeFileSync(out, Buffer.from(png, 'base64')); await browser.close(); console.log('sticker written:', out);
