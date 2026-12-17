#!/usr/bin/env node
/* QA: loads every template in 4 modes and checks page errors, text leaving the frame and theme leaks.
     default   – template defaults, 16:9
     stress    – every long string + a long Hindi sentence, 16:9
     portrait  – 9:16 with stress text
     (default mode also checks the sound cue list; --cues prints it)
     safe      – 9:16 with default text: every text element must sit inside the vertical safe area (SAFE in lib.mjs) at 3 moments
     thumbnails (category "Thumbnail") run default+theme only, plus: ≤5 words per main text, no text under 30px, main text ≥64px, nothing in YouTube's duration-badge corner
     sfx       – (once, not per template) every sound file decodes, none clipped/silent, EVERY file has a licence record in 13_Sound_Effects/sources.json
     vfx       – every VFX effect switched on: no errors, something is drawn, and seeking away and back redraws IDENTICAL pixels (determinism)
     theme     – wild theme colours; fails if any brand colour (red/gold/warm white/muted) is still painted anywhere
   node tools/qa.mjs [--shots] [--cues] [--only id] [--modes default,stress]   (--shots writes stills to exports/previews/qa/) */
import fs from 'node:fs'; import path from 'node:path';
import { checkSounds, loadSounds } from './sound.mjs';
import { ROOT, loadManifest, templateUrl, launchBrowser, makeOpt, sizeFor, SAFE } from './lib.mjs';
const args = process.argv.slice(2), opt = makeOpt(args), shots = !!opt('shots', false), only = opt('only', null);
const MODES = String(opt('modes', 'default,stress,portrait,safe,theme,vfx,sfx')).split(',');
const EXTRA = ' — यह एक बहुत लंबा हिंदी वाक्य है जो overflow test करने के लिए जोड़ा गया है';
const SKIP = /^(id|from|to|highlight|focusNode|type|color|side|style|confidence|image|sceneImage|slotImage|backgroundImage|imagePosition|focusPoint|number|date|tag|source|sceneRef|label|kicker|handle|stamp|badge|aspect|theme|next|cutout|card|focus|mode|sound|tail|src)$/;
const stress = (o, k = '') => Array.isArray(o) ? o.map((x) => stress(x, k)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([kk, v]) => [kk, stress(v, kk)])) : typeof o === 'string' && o.length > 12 && !SKIP.test(k) ? o + EXTRA : o;
const VFX_ALL = ['embers', 'dust', 'lightLeak', 'glow', 'burst', 'shockwave', 'slash', 'speedlines', 'arc'].map((type) => ({ type, at: 1, dur: 999, power: 1 }));
const WILD = { bg: '#100a22', accent: '#00e676', accent2: '#2979ff', text: '#ffff8d', muted: '#ff80ab' };

let bad = 0;
if (MODES.includes('sfx') && !only) { const p = checkSounds(); console.log(`${p.length ? 'ISSUES' : 'ok'.padEnd(6)} ${'sound set'.padEnd(20)} sfx`, p.length ? '\n   ' + p.join('\n   ') : ''); if (p.length) bad++; }
const KINDS = Object.keys(loadSounds());
const browser = await launchBrowser(); if (shots) fs.mkdirSync(path.join(ROOT, 'exports/previews/qa'), { recursive: true });

