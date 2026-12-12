HR.template({
  id: 'canon-vs-theory', name: 'Canon vs Theory', category: 'Analysis', duration: 12,
  description: 'Two-column comparison that keeps confirmed facts (gold, solid) visibly separate from interpretation (red, dashed).',
  defaults: {
    duration: 12,
    kicker: 'Canon vs Theory',
    title: 'What we know, and what we think',
    canonLabel: 'Canon',
    canonSub: 'Confirmed in the source',
    theoryLabel: 'Theory',
    theorySub: 'Our interpretation',
    rows: [
      { canon: 'A fact that is stated or shown on screen.', source: 'Episode 3', theory: 'What it might imply, in your own words.' },
      { canon: 'A second confirmed fact.', source: 'Chapter 21', theory: 'A second interpretation that builds on it.' },
      { canon: 'A third confirmed fact.', source: 'Episode 9', theory: 'The bigger conclusion this could lead to.' },
    ],
    footer: 'Canon = shown or stated in the source · Theory = interpretation, not confirmed',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'canonLabel', label: 'Left label', type: 'text' }, { key: 'canonSub', label: 'Left sub-label', type: 'text' },
    { key: 'theoryLabel', label: 'Right label', type: 'text' }, { key: 'theorySub', label: 'Right sub-label', type: 'text' },
    { key: 'rows', label: 'Rows (max 4)', type: 'list', max: 4, item: [{ key: 'canon', label: 'Canon fact', type: 'textarea' }, { key: 'source', label: 'Source ref', type: 'text' }, { key: 'theory', label: 'Theory / interpretation', type: 'textarea' }, { key: 'at', label: 'Appear at (s)', type: 'number', step: 0.5 }] },
    { key: 'footer', label: 'Footer note', type: 'text' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const rows = (cfg.rows || []).slice(0, 4), n = rows.length;
    HR.C.header(root, cfg, { rule: false, size: HR.text(cfg.title).length > 36 ? 44 : 52 });
    // column headers
    const hd = (side, tag, sub, at) => { const d = h('div', 'cv-hd ' + side, tag, h('span', { class: 'micro cv-hdsub', text: sub })); root.append(d); HR.fadeUp(d, at, 0.8, 12); return d; };
    hd('l', HR.C.tag(cfg.canonLabel, 'solid-gold', HR.C.icon('check', 'var(--bg)')), cfg.canonSub, 1.0);
    hd('r', HR.C.tag(cfg.theoryLabel, 'red dashed', HR.C.icon('q', 'currentColor')), cfg.theorySub, 1.3);
    const div = h('div', 'cv-div'); root.append(div); HR.grow(div, 0.9, 1.4, 'y');
    const top = 300, bot = 940, gap = 22, rh = Math.min(200, (bot - top) / Math.max(1, n) - gap); const times = HR.sched(rows, 2.0, Math.max(4, dur - 2.5), 2.4);
    rows.forEach((r, i) => {
      const y = top + i * (rh + gap), T = times[i], geo = { top: y + 'px', height: rh + 'px' };
      const c = h('div', { class: 'cv-canon', style: geo }, h('div', { class: 'cv-ct', text: r.canon }), r.source ? h('div', { class: 'micro cv-src', text: r.source }) : null);
      const th = h('div', { class: 'cv-theory', style: geo }, h('div', { class: 'ital cv-tt', text: r.theory }));
      const ar = h('div', { class: 'cv-ar', style: { top: y + rh / 2 - 28 + 'px' } }, HR.C.icon('arrow', 'var(--text)'));
      root.append(c, th, ar);
      HR.fadeSide(c, T, 0.9, -60); HR.pop(ar, T + 0.7, 0.6); HR.fadeSide(th, T + 1.0, 0.9, 60);
    });
    if (cfg.footer) { const f = h('div', { class: 'micro cv-foot', text: cfg.footer }); root.append(f); HR.fadeIn(f, 1.5, 1); }
    HR.C.chrome(root, cfg, '');
  },
});
