HR.template({
  id: 'section-transition', name: 'Section Transition', category: 'Documentary', duration: 3.4, noGlobalExit: true, portrait: 'native',
  description: 'Full-screen title curtain. Wipes in, holds the title, wipes out — export with alpha and drop it between sections as a real transition.',
  defaults: {
    duration: 3.4,
    label: 'Part 02',
    title: 'Section Title',
    subtitle: '',
    backgroundImage: '',
  },
  fields: [
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'subtitle', label: 'Subtitle (optional)', type: 'text' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 2, max: 10, step: 0.1 },
  ],
  build({ cfg, root, dur }) {
    const { h, A, svg } = HR, ease = HR.ease;
    const IN = 0.85, OUT = 0.85, CX = HR.W / 2, CY = HR.H / 2;
    HR.cue('whoosh', 0, 0.8); HR.cue('whoosh', dur - OUT, 0.8);
    const curtain = h('div', 'fill st-curtain');
    root.append(curtain);
    A(curtain, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { at: 0, dur: IN, ease: ease.io });
    A(curtain, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { at: dur - OUT, dur: OUT, ease: ease.io, fill: 'forwards' });
    // thin ring behind the title
    const S = svg('svg', { class: 'svg-layer', width: HR.W, height: HR.H, viewBox: `0 0 ${HR.W} ${HR.H}` }); curtain.append(S);
    const ring = svg('circle', { class: 'st-ring a', cx: CX, cy: CY, r: 330, pathLength: 1, transform: `rotate(-90 ${CX} ${CY})` }); S.append(ring); HR.draw(ring, 0.4, 1.4);
    const ring2 = svg('circle', { class: 'st-ring b', cx: CX, cy: CY, r: 330, pathLength: 1, transform: `rotate(-90 ${CX} ${CY})` }); S.append(ring2);
    A(ring2, [{ strokeDashoffset: 0, opacity: 0, offset: 0 }, { strokeDashoffset: -0.02, opacity: 1, offset: 0.1 }, { strokeDashoffset: -0.62, opacity: 1 }], { at: 0.4, dur: dur - 0.9, ease: ease.drift });
    const c = h('div', 'st-c'); curtain.append(c);
    const lab = h('div', 'st-lab', h('i', 'rule'), h('span', { class: 'eyebrow', text: cfg.label }), h('i', 'rule'));
    c.append(lab); HR.fadeIn(lab, 0.55, 0.6); HR.grow(lab.firstChild, 0.6, 0.9); HR.grow(lab.lastChild, 0.6, 0.9);
    const len = HR.text(cfg.title).length; const tt = h('div', 'display st-title ' + (len > 34 ? 's84' : len > 20 ? 's108' : '')); c.append(tt);
    const te = HR.words(tt, cfg.title, { at: 0.7, stagger: 0.12, dur: 0.95 });
    if (cfg.subtitle) { const s = h('div', { class: 'body l st-sub', text: cfg.subtitle }); c.append(s); HR.fadeUp(s, te - 0.5, 0.8, 14); }
  },
});