for (const m of loadManifest().filter((x) => !only || x.id === only)) for (const mode of MODES) {
  if (mode === 'sfx') continue; // static check, ran once above
  if (m.category === 'Thumbnail' && !['default', 'theme'].includes(mode)) continue; // thumbnails are 16:9 stills with a fixed 2–4 word text budget; stress/portrait/safe do not apply
  const portrait = mode === 'portrait' || mode === 'safe', size = sizeFor(portrait ? '9:16' : '16:9');
  const page = await browser.newPage(); await page.setViewport(size); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (x) => x.type() === 'error' && errs.push(x.text()));
  const pre = mode === 'theme' ? { theme: WILD } : mode === 'vfx' ? { vfx: VFX_ALL } : portrait ? { aspect: '9:16' } : {};
  await page.evaluateOnNewDocument((o) => { window.HR_OVERRIDE = o; }, pre);
  await page.goto(templateUrl(m, 'render=1')); await page.waitForFunction('window.__ready===true');
  if (mode === 'stress' || mode === 'portrait') { const d = await page.evaluate('JSON.parse(JSON.stringify(HR.tpl.defaults))'); await page.evaluate((c) => HR.rebuild(c), { ...stress(d), ...pre }); }
  const dur = await page.evaluate('HR.duration');
  if (mode === 'vfx') { // determinism: the canvases must be a pure function of t — same t ⇒ same pixels no matter what was drawn before
    const snap = (t) => page.evaluate((t) => { __seek(t); return [...document.querySelectorAll('.vfx-canvas')].map((c) => c.toDataURL()).join('|'); }, t), T = Math.min(1.2, dur * 0.6);
    const A = await snap(T); await snap(0.1); await snap(Math.max(T + 0.3, dur - 0.2)); const B = await snap(T);
    const out = []; if (A !== B) out.push('vfx not deterministic: same t drew different pixels after seeking away and back');
    const nonblank = await page.evaluate(() => [...document.querySelectorAll('.vfx-canvas')].some((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i]) return true; return false; }));
    if (!nonblank) out.push('vfx drew nothing');
    if (!(await page.evaluate("document.querySelectorAll('.vfx-canvas').length")) ) out.push('no vfx canvas created');
    console.log(`${(errs.length || out.length ? 'ISSUES' : 'ok').padEnd(6)} ${m.id.padEnd(20)} ${mode}`, errs.length ? '\n   errors: ' + errs.join(' | ') : '', out.length ? '\n   ' + out.join('\n   ') : ''); if (errs.length || out.length) bad++; await page.close(); continue;
  }
  await page.evaluate((t) => __seek(t), dur * 0.8);
  const out = mode === 'safe' ? [] : await page.evaluate((mode, W, H) => { const res = [];
    if (mode !== 'theme') document.querySelectorAll('#stage *').forEach((e) => { if (e.closest('.hr-bg') || e.closest('svg')) return; const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
      const r = e.getBoundingClientRect(); if (!r.width) return; const cs = getComputedStyle(e); if (e.closest('[data-deco]')) return; for (let a = e.parentElement; a && a.id !== 'stage'; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') { const q = a.getBoundingClientRect(); if (r.right <= q.left || r.left >= q.right || r.bottom <= q.top || r.top >= q.bottom) return; } /* wholly clipped away by an overflow:hidden ancestor = not visible */ if (cs.webkitTextStrokeWidth !== '0px' && cs.color === 'rgba(0, 0, 0, 0)') return;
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
  if (mode === 'safe') { // x is only enforced for natively-vertical templates (fit-mode ones are a scaled 16:9 design, centred)
    const seen = new Set();
    for (const f of [0.35, 0.6, 0.85]) {
      await page.evaluate((t) => __seek(t), dur * f);
      for (const v of await page.evaluate((S, native) => { const res = [];
        document.querySelectorAll('#stage *').forEach((e) => { if (e.closest('.hr-bg') || e.closest('svg')) return; if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
          if (e.closest('[data-deco]')) return; // decorative giant glyphs (ghost numbers/words) are allowed to bleed
          const rg = document.createRange(); rg.selectNodeContents(e); const tr = rg.getBoundingClientRect(); if (!tr.width) return; // the TEXT box, not the (possibly full-width) element box
          let L = tr.left, T = tr.top, R = tr.right, B = tr.bottom; for (let a = e; a && a.id !== 'stage'; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') { const q = a.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom); } // clipped text is not visible text
          if (R <= L || B <= T) return; const r = { left: L, top: T, right: R, bottom: B };
          let op = 1, p = e; while (p && p.id !== 'stage') { op *= +getComputedStyle(p).opacity; p = p.parentElement; } if (op < 0.4) return;
          const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return;
          const off = r.top < S.y0 - 1 || r.bottom > S.y1 + 1 || (native && (r.left < S.x0 - 1 || r.right > S.x1 + 1));
          if (off) res.push(`outside-safe: "${e.textContent.trim().slice(0, 36)}" [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`); });
        return res; }, SAFE.portrait, m.portrait === 'native')) if (!seen.has(v)) { seen.add(v); out.push(v); }
    }
  }
  if (shots) fs.writeFileSync(path.join(ROOT, `exports/previews/qa/${m.id}_${mode}.png`), await page.screenshot());
  if (mode === 'default' && m.category === 'Thumbnail') { // thumbnail rules (channel brief, part 18): readable at phone size, short text, clear of the duration badge
    await page.evaluate((t) => __seek(t), dur);
    out.push(...await page.evaluate(() => { const res = [];
      document.querySelectorAll('#stage *').forEach((e) => { if (e.closest('.hr-bg') || e.closest('svg') || e.closest('.th-mark')) return; if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
        const r = e.getBoundingClientRect(), fs = parseFloat(getComputedStyle(e).fontSize), t = e.textContent.trim(), words = t.split(/\s+/).length;
        if (fs < 30) res.push(`thumbnail text too small (${Math.round(fs)}px): "${t.slice(0, 30)}"`);
        if (r.right > 1590 && r.bottom > 950) res.push(`text in the duration-badge corner: "${t.slice(0, 30)}"`); });
      document.querySelectorAll('#stage [data-main]').forEach((e) => { // the main text (its words live in child spans, so it is checked as a whole)
        const t = e.textContent.trim(), words = t.split(/\s+/).length, fs = parseFloat(getComputedStyle(e).fontSize);
        if (words > 5) res.push(`thumbnail text has ${words} words (max 5): "${t.slice(0, 40)}"`); if (fs < 64) res.push(`main text only ${Math.round(fs)}px — unreadable on a phone: "${t.slice(0, 30)}"`); });
      return res; }));
  } else if (mode === 'default') { // every template must produce a sensible, in-range, not-too-dense sound cue list
    const cues = await page.evaluate('window.__cues()'), kinds = {}; cues.forEach((c) => { kinds[c.kind] = (kinds[c.kind] || 0) + 1; });
    if (!cues.length) out.push('no sound cues');
    const unk = [...new Set(cues.map((c) => c.kind).filter((k) => !KINDS.includes(k)))]; if (unk.length) out.push(`cue kind(s) with no sound in sounds.json: ${unk.join(', ')}`);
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
