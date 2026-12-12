HR.template({
  id: 'chapter-card', name: 'Chapter / Episode Card', category: 'Documentary', duration: 5, portrait: 'native',
  description: 'Numbered chapter title that opens a section. Works over footage (transparent) or on the dark background.',
  defaults: {
    duration: 5,
    label: 'Chapter',
    number: '01',
    total: 5,
    title: 'The chapter title',
    subtitle: 'A short line that frames what this section covers.',
    backgroundImage: '',
    branding: false,
  },
  fields: [
    { key: 'label', label: 'Label (Chapter / Episode / Part)', type: 'text' },
    { key: 'number', label: 'Number', type: 'text' },
    { key: 'total', label: 'Total chapters (progress pips, 0 = hide)', type: 'number', min: 0, max: 12 },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 3, max: 15, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    root.append(h('div', 'fill scrim-l ch-scrim'));
    HR.cue('whoosh', 0.2, 0.5);
    const tl = h('div', 'rule thin ch-rule-t'), bl = h('div', 'rule thin ch-rule-b');
    root.append(tl, bl); HR.grow(tl, 0.1, 1.4); HR.grow(bl, 0.1, 1.4);
    const num = h('div', 'ch-num'), nin = h('div', { class: 'display ch-num-in', text: cfg.number }); num.append(nin); root.append(num);
    A(nin, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { at: 0.2, dur: 1.4, ease: ease.out });
    const vr = h('div', 'vrule ch-vr'); root.append(vr); A(vr, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { at: 0.6, dur: 1.1, ease: ease.io });
    const col = h('div', 'ch-col'); root.append(col);
    const k = h('div', { class: 'eyebrow ch-k', text: `${cfg.label} ${cfg.number}` }); col.append(k); HR.fadeSide(k, 0.9, 0.8, -20);
    const len = HR.text(cfg.title).length; const tt = h('div', 'display ch-title ' + (len > 40 ? 'sm' : len > 22 ? 'md' : '')); col.append(tt);
    const te = HR.words(tt, cfg.title, { at: 1.1, stagger: 0.12, dur: 1.0 });
    const sb = h('div', { class: 'body l ch-sub', text: cfg.subtitle }); col.append(sb); HR.fadeUp(sb, te - 0.4, 0.9, 16);
    if (cfg.total > 0) {
      const cur = parseInt(cfg.number, 10) || 1, pips = h('div', 'ch-pips');
      for (let i = 1; i <= Math.min(12, cfg.total); i++) { const p = h('i', i === cur ? 'cur' : i < cur ? 'done' : ''); pips.append(p); A(p, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { at: te - 0.2 + i * 0.05, dur: 0.6, ease: ease.out }); }
      pips.append(h('span', { class: 'micro', text: `${String(cur).padStart(2, '0')} / ${String(cfg.total).padStart(2, '0')}` })); root.append(pips); HR.fadeIn(pips, te - 0.3, 0.6);
    }
  },
});
