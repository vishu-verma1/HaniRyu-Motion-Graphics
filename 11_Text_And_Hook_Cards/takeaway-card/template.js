HR.template({
  id: 'takeaway-card', name: 'Key Takeaway Card', category: 'Documentary', portrait: 'native', duration: 6,
  description: 'One conclusion, large and readable, with a quiet orbit motif. Short entrance, short exit.',
  defaults: {
    duration: 6,
    label: 'Key takeaway',
    statement: 'The one conclusion the viewer should leave with.',
    support: '',
    index: '',
    backgroundImage: '',
    branding: false,
  },
  fields: [
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'index', label: 'Index (optional, e.g. 01)', type: 'text' },
    { key: 'statement', label: 'Statement (use *word* for emphasis)', type: 'textarea' },
    { key: 'support', label: 'Supporting line (optional)', type: 'textarea' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 3, max: 15, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A, svg } = HR, ease = HR.ease;
    root.append(h('div', 'fill scrim-l'));
    HR.cue('whoosh', 0.1, 0.4);
    // orbit motif
    const CX = HR.portrait ? 760 : 1560, CY = HR.portrait ? 420 : 540, origin = `${CX}px ${CY}px`;
    const S = svg('svg', { class: 'svg-layer', width: HR.W, height: HR.H, viewBox: `0 0 ${HR.W} ${HR.H}` }); root.append(S);
    const g = svg('g', { style: `transform-origin:${origin}` }); S.append(g);
    [150, 250, 350].forEach((r, i) => { const ci = svg('circle', { class: `tk-ring r${i + 1}`, cx: CX, cy: CY, r, pathLength: 1, transform: `rotate(-90 ${CX} ${CY})` }); g.append(ci); HR.draw(ci, 0.2 + i * 0.2, 1.3); });
    const dot = svg('g', { style: `transform-origin:${origin}` }, svg('circle', { class: 'tk-dot', cx: CX + 250, cy: CY, r: 9 })); S.append(dot);
    A(dot, [{ transform: 'rotate(0deg)', opacity: 0, offset: 0 }, { transform: 'rotate(40deg)', opacity: 1, offset: 0.12 }, { transform: 'rotate(300deg)', opacity: 1 }], { dur, ease: ease.drift });
    // text
    const col = h('div', 'tk-col'); root.append(col);
    const bar = h('div', 'vrule tk-bar'); root.append(bar); A(bar, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { at: 0.1, dur: 0.9, ease: ease.io });
    const tg = h('div', 'tk-tag', HR.C.tag(cfg.label, 'solid-red', HR.C.icon('diamond', 'currentColor')), cfg.index ? h('span', { class: 'micro', text: cfg.index }) : null); col.append(tg); HR.fadeSide(tg, 0.3, 0.7, -20);
    const len = HR.text(cfg.statement).length;
    const st = h('div', 'display tk-st ' + (len > 130 ? 's56' : len > 80 ? 's68' : len > 40 ? 's84' : '')); col.append(st);
    const se = HR.words(st, cfg.statement, { at: 0.5, stagger: 0.07, dur: 0.8, em: 'em gold-em' });
    if (cfg.support) { const sp = h('div', { class: 'body l tk-sup', text: cfg.support }); col.append(sp); HR.fadeUp(sp, se - 0.2, 0.8, 14); }
  },
});
