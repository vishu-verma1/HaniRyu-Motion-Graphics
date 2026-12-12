HR.template({
  id: 'thumb-board', name: 'Thumbnail · Detective Board', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'Pinned evidence joined by red string around one big question mark — for mystery and foreshadowing videos. Render with --thumb.',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    text: 'The *hidden* clue',
    images: ['assets/placeholders/portrait.svg', 'assets/placeholders/scene.svg', 'assets/placeholders/portrait-b.svg'],
    mark: '?',
    status: '', branding: true,
  },
  fields: [
    { key: 'text', label: 'Thumbnail text (2–4 words, *word* = accent)', type: 'textarea' },
    { key: 'images', label: 'Three evidence images', type: 'strlist' },
    { key: 'mark', label: 'Big symbol (?, !, or blank)', type: 'text' },
  ],
  build({ cfg, root }) {
    const { h, svg } = HR, imgs = (cfg.images || []).slice(0, 3); while (imgs.length < 3) imgs.push('assets/placeholders/scene.svg');
    const pins = [[340, 250], [880, 190], [1350, 310]]; // pin heads (design px), the cards hang from them
    const s = svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: '0 0 1920 1080' });
    const path = svg('path', { d: `M${pins[0][0]} ${pins[0][1]} L${pins[1][0]} ${pins[1][1]} L${pins[2][0]} ${pins[2][1]}`, stroke: 'var(--red)', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1 });
    imgs.forEach((src, i) => {
      const c = h('div', { class: 'th-card c' + (i + 1), style: { left: pins[i][0] + 'px', top: pins[i][1] + 'px' } }); c.append(HR.img(src, 'cover-img'), h('i', 'th-pin')); root.append(c); HR.pop(c, 0.1 + i * 0.12, 0.5);
    });
    root.append(s); s.append(path); HR.draw(path, 0.5, 0.7);
    if (HR.text(cfg.mark)) { const q = h('div', { class: 'display th-q', text: cfg.mark }); root.append(q); HR.pop(q, 0.7, 0.5); }
    const t = HR.C.thumbText(root, cfg.text, { size: 150 }); t.classList.add('th-under');
    HR.C.thumbMark(root, cfg);
  },
});
