/* HaniRyu Motion Engine
 * Deterministic, seekable animation runtime. Every animation is a paused Web Animation whose
 * currentTime is driven by HR.seek(t) — so previews play in real time and renders are frame-exact.
 */
(function () {
  const HR = (window.HR = { W: 1920, H: 1080, FPS: 60, portrait: false, anims: [], loading: [], t: 0, duration: 8, tpl: null, C: {}, cues: [], seekHooks: [], hosts: {} });
  const params = new URLSearchParams(location.search);
  HR.mode = params.get('render') ? 'render' : params.get('embed') ? 'embed' : 'view';
  const scriptSrc = document.currentScript.src;
  HR.base = new URL('../', scriptSrc).href; // library root

  /* ---------- easing: the HaniRyu motion curves ---------- */
  HR.ease = {
    out: 'cubic-bezier(.16,1,.3,1)',      // default entrance — fast start, long soft settle
    soft: 'cubic-bezier(.33,1,.68,1)',    // gentler entrance
    io: 'cubic-bezier(.65,0,.35,1)',      // moves between states
    in: 'cubic-bezier(.55,0,1,.45)',      // exits
    drift: 'cubic-bezier(.4,0,.6,1)',     // ambient camera
    lin: 'linear',
  };
  const E = HR.ease;

  /* ---------- DOM helpers ---------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  function applyProps(n, props) {
    for (const k in props || {}) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.setAttribute('class', v);
      else if (k === 'style') typeof v === 'string' ? (n.style.cssText = v) : Object.assign(n.style, v);
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
  }
  function addKids(n, kids) {
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
  }
  HR.h = (tag, props, ...kids) => { const n = document.createElement(tag); applyProps(n, typeof props === 'string' ? { class: props } : props); addKids(n, kids); return n; };
  HR.svg = (tag, props, ...kids) => { const n = document.createElementNS(SVGNS, tag); applyProps(n, props); addKids(n, kids); return n; };
  const h = HR.h;

  HR.merge = function merge(a, b) {
    if (b === undefined) return a;
    if (Array.isArray(b) || b === null || typeof b !== 'object') return b;
    const out = Object.assign({}, a && typeof a === 'object' && !Array.isArray(a) ? a : {});
    for (const k in b) out[k] = merge(out[k], b[k]);
    return out;
  };

  /* colour helper: HR.alpha('text', .85) -> 85 % of a theme colour (works with any theme) */
  HR.alpha = (name, a) => `color-mix(in srgb,var(--${name}) ${Math.round(a * 100)}%,transparent)`;

  /* ---------- theme ----------
   * cfg.theme overrides the brand look for ANY template. Every key is optional — empty/missing = the HaniRyu default.
   *   bg        theme colour (background)     text    primary text colour      muted   secondary text colour
   *   accent    graphic colour (red by default)   accent2   second graphic colour (gold by default)   panel   card colour
   *   fontDisplay / fontBody          font family name (installed font, or one of the bundled: "HR Display", "HR Body")
   *   fontDisplayFile / fontBodyFile  path or data: URL of a .ttf/.otf/.woff2 to load (wins over the family name)           */
  HR.THEME = {
    colors: [
      { key: 'bg', label: 'Theme colour (background)', cssVar: '--bg', def: '#0b0b0c' },
      { key: 'accent', label: 'Graphic colour (accent)', cssVar: '--red', def: '#c8232c' },
      { key: 'accent2', label: 'Graphic colour 2 (evidence / canon)', cssVar: '--gold', def: '#b89b5e' },
      { key: 'text', label: 'Text colour', cssVar: '--text', def: '#efe9df' },
      { key: 'muted', label: 'Secondary text colour', cssVar: '--muted', def: '#8d8a84' },
      { key: 'panel', label: 'Card / panel colour', cssVar: '--panel', def: '#151517' },
    ],
    fonts: [
      { key: 'fontDisplay', label: 'Headline font', fileKey: 'fontDisplayFile', cssVar: '--font-display', fallback: '"HR Display",serif', def: 'HR Display' },
      { key: 'fontBody', label: 'Body font', fileKey: 'fontBodyFile', cssVar: '--font-body', fallback: '"HR Body","Inter",sans-serif', def: 'HR Body' },
    ],
    fontChoices: [
      { label: 'HaniRyu default', value: '' },
      { label: 'Playfair Display (serif)', value: 'HR Display' },
      { label: 'Inter (clean sans)', value: 'HR Body' },
      { label: 'Georgia (system serif)', value: 'Georgia' },
      { label: 'Helvetica / Arial (system sans)', value: 'Helvetica Neue' },
      { label: 'DejaVu Sans Mono (mono)', value: 'DejaVu Sans Mono' },
    ],
  };
  const stackOf = (family, fallback) => (/["',]/.test(family) ? family : `"${family}"`) + ',' + fallback;
  let themeVars = [], themeStyle = null;
  function applyTheme(st, theme) {
    themeVars.forEach((v) => st.style.removeProperty(v)); themeVars = [];
    if (themeStyle) { themeStyle.remove(); themeStyle = null; }
    const t = theme && typeof theme === 'object' ? theme : {};
    const set = (v, val) => { st.style.setProperty(v, val); themeVars.push(v); };
    HR.THEME.colors.forEach((c) => { if (t[c.key]) set(c.cssVar, t[c.key]); });
    if (t.bg && !t.panel) { // keep cards readable on a custom background: same relationship as the brand palette
      set('--bg-2', 'color-mix(in srgb,var(--bg) 98%,var(--text))'); set('--panel', 'color-mix(in srgb,var(--bg) 95.5%,var(--text))'); set('--panel-2', 'color-mix(in srgb,var(--bg) 92.5%,var(--text))');
    }
    let css = '';
    HR.THEME.fonts.forEach((f, i) => {
      const file = t[f.fileKey], fam = t[f.key];
      if (file) { const name = 'HR Custom ' + i; css += `@font-face{font-family:"${name}";src:url("${HR.resolve(file)}");font-weight:100 900}`; set(f.cssVar, stackOf(name, f.fallback)); }
      else if (fam) set(f.cssVar, stackOf(fam, f.fallback));
    });
    if (css) { themeStyle = h('style', { text: css }); document.head.append(themeStyle); }
  }
  HR.applyTheme = applyTheme;

  /* ---------- assets ---------- */
  HR.resolve = (src) => {
    if (!src) return '';
    if (/^(data:|blob:|https?:|file:)/.test(src)) return src;
    if (src.startsWith('/')) return 'file://' + src;
    return new URL(src, HR.base).href;
  };
  HR.preload = (src) => { const p = new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => res(i); i.src = src; }); HR.loading.push(p); return p; };
  /* natural size of an image (for layouts that must place things in image coordinates); falls back to 16:10 when unknown */
  HR.imageSize = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth || 1600, h: i.naturalHeight || 1000 }); i.onerror = () => res({ w: 1600, h: 1000 }); i.src = HR.resolve(src); });
  HR.img = (src, cls, props) => { const u = HR.resolve(src); HR.preload(u); return h('img', Object.assign({ src: u, class: cls || '', draggable: 'false' }, props)); };
  /* blurred, dimmed, oversized copy of an image — fills whatever the sharp image does not cover (letterbox / pillarbox) */
  HR.blurFill = (parent, src, o = {}) => {
    const el = h('div', 'blur-fill'); HR.bgImage(el, src);
    el.style.setProperty('--bf-blur', (o.blur ?? 36) + 'px'); el.style.setProperty('--bf-dim', o.dim ?? 0.55);
    const ref = parent.querySelector(':scope > .bg-vignette'); if (ref) parent.insertBefore(el, ref); else parent.prepend(el); return el;
  };
  HR.bgImage = (el, src) => { const u = HR.resolve(src); HR.preload(u); el.style.backgroundImage = `url("${u}")`; return el; };

  /* ---------- sound cues ----------
   * Templates (and the helpers below) register WHERE a sound belongs: HR.cue(kind, atSeconds, gain).
   * kinds: tick whoosh chime impact riser slash zap boom sparkle heartbeat stamp page drone swipe flip pop thump stinger  (files + base gains live in 13_Sound_Effects/sounds.json).
   * tools/render.mjs reads the final list with window.__cues(), mixes a track and muxes it into the video. */
  HR.cue = (kind, at, gain = 1) => { if (Number.isFinite(at)) HR.cues.push({ kind, at: Math.max(0, +at.toFixed(3)), gain }); };
  const MIN_GAP = { tick: 0.3, whoosh: 0.6, chime: 1.0, impact: 0.5, riser: 2.0, slash: 0.5, zap: 0.3, boom: 1.5, sparkle: 0.5, heartbeat: 1.0, stamp: 0.6, page: 0.6, drone: 8, swipe: 0.4, flip: 1.0, pop: 0.2, thump: 1.0, stinger: 2.0 };
  HR.SFX_KINDS = ['tick', 'whoosh', 'chime', 'impact', 'riser', 'slash', 'zap', 'boom', 'sparkle', 'heartbeat', 'stamp', 'page', 'drone', 'swipe', 'flip', 'pop', 'thump', 'stinger'];
  /* thinning: per kind keep cues at least MIN_GAP apart (the louder one wins), drop anything outside the clip */
  HR.soundCues = () => {
    const out = [], last = {};
    [...HR.cues].filter((c) => c.at < HR.duration - 0.05).sort((a, b) => a.at - b.at || b.gain - a.gain).forEach((c) => {
      const p = last[c.kind];
      if (p && c.at - p.at < (MIN_GAP[c.kind] ?? 0.3)) { if (c.gain > p.gain) { out[out.indexOf(p)] = c; last[c.kind] = c; } return; }
      out.push(c); last[c.kind] = c;
    });
    return out.sort((a, b) => a.at - b.at);
  };
  window.__cues = () => HR.soundCues();

  /* ---------- animation primitives ---------- */
  HR.A = (el, frames, o = {}) => {
    const a = el.animate(frames, { duration: Math.max(1, (o.dur ?? 0.8) * 1000), delay: (o.at ?? 0) * 1000, easing: o.ease || E.out, fill: o.fill || 'both', iterations: 1 });
    a.pause(); a.currentTime = 0; HR.anims.push(a); return a;
  };
  const A = HR.A;
  HR.fadeIn = (el, at = 0, dur = 0.8, o = {}) => A(el, [{ opacity: 0 }, { opacity: 1 }], Object.assign({ at, dur, ease: E.soft }, o));
  HR.fadeUp = (el, at = 0, dur = 0.9, dy = 28, o = {}) => (HR.cue('tick', at, 0.3), A(el, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], Object.assign({ at, dur }, o)));
  HR.fadeSide = (el, at = 0, dur = 0.9, dx = -40, o = {}) => (HR.cue('tick', at, 0.3), A(el, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], Object.assign({ at, dur }, o)));
  HR.pop = (el, at = 0, dur = 0.7, o = {}) => (HR.cue('tick', at, 0.4), A(el, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], Object.assign({ at, dur }, o)));
  const INSET = { right: 'inset(0 100% 0 0)', left: 'inset(0 0 0 100%)', up: 'inset(100% 0 0 0)', down: 'inset(0 0 100% 0)' };
  HR.mask = (el, at = 0, dur = 1, dir = 'right', o = {}) => (dur >= 0.6 && HR.cue('whoosh', at, 0.5), A(el, [{ clipPath: INSET[dir] }, { clipPath: 'inset(0 0 0 0)' }], Object.assign({ at, dur, ease: E.io }, o)));
  HR.grow = (el, at = 0, dur = 0.9, axis = 'x', o = {}) => A(el, [{ transform: axis === 'x' ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], Object.assign({ at, dur, ease: E.io }, o));
  HR.exit = (el, at, dur = 0.5, o = {}) => A(el, [{ opacity: 1 }, { opacity: 0 }], Object.assign({ at, dur, ease: E.in, fill: 'forwards' }, o));
  /* slow camera move across the whole clip: from/to are {s,x,y} */
  HR.drift = (el, from, to, o = {}) => {
    const tf = (v) => `translate(${v.x || 0}px,${v.y || 0}px) scale(${v.s ?? 1})`;
    return A(el, [{ transform: tf(from) }, { transform: tf(to) }], Object.assign({ at: 0, dur: HR.duration, ease: E.drift }, o));
  };
  /* stroke-draw for SVG shapes (give them pathLength="1") */
  HR.draw = (el, at = 0, dur = 1, o = {}) => { el.style.strokeDasharray = '1'; return A(el, [{ strokeDashoffset: 1, opacity: 0, offset: 0 }, { strokeDashoffset: 0.98, opacity: 1, offset: 0.02 }, { strokeDashoffset: 0, opacity: 1, offset: 1 }], Object.assign({ at, dur, ease: E.io }, o)); };
  /* minimal glitch: use sparingly, only when the moment is unstable/unsettling */
  HR.glitch = (el, at, dur = 0.32) => (HR.cue('impact', at, 0.5), A(el, [
    { transform: 'translateX(0)', opacity: 1, offset: 0 }, { transform: 'translateX(-9px)', opacity: .8, offset: .12 }, { transform: 'translateX(7px)', opacity: 1, offset: .24 },
    { transform: 'translateX(-4px)', opacity: .65, offset: .4 }, { transform: 'translateX(5px)', opacity: 1, offset: .6 }, { transform: 'translateX(0)', opacity: 1, offset: 1 }],
    { at, dur, ease: E.lin, fill: 'none' }));

  /* split text into words that mask-rise (mode 'rise') or fade (mode 'fade'). *word* => emphasis. \n => line break.
     returns the time at which the last word finishes. */
  HR.words = (parent, text, o = {}) => {
    const at = o.at ?? 0, stagger = o.stagger ?? 0.07, dur = o.dur ?? 0.85, mode = o.mode || 'rise', emCls = o.em || 'em';
    let i = 0, end = at;
    String(text ?? '').split('\n').forEach((line, li) => {
      if (li) parent.append(h('br'));
      line.split('*').forEach((seg, si) => {
        const emph = si % 2 === 1;
        seg.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (!tok.trim()) { parent.append(document.createTextNode(' ')); return; }
          const t0 = at + i * stagger; if (i === 0) HR.cue('tick', t0, 0.6); else if (i % 4 === 0) HR.cue('tick', t0, 0.3); i++; end = Math.max(end, t0 + dur);
          if (mode === 'rise') {
            const wi = h('span', { class: 'wi' + (emph ? ' ' + emCls : ''), text: tok });
            parent.append(h('span', 'w', wi));
            A(wi, [{ transform: 'translateY(112%)' }, { transform: 'none' }], { at: t0, dur, ease: E.out });
          } else {
            const w = h('span', { class: 'wf' + (emph ? ' ' + emCls : ''), text: tok });
            parent.append(w);
            A(w, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { at: t0, dur, ease: E.soft });
          }
        });
      });
    });
    return end;
  };
  /* start times for n sequential items between [start,end]; explicit item.at (seconds) wins (narration sync) */
  HR.sched = (items, start, end, maxStep = 1.2) => {
    const n = Math.max(1, items.length), step = Math.min(maxStep, (end - start) / n);
    return items.map((it, i) => (it && typeof it.at === 'number' ? it.at : start + i * step));
  };
  HR.text = (v) => (v == null ? '' : String(v));

  /* ---------- background ---------- */
  HR.background = (bg, cfg, o = {}) => {
    bg.append(h('div', 'bg-base'), h('div', 'bg-glow'));
    if (o.grid !== false) bg.append(h('div', 'bg-grid'));
    const src = o.image || cfg.backgroundImage;
    if (src) {
      const wrap = h('div', { style: { overflow: 'hidden' } });
      const im = h('div', 'bg-image'); HR.bgImage(im, src);
      wrap.append(im, h('div', { class: 'bg-dim', style: { opacity: o.dim ?? cfg.backgroundDim ?? 0.55 } }));
      bg.append(wrap);
      HR.drift(im, { s: 1.0 }, { s: o.push ?? 1.08, x: o.pan ?? 0 });
    }
    bg.append(h('div', 'bg-vignette'));
    const gr = h('div', 'bg-grain'); bg.append(gr);
    A(gr, [{ transform: 'translate(0,0)' }, { transform: 'translate(-128px,64px)' }], { dur: HR.duration, ease: E.lin });
  };

  /* ---------- shared components ---------- */
  const C = HR.C;
  C.emblem = (size = 40) => HR.svg('svg', { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', class: 'emblem' },
    HR.svg('circle', { cx: 24, cy: 24, r: 20, 'stroke-width': 2.6, class: 'e-stroke' }),
    HR.svg('path', { d: 'M15 30 L24 14 L33 30', 'stroke-width': 2.6, 'stroke-linejoin': 'miter', 'stroke-linecap': 'butt', class: 'e-stroke' }),
    HR.svg('circle', { cx: 36, cy: 11, r: 5.2, class: 'e-dot' }));
  C.logo = (o = {}) => {
    const s = o.size || 34;
    return h('div', { class: 'logo', style: o.style }, C.emblem(s * 1.25),
      h('div', 'col', h('div', { class: 'wm', style: { fontSize: s + 'px' }, html: 'HANI<b>RYU</b>' }),
        o.tagline === false ? null : h('div', { class: 'sub', style: { fontSize: Math.max(11, s * 0.34) + 'px' }, text: o.tagline || 'Anime Explained & Analysed' })));
  };
  C.brackets = (frame, cls = '') => ['tl', 'tr', 'bl', 'br'].map((p) => { const b = h('i', 'brk ' + p + ' ' + cls); frame.append(b); return b; });
  C.tag = (text, variant = '', icon) => h('span', 'tag ' + variant, icon || null, text);
  C.icon = (name, color = 'currentColor') => {
    const P = {
      check: 'M4 12.5 L9.5 18 L20 6', q: 'M8.5 8.5 C8.5 5 15.5 5 15.5 9 C15.5 12 12 12 12 15.5 M12 19.5 L12 19.6',
      x: 'M6 6 L18 18 M18 6 L6 18', bolt: 'M13 3 L5 14 H11 L10 21 L19 9 H13 Z', eye: 'M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 Z M12 9 a3 3 0 1 0 0.01 0',
      bell: 'M6 17 V11 a6 6 0 0 1 12 0 V17 L20 19 H4 Z M10 21 H14', play: 'M8 5 L19 12 L8 19 Z', dot: 'M12 8 a4 4 0 1 0 0.01 0', diamond: 'M12 3 L21 12 L12 21 L3 12 Z',
      arrow: 'M4 12 H20 M14 6 L20 12 L14 18', scale: 'M12 3 V20 M5 7 H19 M5 7 L2 14 H8 Z M19 7 L16 14 H22 Z', swords: 'M5 5 L19 19 M19 5 L5 19',
    };
    return HR.svg('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', style: `stroke:${color}`, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, HR.svg('path', { d: P[name] || P.dot }));
  };
  /* standard header: eyebrow + word-rise title + short rule. o: {size, rule:false, ruleTop, variant:'b', cls} */
  C.header = (root, cfg, o = {}) => {
    const v = o.variant || '';
    const k = h('div', { class: 'eyebrow hdr-k ' + v, text: cfg.kicker });
    const t = h('div', { class: (o.cls || 'display s') + ' hdr-t ' + v }); if (o.size) t.style.fontSize = o.size + 'px';
    const hr = o.rule === false ? null : h('div', { class: 'rule hdr-rule ' + v }); if (hr && o.ruleTop) hr.style.top = o.ruleTop + 'px';
    root.append(k, t, ...(hr ? [hr] : []));
    HR.fadeSide(k, 0.3, 0.8, -20); HR.words(t, cfg.title, { at: 0.45, stagger: 0.09 }); if (hr) HR.grow(hr, 0.9, 0.8);
    return { k, t, hr };
  };
  /* branded footer: logo left, label right */
  C.chrome = (root, cfg, label) => {
    if (cfg.branding === false) return null;
    const el = h('div', 'chrome', C.logo({ size: 22, tagline: false, style: { opacity: 0.8 } }), h('div', { class: 'micro', text: label || '' }));
    root.append(el); HR.fadeIn(el, 0.6, 1);
    return el;
  };
  /* claim badge — keeps the four kinds of statement visibly apart (channel rule: Canon / Interpretation / Opinion / Theory).
     Any template can show one with cfg.status; HR.C.badge(kind) builds it for custom layouts. */
  HR.EPISTEMIC = {
    canon: { label: 'Canon', cls: 'gold', icon: 'check' },                 // explicitly established by the source
    interpretation: { label: 'Interpretation', cls: 'ink', icon: 'eye' },  // what the source may imply
    opinion: { label: 'Opinion', cls: 'dashed mute', icon: 'dot' },             // the narrator's own view
    theory: { label: 'Theory · Not canon', cls: 'red', icon: 'q' },        // possible, unconfirmed
  };
  C.badge = (kind, o = {}) => { const d = HR.EPISTEMIC[kind]; return d ? C.tag(o.label || d.label, `${d.cls} badge k-${kind}`, C.icon(d.icon)) : null; };
  /* shared form fields every template gets in the gallery (templates may opt out with noStatus, or draw their own badge with ownStatus) */
  HR.vfxFields = [
    { key: 'vfxPreset', label: 'VFX preset (optional)', type: 'select', options: ['none', 'ember-drift', 'dust-motes', 'impact', 'power-surge', 'mystery', 'slash-reveal'] },
    { key: 'vfx', label: 'VFX effects (x/y/x2/y2 = % of the frame, sizes = % of width)', type: 'list', max: 8, item: [
      { key: 'type', label: 'Effect', type: 'select', options: ['embers', 'dust', 'lightLeak', 'glow', 'burst', 'shockwave', 'slash', 'speedlines', 'arc'] },
      { key: 'at', label: 'At (s)', type: 'number', step: 0.1 }, { key: 'dur', label: 'Length (s, blank = auto)', type: 'number', step: 0.1 },
      { key: 'x', label: 'X %', type: 'number' }, { key: 'y', label: 'Y %', type: 'number' }, { key: 'x2', label: 'End X % (slash / arc)', type: 'number' }, { key: 'y2', label: 'End Y % (slash / arc)', type: 'number' },
      { key: 'r', label: 'Size % (glow / shockwave)', type: 'number' }, { key: 'power', label: 'Power (1 = normal)', type: 'number', step: 0.1 },
      { key: 'color', label: 'Colour', type: 'select', options: ['default', 'accent', 'accent2', 'text'] }] },
  ];
  HR.sfxFields = [{ key: 'sfx', label: 'Extra sound cues (kind at a time; see 13_Sound_Effects/sounds.json)', type: 'list', max: 12, item: [
    { key: 'kind', label: 'Sound', type: 'select', options: ['tick', 'whoosh', 'chime', 'impact', 'riser', 'slash', 'zap', 'boom', 'sparkle', 'heartbeat', 'stamp', 'page', 'drone', 'swipe', 'flip', 'pop', 'thump', 'stinger'] },
    { key: 'at', label: 'At (s)', type: 'number', step: 0.1 }, { key: 'gain', label: 'Gain (1 = normal)', type: 'number', step: 0.1 }] }];
  HR.sharedFields = [
    { key: 'status', label: 'Claim label (Canon · Interpretation · Opinion · Theory)', type: 'select', options: ['none', 'canon', 'interpretation', 'opinion', 'theory'] },
    { key: 'statusLabel', label: 'Claim label text (optional, e.g. Hinglish)', type: 'text' },
    { key: 'statusPos', label: 'Claim label position', type: 'select', options: ['tr', 'tl', 'br', 'bl'] },
  ];
  /* thumbnails: main text (auto-sized, 2–4 words, *word* = accent) and the small brand mark (kept clear of YouTube's duration badge, bottom-right) */
  C.thumbText = (parent, text, o = {}) => {
    const len = HR.text(text).replace(/[*\n]/g, '').length, size = o.size || (len <= 10 ? 250 : len <= 18 ? 205 : len <= 26 ? 170 : 145);
    const el = h('div', { class: 'display th-text', 'data-main': '', style: { fontSize: size + 'px' } }); parent.append(el);
    HR.words(el, text, { at: o.at ?? 0.15, stagger: 0.06, dur: 0.6 }); return el;
  };
  C.thumbMark = (root, cfg) => { if (cfg.branding === false) return null; const m = h('div', 'th-mark', C.logo({ size: 22, tagline: false })); root.append(m); HR.fadeIn(m, 0.4, 0.5); return m; };
  /* placeholder-aware avatar circle */
  C.avatar = (src, size, ring) => {
    const d = h('div', { class: 'avatar', style: { width: size + 'px', height: size + 'px', borderColor: ring || '' } });
    d.append(HR.img(src || 'assets/placeholders/portrait.svg', 'cover-img'));
    return d;
  };

  /* ---------- manga-style helpers (documentation/MANGA_STYLE.md) ----------
   * HR.manga.bubble(parent, text, {x, y, w, h, at, until, tail:'bl'|'br'|'tl'|'tr', shout, size})
   *   manga speech bubble that pops in (≤3 % overshoot). x/y = top-left in frame px. shout = spiky bubble that shakes once.
   * HR.manga.shake(el, at, dur, amp)  deterministic one-shot shake (impact / shout). */
  HR.manga = {};
  HR.manga.shake = (el, at, dur = 0.32, amp = 9) => A(el, [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: i === 6 ? 'none' : `translate(${(i % 2 ? -1 : 1) * amp * (1 - i / 6)}px,${(i % 3 - 1) * amp * 0.4 * (1 - i / 6)}px)`, offset: i / 6 })), { at, dur, ease: E.lin, fill: 'none' });
  /* picture backdrop for manga-style scenes (never plain black): cfg.backgroundImage, cfg.backgroundDim (0–1, default .55),
     cfg.blurBackdrop (default true = blurred copy; false = use the picture as given, e.g. one you pre-blurred with ffmpeg) */
  HR.manga.backdrop = (root, cfg, o = {}) => {
    if (!cfg.backgroundImage) return null;
    const wrap = h('div', 'mg-bd'), dim = cfg.backgroundDim ?? o.dim ?? 0.55;
    if (cfg.blurBackdrop === false) {
      const im = h('div', 'mg-bgimg'); HR.bgImage(im, cfg.backgroundImage); wrap.append(im); HR.drift(im, { s: 1.02 }, { s: 1.09 });
      wrap.append(h('div', { class: 'mg-dim', style: { opacity: dim } }));
    } else {
      const bf = h('div', 'blur-fill'); HR.bgImage(bf, cfg.backgroundImage); bf.style.setProperty('--bf-blur', (cfg.backdropBlur ?? 42) + 'px'); bf.style.setProperty('--bf-dim', dim); wrap.append(bf);
    }
    wrap.append(h('div', 'mg-vig')); root.append(wrap); return wrap;
  };
  /* HR.manga.cutoutOverlay(parent, src, {at, until, x, h, dur, mark})
   *   a character cutout (transparent PNG, ideally with sticker outline) slides UP from below the frame at the left as an add-on overlay;
   *   the footage underneath keeps playing. x = left edge px, h = cutout height px (frame 1920×1080), mark = optional big glyph beside the head (e.g. '?').
   *   it settles with a tiny float, then slides back down at `until` (default: 0.7 s before the end). */
  HR.manga.cutoutOverlay = (parent, src, o = {}) => {
    const at = o.at ?? 0.5, ht = o.h ?? 760, x = o.x ?? 70, dur = o.dur ?? 0.8, until = o.until;
    const wrap = h('div', 'mg-ov'); Object.assign(wrap.style, { position: 'absolute', left: x + 'px', bottom: '0', height: ht + 'px' });
    const im = HR.img(src); im.style.cssText = 'height:100%;width:auto;display:block;filter:drop-shadow(0 18px 34px rgba(0,0,0,.55))'; wrap.append(im);
    let mk = null;
    if (o.mark) { mk = h('div', { class: 'mg-ovmark', text: o.mark }); Object.assign(mk.style, { position: 'absolute', left: '62%', top: '2%', fontSize: Math.round(ht * 0.22) + 'px', fontWeight: 800, color: 'var(--accent)', textShadow: '0 6px 24px rgba(0,0,0,.6)', lineHeight: 1 }); wrap.append(mk); }
    parent.append(wrap);
    const end = until ?? (o.total ? o.total - 0.7 : null);
    const fr = [{ transform: `translateY(${ht + 40}px)`, offset: 0 }, { transform: 'translateY(-14px)', offset: .7 }, { transform: 'translateY(0)', offset: 1 }];
    A(wrap, fr, { at, dur, ease: E.out, fill: 'both' });
    if (mk) A(mk, [{ opacity: 0, transform: 'scale(.4) rotate(-14deg)' }, { opacity: 1, transform: 'scale(1.04) rotate(6deg)' }, { opacity: 1, transform: 'scale(1) rotate(6deg)' }], { at: at + dur * 0.8, dur: 0.45, ease: E.out, fill: 'both' });
    A(im, [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }], { at: at + dur, dur: Math.max(0.5, (end ?? at + dur + 3) - at - dur), ease: E.io, fill: 'both' });
    HR.cue('swipe', at, 0.5); if (mk) HR.cue('pop', at + dur * 0.85, 0.5);
    if (end != null) { A(wrap, [{ transform: 'translateY(0)' }, { transform: `translateY(${ht + 40}px)` }], { at: end, dur: 0.6, ease: E.in, fill: 'forwards' }); HR.cue('swipe', end, 0.35); }
    return wrap;
  };
  HR.manga.bubble = (parent, text, o = {}) => {
    const at = o.at ?? 0, w = o.w ?? 440, ht = o.h ?? 250, tail = o.tail || 'bl', shout = !!o.shout, pad = 60;
    const el = h('div', { class: 'mg-bubble' + (shout ? ' shout' : ''), style: { left: (o.x ?? 120) + 'px', top: (o.y ?? 120) + 'px', width: w + 'px', height: ht + 'px', transformOrigin: (tail[1] === 'l' ? '22%' : '78%') + (tail[0] === 'b' ? ' 100%' : ' 0%') } });
    const sv = HR.svg('svg', { class: 'mg-bubble-bg', width: w, height: ht + pad * 2, viewBox: `0 ${-pad} ${w} ${ht + pad * 2}` });
    const cx = w / 2, cy = ht / 2, rx = w / 2 - 6, ry = ht / 2 - 6;
    if (shout) { // spiky burst
      const pts = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, k = i % 2 ? 0.8 : 1.04; pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`); }
      sv.append(HR.svg('polygon', { points: pts.join(' '), class: 'mg-bb-shape' }));
    } else {
      const tx = tail[1] === 'l' ? 0.24 : 0.76, dir = tail[0] === 'b' ? 1 : -1, y0 = tail[0] === 'b' ? ht - 22 : 22, x0 = w * tx, tipx = w * (tail[1] === 'l' ? 0.1 : 0.9);
      sv.append(HR.svg('ellipse', { cx, cy, rx, ry, class: 'mg-bb-shape' }), HR.svg('path', { d: `M${x0 - 34} ${y0} L${tipx} ${y0 + dir * 70} L${x0 + 30} ${y0 + dir * -4} Z`, class: 'mg-bb-shape tail' }));
      sv.append(HR.svg('path', { d: `M${x0 - 33} ${y0 - dir * 1} L${x0 + 29} ${y0 + dir * -5}`, class: 'mg-bb-seam' }));
    }
    const len = HR.text(text).replace(/\*/g, '').length, size = o.size || (len > 48 ? 28 : len > 30 ? 33 : len > 16 ? 40 : 52);
    const tx = h('div', { class: 'mg-bubble-t', style: { fontSize: size + 'px' } }), tin = h('div'); tx.append(tin); HR.words(tin, text, { at: at + 0.18, stagger: 0.05, dur: 0.4, mode: 'fade', em: 'em' });
    el.append(sv, tx); parent.append(el);
    HR.cue('pop', at, 0.6);
    A(el, [{ opacity: 0, transform: 'scale(.55) rotate(-4deg)', offset: 0 }, { opacity: 1, transform: 'scale(1.03) rotate(0deg)', offset: 0.72 }, { opacity: 1, transform: 'none', offset: 1 }], { at, dur: 0.42 });
    if (shout) HR.manga.shake(el, at + 0.4, 0.34, 8);
    if (o.until) { HR.exit(el, o.until, 0.3); }
    return el;
  };

  /* ---------- template registry & lifecycle ---------- */
  HR.template = (t) => { HR.tpl = t; };
  const stage = () => document.getElementById('stage');
  let playing = false, raf = 0, tStart = 0, tOffset = 0, loop = true;

  HR.seek = (t) => { HR.t = Math.max(0, t); const ms = HR.t * 1000; for (const a of HR.anims) a.currentTime = ms; for (const f of HR.seekHooks) f(HR.t); }; // seekHooks: canvas layers (HR.vfx) that redraw as a pure function of t
  window.__seek = (t) => { HR.seek(t); return HR.t; };

  async function build(override) {
    const T = HR.tpl, st = stage();
    const cfg = (HR.cfg = HR.merge(HR.merge(T.defaults, window.HR_OVERRIDE), override));
    // aspect ratio: 16:9 (1920×1080) or 9:16 (1080×1920)
    HR.portrait = cfg.aspect === '9:16'; HR.W = HR.portrait ? 1080 : 1920; HR.H = HR.portrait ? 1920 : 1080;
    st.classList.toggle('portrait', HR.portrait); st.classList.toggle('thumb', T.category === 'Thumbnail');
    st.classList.toggle('native', HR.portrait && T.portrait === 'native'); // native = template has its own 9:16 layout
    // theme + fonts first, so any layout measured while building is final
    applyTheme(st, cfg.theme);
    try {
      const cs = getComputedStyle(st), fd = cs.getPropertyValue('--font-display'), fb = cs.getPropertyValue('--font-body');
      await Promise.all([`900 40px ${fd}`, `700 40px ${fd}`, `italic 500 40px ${fd}`, `400 30px ${fb}`, `600 20px ${fb}`, `500 20px ${fb}`].map((f) => document.fonts.load(f, 'AaHani आ अनिमे ।')));
      await document.fonts.ready;
    } catch (e) {}
    HR.anims.forEach((a) => a.cancel()); HR.anims = []; HR.loading = []; HR.cues = []; HR.seekHooks = []; if (HR.vfx) HR.vfx.reset();
    st.replaceChildren();
    HR.duration = cfg.duration || T.duration;
    if (cfg.transparent != null) st.classList.toggle('transparent', !!cfg.transparent);
    const bg = h('div', 'hr-bg'), content = h('div', 'hr-content');
    st.append(bg, content);
    HR.hosts = { bg, content };
    let root = content;
    if (HR.portrait && T.portrait !== 'native') { // template is laid out for 16:9: fit it by width inside the tall frame
      const k = HR.W / 1920, top = cfg.portraitAlign === 'top' ? 0 : (HR.H - 1080 * k) / 2;
      root = h('div', { class: 'hr-design', style: { transform: `translate(0,${top}px) scale(${k})` } }); content.append(root);
    }
    if (!T.ownBackground) HR.background(bg, cfg, T.background ? T.background(cfg) : {});
    await T.build({ cfg, root, bg, dur: HR.duration, HR }); // build may be async (e.g. waits for an image's size)
    if (!T.noVfx && HR.vfx && (cfg.vfx || cfg.vfxPreset)) HR.vfx.apply(cfg); // optional VFX layer (off unless the config asks for it)
    if (Array.isArray(cfg.sfx)) cfg.sfx.forEach((s) => { if (s && HR.SFX_KINDS.includes(s.kind)) HR.cue(s.kind, +s.at || 0, s.gain === '' || s.gain == null ? 1 : +s.gain); }); // your own sound cues, e.g. { kind: 'heartbeat', at: 6.2 }
    const kind = cfg.status;
    if (!T.ownStatus && !T.noStatus && kind && HR.EPISTEMIC[kind]) { // shared claim badge (see HR.EPISTEMIC)
      const b = C.badge(kind, { label: cfg.statusLabel }); b.classList.add('status-badge', 'pos-' + (cfg.statusPos || 'tr')); content.append(b); HR.pop(b, 0.6, 0.6);
    }
    if (!T.noGlobalExit && cfg.exit !== false) HR.cue('whoosh', HR.duration - (cfg.exitDuration ?? 0.55), 0.25);
    if (!T.noGlobalExit && cfg.exit !== false) HR.exit(content, HR.duration - (cfg.exitDuration ?? 0.55), cfg.exitDuration ?? 0.55);
    await Promise.all(HR.loading);
    fit();
    HR.seek(Math.min(HR.t, HR.duration));
    post({ type: 'hr:built', duration: HR.duration, aspect: HR.portrait ? '9:16' : '16:9', w: HR.W, h: HR.H, cues: HR.soundCues() });
  }
  HR.rebuild = build;

  function post(m) { try { parent !== window && parent.postMessage(m, '*'); } catch (e) {} }
  function fit() {
    if (HR.mode !== 'view') return;
    const s = Math.min(innerWidth / HR.W, innerHeight / HR.H);
    const st = stage(); st.style.transform = `translate(${(innerWidth - HR.W * s) / 2}px,${(innerHeight - HR.H * s) / 2}px) scale(${s})`;
  }
  function tick(ts) {
    if (!playing) return;
    const t = tOffset + (ts - tStart) / 1000, d = HR.duration + 0.4;
    if (t >= d) { if (loop) { tStart = ts; tOffset = 0; HR.seek(0); } else { playing = false; HR.seek(HR.duration); post({ type: 'hr:time', t: HR.duration, playing }); return; } }
    else HR.seek(t);
    post({ type: 'hr:time', t: HR.t, dur: HR.duration, playing });
    raf = requestAnimationFrame(tick);
  }
  HR.play = (from) => { if (from != null) HR.seek(from); tOffset = HR.t >= HR.duration ? 0 : HR.t; playing = true; tStart = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  HR.pause = () => { playing = false; cancelAnimationFrame(raf); post({ type: 'hr:time', t: HR.t, dur: HR.duration, playing }); };

  window.addEventListener('message', async (e) => {
    const d = e.data || {}; if (!d.type || !String(d.type).startsWith('hr:')) return;
    if (d.type === 'hr:config') { const was = playing; await build(d.cfg); if (was) HR.play(HR.t); }
    else if (d.type === 'hr:seek') { HR.pause(); HR.seek(d.t); post({ type: 'hr:time', t: HR.t, dur: HR.duration, playing: false }); }
    else if (d.type === 'hr:play') { loop = d.loop !== false; HR.play(d.from); }
    else if (d.type === 'hr:pause') HR.pause();
    else if (d.type === 'hr:loop') loop = !!d.loop;
    else if (d.type === 'hr:transparent') stage().classList.toggle('transparent', !!d.on);
  });
  window.addEventListener('resize', fit);

  HR.start = async function () {
    document.body.classList.add(HR.mode); document.documentElement.classList.add(HR.mode);
    const vp = h('div', { id: 'viewport' }, h('div', { id: 'stage' })); document.body.append(vp);
    if (params.get('bg') === 'transparent') stage().classList.add('transparent');
    fit();
    await build();
    const T = HR.tpl;
    post({ type: 'hr:ready', meta: { id: T.id, name: T.name, category: T.category, description: T.description, duration: T.duration, portrait: T.portrait || 'fit', defaults: T.defaults, fields: (() => { const extra = [...(T.noVfx ? [] : HR.vfxFields), ...(T.category === 'Thumbnail' ? [] : HR.sfxFields), ...(T.noStatus || T.ownStatus ? [] : HR.sharedFields)]; return [...T.fields.filter((f) => !extra.some((x) => x.key === f.key)), ...extra]; })(), theme: HR.THEME } });
    window.__ready = true;
    if (HR.mode === 'view' || (HR.mode === 'embed' && params.get('autoplay') !== '0')) HR.play(0);
  };
})();
