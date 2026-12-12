HR.template({
  id: 'thumb-hero', name: 'Thumbnail · Hero / Candid Moment', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'One character, one idea, 2–4 words. Covers the "Surrounded Hero", "Candid Source Moment", "Cinematic Text" and "Ultra-Minimal" formats. Render with --thumb (1280×720 JPEG).',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    text: 'Why he *lied*',
    tag: 'Chapter 000',
    image: 'assets/placeholders/portrait.svg',
    side: 'right',
    minimal: false,
    status: '',
    branding: true,
  },
  fields: [
    { key: 'text', label: 'Thumbnail text (2–4 words, *word* = accent colour, new line = \\n)', type: 'textarea' },
    { key: 'tag', label: 'Small tag (series / chapter, blank = none)', type: 'text' },
    { key: 'image', label: 'Main image (a real panel / frame; the subject must be recognisable)', type: 'image' },
    { key: 'side', label: 'Image side', type: 'select', options: ['right', 'left', 'center'] },
    { key: 'minimal', label: 'Ultra-minimal (smaller text, more empty space)', type: 'bool' },
  ],
  build({ cfg, root }) {
    const { h } = HR, side = ['left', 'center'].includes(cfg.side) ? cfg.side : 'right';
    const img = h('div', 'th-hero ' + side); img.append(HR.img(cfg.image || 'assets/placeholders/portrait.svg', 'cover-img')); root.append(img); HR.fadeIn(img, 0, 0.6);
    root.append(h('div', 'fill th-scrim ' + side));
    const col = h('div', 'th-col ' + side + (cfg.minimal ? ' min' : '')); root.append(col);
    if (HR.text(cfg.tag)) col.append(h('div', 'th-tagrow', HR.C.tag(cfg.tag, 'gold th-tag')));
    HR.C.thumbText(col, cfg.text, cfg.minimal ? { size: 150 } : {});
    const bar = h('div', 'rule th-bar'); col.append(bar); HR.grow(bar, 0.5, 0.5);
    HR.C.thumbMark(root, cfg);
  },
});
