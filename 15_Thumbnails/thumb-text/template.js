HR.template({
  id: 'thumb-text', name: 'Thumbnail · Prime Text', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'A short phrase IS the thumbnail — for quick facts and strong claims. Optional dimmed source image behind it. Render with --thumb.',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    text: 'He never\n*wanted* power',
    tag: 'Chapter 000',
    image: '',
    status: '', branding: true,
  },
  fields: [
    { key: 'text', label: 'Thumbnail text (2–4 words, *word* = accent, \\n = new line)', type: 'textarea' },
    { key: 'tag', label: 'Small tag (blank = none)', type: 'text' },
    { key: 'image', label: 'Background image (optional, dimmed)', type: 'image' },
  ],
  build({ cfg, root }) {
    const { h } = HR;
    if (cfg.image) { const b = h('div', 'fill th-dimbg'); b.append(HR.img(cfg.image, 'cover-img')); root.append(b, h('div', 'fill th-dimscrim')); }
    const col = h('div', 'th-center'); root.append(col);
    if (HR.text(cfg.tag)) col.append(h('div', 'th-tagrow c', HR.C.tag(cfg.tag, 'gold th-tag')));
    HR.C.thumbText(col, cfg.text, { size: undefined });
    const bar = h('div', 'rule th-bar c'); col.append(bar); HR.grow(bar, 0.5, 0.5);
    HR.C.thumbMark(root, cfg);
  },
});
