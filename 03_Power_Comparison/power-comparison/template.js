HR.template({
  id: 'power-comparison', name: 'Power Comparison', category: 'Analysis', duration: 11,
  description: 'Compare 2–3 characters or abilities across categories. Bars or 5-step tiers; unknown values are shown as unknown. No numbers are invented.',
  defaults: {
    duration: 11,
    kicker: 'Power Comparison',
    title: 'Who has the edge?',
    disclaimer: 'Placeholder values — replace with figures you can justify from the source, or mark as opinion.',
    style: 'bars',
    showValues: false,
    contenders: [
      { name: 'Character A', sub: 'Ability / form', image: 'assets/placeholders/portrait.svg', color: 'white' },
      { name: 'Character B', sub: 'Ability / form', image: 'assets/placeholders/portrait-b.svg', color: 'red' },
    ],
    categories: [
      { label: 'Speed', values: [70, 55] },
      { label: 'Durability', values: [50, 80] },
      { label: 'Range', values: [null, 60] },
      { label: 'Technique', values: [85, 65] },
      { label: 'Versatility', values: [40, 75] },
    ],
    verdict: '',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'style', label: 'Indicator style', type: 'select', options: ['bars', 'tiers'] },
    { key: 'showValues', label: 'Show numbers', type: 'bool' },
    { key: 'contenders', label: 'Contenders (2–3)', type: 'list', max: 3, item: [{ key: 'name', label: 'Name', type: 'text' }, { key: 'sub', label: 'Ability / form', type: 'text' }, { key: 'image', label: 'Image', type: 'image' }, { key: 'color', label: 'Colour', type: 'select', options: ['white', 'red', 'gold'] }] },
    { key: 'categories', label: 'Categories (max 6) — values: one 0-100 number per contender, blank/null = unknown', type: 'list', max: 6, item: [{ key: 'label', label: 'Category', type: 'text' }, { key: 'values', label: 'Values (e.g. 70, 55, null)', type: 'numlist' }] },
    { key: 'verdict', label: 'Verdict line (optional)', type: 'text' },
    { key: 'disclaimer', label: 'Disclaimer', type: 'text' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 30, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const CL = { white: 'var(--text)', red: 'var(--red)', gold: 'var(--gold)' };
    const ppl = (cfg.contenders || []).slice(0, 3); const N = Math.max(2, ppl.length);
    const cats = (cfg.categories || []).slice(0, 6);
    const col = (i) => CL[ppl[i].color] || CL[['white', 'red', 'gold'][i]];
    const tiers = cfg.style === 'tiers';

    HR.C.header(root, cfg, { size: 52, ruleTop: 178 });

    /* one bar. dir 'l' grows leftwards, 'r' rightwards. x/y/w are layout data, colours come from the contender */
    const bar = (parent, i, v, x, w, y, dir, at, win) => {
      HR.cue('tick', at, 0.4);
            const wrap = h('div', { class: 'pc-bar', style: { left: x + 'px', top: y - 8 + 'px', width: w + 'px' } });
      const track = h('div', 'pc-track'); wrap.append(track);
      if (v == null || isNaN(v)) {
        const u = h('div', 'pc-hatch'); wrap.append(u);
        HR.mask(u, at, 0.9, dir === 'l' ? 'left' : 'right');
        const q = h('div', { class: 'micro pc-unk ' + dir, text: 'Unknown' }); wrap.append(q); HR.fadeIn(q, at + 0.4, 0.6);
      } else {
        const frac = Math.max(0, Math.min(100, v)) / 100;
        const fillColor = col(i), op = win === false ? 0.5 : 1;
        if (tiers) {
          const n = Math.ceil(frac * 5), gap = 6, sw = (w - gap * 4) / 5;
          for (let s = 0; s < 5; s++) {
            const px = dir === 'l' ? w - (s + 1) * sw - s * gap : s * (sw + gap);
            const seg = h('div', { class: 'pc-seg' + (s < n ? '' : ' empty'), style: Object.assign({ left: px + 'px', width: sw + 'px' }, s < n ? { background: fillColor, opacity: op } : {}) }); wrap.append(seg);
            if (s < n) A(seg, [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: op, transform: 'none' }], { at: at + s * 0.09, dur: 0.5, ease: ease.out });
          }
          track.classList.add('off');
        } else {
          const f = h('div', { class: 'pc-fill ' + dir, style: { width: frac * 100 + '%', background: fillColor, opacity: op } });
          wrap.append(f); A(f, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { at, dur: 1.1, ease: ease.io });
        }
        if (cfg.showValues) { const nv = h('div', { class: 'pc-val ' + dir, style: { color: fillColor }, text: String(Math.round(v)) }); wrap.append(nv); HR.fadeIn(nv, at + 0.6, 0.5); }
      }
      parent.append(wrap);
    };
    const head = (i, cx, y, size) => {
      const c = col(i);
      const box = h('div', { class: 'pc-head', style: { left: cx - 260 + 'px', top: y + 'px' } },
        HR.C.avatar(ppl[i].image, size, c),
        h('div', { class: 'display s pc-name', text: ppl[i].name }),
        h('div', { class: 'micro pc-sub', style: { color: c === 'var(--text)' ? 'var(--muted)' : c }, text: ppl[i].sub }));
      root.append(box); HR.pop(box, 0.9 + i * 0.25, 0.9); return box;
    };

    if (N === 2) {
      head(0, 480, 196, 190); head(1, 1440, 196, 190);
      const vs = h('div', 'pc-vs', h('div', { class: 'display', text: 'VS' }));
      root.append(vs); HR.pop(vs, 1.5, 0.8);
      const top = 560, bot = 950, rh = Math.min(92, (bot - top) / Math.max(1, cats.length)); const times = HR.sched(cats, 2.2, dur - 2.2, 1.1);
      const axis = h('div', { class: 'vrule pc-axis', style: { top: top - 30 + 'px', height: cats.length * rh + 30 + 'px' } }); root.append(axis); A(axis, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { at: 1.8, dur: 1.2, ease: ease.io });
      cats.forEach((c, r) => {
        const y = top + r * rh + rh / 2, a = c.values?.[0], b = c.values?.[1], known = a != null && b != null;
        const lab = h('div', { class: 'micro pc-lab', style: { top: y - 38 + 'px' }, text: c.label });
        root.append(lab); HR.fadeUp(lab, times[r], 0.7, 10);
        bar(root, 0, a, 170, 640, y + 4, 'l', times[r] + 0.1, known ? a >= b : undefined);
        bar(root, 1, b, 1110, 640, y + 4, 'r', times[r] + 0.1, known ? b >= a : undefined);
      });
    } else {
      const xs = [480, 960, 1440]; ppl.forEach((p, i) => head(i, xs[i], 190, 150));
      const top = 530, bot = 950, rh = Math.min(100, (bot - top) / Math.max(1, cats.length)); const times = HR.sched(cats, 2.2, dur - 2.2, 1.1);
      cats.forEach((c, r) => {
        const y0 = top + r * rh, lab = h('div', { class: 'micro pc-lab3', style: { top: y0 + 20 + 'px' }, text: c.label });
        const ln = h('div', { class: 'rule thin pc-ln', style: { top: y0 + 'px' } }); root.append(ln, lab); HR.grow(ln, times[r], 0.8); HR.fadeUp(lab, times[r], 0.7, 10);
        const vals = ppl.map((_, i) => c.values?.[i]); const known = vals.filter((v) => v != null); const mx = known.length > 1 ? Math.max(...known) : null;
        vals.forEach((v, i) => bar(root, i, v, 380, 1440, y0 + 26 + i * 22, 'r', times[r] + 0.1 + i * 0.12, mx == null ? undefined : v == null ? undefined : v >= mx));
      });
    }
    if (cfg.verdict) { const v = h('div', { class: 'pc-verdict', text: cfg.verdict }); root.append(v); HR.fadeUp(v, dur - 3.2, 0.9, 14); }
    if (cfg.disclaimer) { const d = h('div', { class: 'micro pc-disc', text: cfg.disclaimer }); root.append(d); HR.fadeIn(d, 1.2, 1); }
  },
});
