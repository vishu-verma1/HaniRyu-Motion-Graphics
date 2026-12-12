HR.template({
  id: 'arc-intro', name: 'Arc / Location Introduction', category: 'Storytelling', portrait: 'native', duration: 8,
  description: 'Cinematic title over your footage or artwork: slow push, letterbox bars, large title, short context.',
  defaults: {
    duration: 8,
    kicker: 'Arc 01',
    title: 'The Arc Title',
    subtitle: 'Location · Episodes 1–12',
    description: 'A short line of context: where we are, what is at stake, and why this arc matters.',
    meta: ['Episodes 1–12', 'Chapters 1–45'],
    backgroundImage: 'assets/placeholders/landscape.svg',
    bars: true,
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker (Arc 01 / Location)', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'subtitle', label: 'Subtitle', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'meta', label: 'Meta tags', type: 'strlist', max: 4 },
    { key: 'backgroundImage', label: 'Background image / frame', type: 'image' },
    { key: 'bars', label: 'Cinematic bars', type: 'bool' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 4, max: 30, step: 0.5 },
  ],
  background: (cfg) => ({ image: cfg.backgroundImage, dim: 0.25, push: 1.14, grid: false, pan: -30 }),
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    root.append(h('div', 'fill scrim-b ai-scrim-b'), h('div', 'fill scrim-l ai-scrim-l'));
    HR.cue('whoosh', 0.1, 0.6);
    const wrap = h('div', 'fill'); root.append(wrap);
    HR.drift(wrap, { x: 0 }, { x: HR.portrait ? 14 : 26 }); // counter-drift against the background push = parallax
    const L = h('div', 'ai-L'); wrap.append(L);
    const k = h('div', 'eyebrow ai-k', cfg.kicker, h('i', 'rule')); L.append(k); HR.fadeSide(k, 0.9, 0.9, -24); HR.grow(k.lastChild, 1.1, 1.2);
    const len = HR.text(cfg.title).length;
    const t = h('div', 'display ai-title ' + (len > 60 ? 's80' : len > 40 ? 's96' : len > 22 ? 's118' : len > 14 ? 's144' : '')); L.append(t);
    HR.words(t, cfg.title, { at: 1.2, stagger: 0.14, dur: 1.1 });
    const sub = h('div', { class: 'ai-sub', text: cfg.subtitle }); L.append(sub); HR.fadeUp(sub, 2.2, 0.9, 16);
    const ds = h('div', { class: 'body ai-desc', text: cfg.description }); wrap.append(ds); HR.fadeUp(ds, 2.6, 1, 20);
    const ln = h('div', 'rule thin ai-line'); wrap.append(ln); HR.grow(ln, 2.4, 1.0);
    const metas = (cfg.meta || []).filter(Boolean).slice(0, 4);
    if (metas.length) { const m = h('div', 'ai-meta', ...metas.map((x) => HR.C.tag(x, ''))); wrap.append(m); HR.fadeUp(m, 2.8, 0.9, 14); }
    if (cfg.bars !== false) {
      const tb = h('div', 'ai-bar top'), bb = h('div', 'ai-bar bot'); root.append(tb, bb);
      A(tb, [{ transform: 'translateY(-100%)' }, { transform: 'none' }], { at: 0.1, dur: 1.2, ease: ease.io }); A(bb, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { at: 0.1, dur: 1.2, ease: ease.io });
    }
    HR.C.chrome(root, Object.assign({}, cfg, { branding: false }), '');
    if (cfg.branding !== false) { const lg = HR.C.logo({ size: 22, tagline: false }); lg.classList.add('ai-logo'); root.append(lg); HR.fadeIn(lg, 1.0, 1); }
  },
});
