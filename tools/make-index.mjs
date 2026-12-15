// Writes the standard index.html shell for every template folder listed in manifest.json
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, loadManifest } from './lib.mjs';
const manifest = loadManifest();
for (const t of manifest) {
  const dir = path.join(ROOT, t.folder, t.id); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>HaniRyu · ${t.name}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="../../_engine/engine.css">
<link rel="stylesheet" href="../../_engine/templates.css">
</head><body>
<script src="../../_engine/engine.js"></script>
<script src="../../_engine/vfx.js"></script>
<script src="template.js"></script>
<script>HR.start();</script>
</body></html>
`);
}
console.log('index.html written for', manifest.length, 'templates');
