HR.template({
  id: 'thumb-compare', name: 'Thumbnail · Comparison', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'Two characters, abilities or forms split by a diagonal — for power-system and "who/which" videos. Render with --thumb.',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    nameA: 'Name A', nameB: 'Name B', vs: 'VS',
    imageA: 'assets/placeholders/portrait.svg', imageB: 'assets/placeholders/portrait-b.svg',
    status: '', branding: true,
  },
  fields: [
    { key: 'nameA', label: 'Left name / label (1–2 words)', type: 'text' },
    { key: 'imageA', label: 'Left image', type: 'image' },
    { key: 'nameB', label: 'Right name / label (1–2 words)', type: 'text' },
    { key: 'imageB', label: 'Right image', type: 'image' },
    { key: 'vs', label: 'Centre word (VS, or a very short question)', type: 'text' },
  ],
  build({ cfg, root }) {
    const { h } = HR;
    [['A', 'a'], ['B', 'b']].forEach(([k, c], i) => {
      const half = h('div', 'th-half ' + c); half.append(HR.img(cfg['image' + k] || 'assets/placeholders/portrait.svg', 'cover-img'), h('div', 'fill th-halfscrim'));
      root.append(half); HR.fadeIn(half, 0.05 + i * 0.1, 0.5);
      const nm = h('div', { class: 'display th-name ' + c, 'data-main': '', text: cfg['name' + k] }); root.append(nm); HR.fadeUp(nm, 0.3 + i * 0.1, 0.5, 20);
    });
    const line = HR.svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }, HR.svg('path', { d: 'M1010 0 L910 1080', stroke: 'var(--red)', 'stroke-width': 10, fill: 'none', pathLength: 1 }));
    root.append(line); HR.draw(line.firstChild, 0.2, 0.5);
    const vs = h('div', 'th-vs', h('div', { class: 'display th-vst', text: cfg.vs })); root.append(vs); HR.pop(vs, 0.5, 0.5);
    HR.C.thumbMark(root, cfg);
  },
});
