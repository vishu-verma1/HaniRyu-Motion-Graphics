HR.template({
  id: 'hanging-sign', name: 'Hanging Sign', category: 'Manga Style', duration: 5, noGlobalExit: true,
  description: 'Text carried by an object: a sign drops in on two ropes, swings like a pendulum and settles. A playful way to introduce a word or a "suppose…" idea.',
  defaults: { duration: 5, text: 'Maan *lo*', sub: '', width: 900, hang: 390, backgroundImage: 'assets/placeholders/scene.svg', backgroundDim: 0.55 },
  fields: [
    { key: 'text', label: 'Sign text (*word* = red)', type: 'text' },
    { key: 'sub', label: 'Small line under it (optional)', type: 'text' },
    { key: 'backgroundImage', label: 'Backdrop picture (shown blurred; blank = plain dark)', type: 'image' },
    { key: 'width', label: 'Sign width (px)', type: 'number', min: 500, max: 1400, step: 20 },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 3, max: 12, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A, svg } = HR, E = HR.ease, W = Math.min(1500, Math.max(500, +cfg.width || 900)), top = +cfg.hang || 300, cx = 1920 / 2;
    HR.manga.backdrop(root, cfg);
    const pend = h('div', 'mg-hs'); pend.style.transformOrigin = `${cx}px 0px`; root.append(pend);
    const S = svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: `0 0 ${1920} ${1080}` }); pend.append(S);
    [[-W / 2 + 70], [W / 2 - 70]].forEach(([dx]) => S.append(svg('line', { class: 'mg-rope', x1: cx, y1: -40, x2: cx + dx, y2: top + 6 })));
    const sign = h('div', 'mg-sign'); Object.assign(sign.style, { left: cx - W / 2 + 'px', top: top + 'px', width: W + 'px', minHeight: '230px' }); pend.append(sign);
    const g = h('div', 'mg-sg'); sign.append(g); const len = HR.text(cfg.text).replace(/\*/g, '').length; g.style.fontSize = Math.round(Math.min(112, (W - 112) / (0.56 * Math.max(4, len)))) + 'px';
    const end = HR.words(g, cfg.text, { at: 0.4, stagger: 0.09, dur: 0.55, mode: 'rise' });
    if (cfg.sub) { const s2 = h('div', { class: 'mg-ss', text: cfg.sub }); sign.append(s2); HR.fadeUp(s2, end - 0.3, 0.6, 10); }
    // drop in, then a damped pendulum (sampled, so it is exactly seekable)
    A(pend, [{ transform: 'translateY(-130%)' }, { transform: 'none' }], { at: 0, dur: 0.85, ease: E.out });
    const sw = 3.2, N = 36, fr = []; for (let i = 0; i <= N; i++) { const t = (i / N) * sw; fr.push({ transform: `rotate(${(7 * Math.exp(-1.25 * t) * Math.cos(5.2 * t)).toFixed(3)}deg)`, offset: i / N }); }
    A(pend, fr, { at: 0.7, dur: sw, ease: E.lin, fill: 'both' });
    HR.cue('swipe', 0.1, 0.6); HR.cue('thump', 0.7, 0.35);
    A(pend, [{ opacity: 1 }, { opacity: 0 }], { at: dur - 0.5, dur: 0.5, ease: E.in, fill: 'forwards' }); HR.cue('whoosh', dur - 0.55, 0.3);
  },
});
