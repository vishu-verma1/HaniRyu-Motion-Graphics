// Bundles samples/*.json, themes/*.json and 13_Sound_Effects/sounds.json into gallery/data.js so the gallery works from file:// (no server needed).
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './lib.mjs';
const bundle = (dir) => Object.fromEntries(fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.endsWith('.json')).map((f) => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(ROOT, dir, f), 'utf8'))]) : []);
const samples = bundle('samples'), themes = bundle('themes'), sounds = JSON.parse(fs.readFileSync(path.join(ROOT, '13_Sound_Effects/sounds.json'), 'utf8'));
fs.writeFileSync(path.join(ROOT, 'gallery/data.js'), `window.HR_SAMPLES = ${JSON.stringify(samples, null, 1)};\nwindow.HR_THEMES = ${JSON.stringify(themes, null, 1)};\nwindow.HR_SOUNDS = ${JSON.stringify(sounds, null, 1)};\n`);
console.log('samples bundled:', Object.keys(samples).join(', ')); console.log('themes bundled:', Object.keys(themes).join(', '));
