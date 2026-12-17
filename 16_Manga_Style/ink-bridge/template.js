HR.template({
  id: 'ink-bridge', name: 'Ink Bridge', category: 'Manga Style', duration: 4.4, noGlobalExit: true,
  description: 'A picture hardens into a pure black/white silhouette, pushes in until the screen is ink, then black — a bridge between sections. mode "in" plays it backwards (black → silhouette → picture).',
  defaults: { duration: 4.4, image: 'assets/placeholders/portrait.svg', mode: 'out', focus: '50% 35%', invert: false },
  fields: [
    { key: 'image', label: 'Picture', type: 'image' },
    { key: 'mode', label: 'Direction', type: 'select', options: ['out', 'in'] },
    { key: 'focus', label: 'Push-in point (CSS position, e.g. 50% 35%)', type: 'text' },
    { key: 'invert', label: 'Invert the silhouette', type: 'bool' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 2, max: 10, step: 0.1 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, E = HR.ease, rev = cfg.mode === 'in';
    root.append(h('div', 'mg-black'));
    const L = h('div', 'mg-ink-layer'); HR.bgImage(L, cfg.image); L.style.transformOrigin = cfg.focus || '50% 35%'; root.append(L);
    const black = h('div', 'mg-black'); root.append(black);
    /* one multi-keyframe track per property, so nothing overrides anything; "in" mirrors the times */
    const track = (el, prop, pts) => {
      const P = pts.map(([t, v, e]) => [rev ? dur - t : t, v, e]).sort((a, b) => a[0] - b[0]);
      const fr = P.map(([t, v, e]) => ({ [prop]: v, offset: t / dur, easing: rev ? E.io : e || E.io }));
      if (fr[0].offset > 0) fr.unshift({ [prop]: fr[0][prop], offset: 0 }); if (fr[fr.length - 1].offset < 1) fr.push({ [prop]: fr[fr.length - 1][prop], offset: 1 });
      return A(el, fr, { at: 0, dur, ease: E.lin });
    };
    const hard = `grayscale(1) contrast(14) brightness(${cfg.invert ? 0.55 : 1.25})`;
    track(L, 'filter', [[dur * 0.22, 'grayscale(0) contrast(1) brightness(1)'], [dur * 0.5, hard]]);
    track(L, 'transform', [[0, 'scale(1)', E.drift], [dur * 0.62, 'scale(1.35)', E.in], [dur * 0.88, 'scale(6)']]);
    track(black, 'opacity', [[dur * 0.8, 0], [dur * 0.94, 1]]);
    HR.cue(rev ? 'riser' : 'whoosh', rev ? 0 : dur * 0.2, 0.7); HR.cue(rev ? 'whoosh' : 'thump', rev ? dur * 0.45 : dur * 0.84, 0.8);
  },
});
