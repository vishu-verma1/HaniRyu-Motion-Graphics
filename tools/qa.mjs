#!/usr/bin/env node
/* QA: loads every template in 4 modes and checks page errors, text leaving the frame and theme leaks.
     default   – template defaults, 16:9
     stress    – every long string + a long Hindi sentence, 16:9
     portrait  – 9:16 with stress text
     (default mode also checks the sound cue list; --cues prints it)
     theme     – wild theme colours; fails if any brand colour (red/gold/warm white/muted) is still painted anywhere
   node tools/qa.mjs [--shots] [--cues] [--only id] [--modes default,stress]   (--shots writes stills to exports/previews/qa/) */
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, loadManifest, templateUrl, launchBrowser, makeOpt, sizeFor } from './lib.mjs';
const args = process.argv.slice(2), opt = makeOpt(args), shots = !!opt('shots', false), only = opt('only', null);
const MODES = String(opt('modes', 'default,stress,portrait,theme')).split(',');
const EXTRA = ' — यह एक बहुत लंबा हिंदी वाक्य है जो overflow test करने के लिए जोड़ा गया है';
const SKIP = /^(id|from|to|highlight|focusNode|type|color|side|style|confidence|image|sceneImage|slotImage|backgroundImage|imagePosition|focusPoint|number|date|tag|source|sceneRef|label|kicker|handle|stamp|badge|aspect|theme)$/;
const stress = (o, k = '') => Array.isArray(o) ? o.map((x) => stress(x, k)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([kk, v]) => [kk, stress(v, kk)])) : typeof o === 'string' && o.length > 12 && !SKIP.test(k) ? o + EXTRA : o;
const WILD = { bg: '#100a22', accent: '#00e676', accent2: '#2979ff', text: '#ffff8d', muted: '#ff80ab' };

const browser = await launchBrowser();
let bad = 0; if (shots) fs.mkdirSync(path.join(ROOT, 'exports/previews/qa'), { recursive: true });

for (const m of loadManifest().filter((x) => !only || x.id === only)) for (const mode of MODES) {
  const portrait = mode === 'portrait', size = sizeFor(portrait ? '9:16' : '16:9');
  const page = await browser.newPage(); await page.setViewport(size); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (x) => x.type() === 'error' && errs.push(x.text()));
  const pre = mode === 'theme' ? { theme: WILD } : portrait ? { aspect: '9:16' } : {};
  await page.evaluateOnNewDocument((o) => { window.HR_OVERRIDE = o; }, pre);
  await page.goto(templateUrl(m, 'render=1')); await page.waitForFunction('window.__ready===true');
  if (mode === 'stress' || portrait) { const d = await page.evaluate('JSON.parse(JSON.stringify(HR.tpl.defaults))'); await page.evaluate((c) => HR.rebuild(c), { ...stress(d), ...pre }); }
  const dur = await page.evaluate('HR.duration'); await page.evaluate((t) => __seek(t), dur * 0.8);
  const out = await page.evaluate((mode, W, H) => { const res = [];
    if (mode !== 'theme') document.querySelectorAll('#stage *').forEach((e) => { if (e.closest('.hr-bg') || e.closest('svg')) return; const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
      const r = e.getBoundingClientRect(); if (!r.width) return; const cs = getComputedStyle(e); if (cs.webkitTextStrokeWidth !== '0px' && cs.color === 'rgba(0, 0, 0, 0)') return;
      let op = 1, p = e; while (p && p.id !== 'stage') { op *= +getComputedStyle(p).opacity; p = p.parentElement; } if (op < 0.4) return;
      if (r.left < 20 || r.right > W - 20 || r.top < 10 || r.bottom > H - 10) res.push(`out-of-frame: "${e.textContent.trim().slice(0, 40)}" [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
      if (e.scrollHeight > e.clientHeight + 4 && cs.overflow !== 'visible' && !e.classList.contains('w') && !cs.webkitLineClamp.match(/^\d/)) res.push(`clipped: "${e.textContent.trim().slice(0, 40)}"`); });
    else { // theme leak scan: any painted colour equal to a brand colour is a hard-coded colour that ignores the theme
      const BRAND = { red: [200, 35, 44], gold: [184, 155, 94], 'warm white': [239, 233, 223], muted: [141, 138, 132] };
      const props = ['color', 'backgroundColor', 'borderTopColor', 'borderLeftColor', 'borderBottomColor', 'borderRightColor', 'fill', 'stroke', 'webkitTextStrokeColor', 'boxShadow', 'backgroundImage'];
      const cv = document.createElement('canvas').getContext('2d'); const seen = new Set();
      const toRGB = (s) => { // normalise rgb()/rgba()/color(srgb …) tokens to 0-255 triplets
        const out = []; for (const t of s.match(/(?:rgba?|color)\([^)]*\)/g) || []) { const n = t.match(/[\d.]+/g).map(Number); if (t.startsWith('color(')) out.push(n.slice(0, 3).map((v) => Math.round(v * 255))); else out.push(n.slice(0, 3)); } return out; };
      document.querySelectorAll('#stage *').forEach((e) => { if (e.closest('.hr-bg') && !e.classList.contains('bg-glow')) return; const cs = getComputedStyle(e);
        for (const p of props) for (const c of toRGB(cs[p] || '')) for (const [name, b] of Object.entries(BRAND)) if (Math.abs(c[0] - b[0]) <= 2 && Math.abs(c[1] - b[1]) <= 2 && Math.abs(c[2] - b[2]) <= 2) { const k = `${name}:${e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className}:${p}`; if (!seen.has(k)) { seen.add(k); res.push(`theme-leak ${name} in <${e.tagName.toLowerCase()} class="${(e.getAttribute('class') || '').slice(0, 40)}"> ${p}`); } } });
    }
    return res; }, mode, size.width, size.height);
  if (shots) fs.writeFileSync(path.join(ROOT, `exports/previews/qa/${m.id}_${mode}.png`), await page.screenshot());
  if (mode === 'default') { // every template must produce a sensible, in-range, not-too-dense sound cue list
    const cues = await page.evaluate('window.__cues()'), kinds = {}; cues.forEach((c) => { kinds[c.kind] = (kinds[c.kind] || 0) + 1; });
    if (!cues.length) out.push('no sound cues');
    if (cues.some((c) => c.at < 0 || c.at >= dur)) out.push('sound cue outside the clip');
    if (cues.length / dur > 3) out.push(`too many sound cues (${cues.length} in ${dur}s)`);
    if (process.argv.includes('--cues')) console.log(`       cues ${String(cues.length).padStart(2)}  ${JSON.stringify(kinds)}`);
  }
  const status = errs.length || out.length ? 'ISSUES' : 'ok'; if (status !== 'ok') bad++;
  console.log(`${status.padEnd(6)} ${m.id.padEnd(20)} ${mode}`, errs.length ? '\n   errors: ' + errs.join(' | ') : '', out.length ? '\n   ' + out.slice(0, 6).join('\n   ') : '');
  await page.close();
}
await browser.close();
console.log(bad ? `\n${bad} check(s) with issues` : '\nAll checks passed'); process.exit(bad ? 1 : 0);
