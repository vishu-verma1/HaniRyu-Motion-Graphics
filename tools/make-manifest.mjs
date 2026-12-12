// Generates manifest.js (read by gallery/index.html via <script>, which works from file://) from manifest.json.
import fs from 'node:fs'; import { ROOT, loadManifest } from './lib.mjs';
const m = loadManifest();
fs.writeFileSync(ROOT + 'manifest.js', '/* GENERATED from manifest.json by tools/make-manifest.mjs — edit manifest.json instead. */\nwindow.HR_MANIFEST = ' + JSON.stringify(m, null, 1) + ';\n');
console.log('manifest.js written for', m.length, 'templates');
