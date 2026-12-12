HR.template({
  id: 'thumb-collage', name: 'Thumbnail · Three-Panel Collage', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'Three connected source moments that show a progression or a reveal, with one short line underneath. Render with --thumb.',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    text: 'It was *planned*',
    images: ['assets/placeholders/portrait.svg', 'assets/placeholders/scene.svg', 'assets/placeholders/portrait-c.svg'],
    status: '', branding: true,
  },
  fields: [
    { key: 'text', label: 'Thumbnail text (2–4 words, *word* = accent)', type: 'textarea' },
    { key: 'images', label: 'Three source images, in story order', type: 'strlist' },
  ],
  build({ cfg, root }) {
    const { h } = HR, imgs = (cfg.images || []).slice(0, 3); while (imgs.length < 3) imgs.push('assets/placeholders/scene.svg');
    imgs.forEach((src, i) => {
      const p = h('div', 'th-panel p' + (i + 1)); p.append(HR.img(src, 'cover-img'), h('b', { class: 'th-num', text: String(i + 1) })); root.append(p); HR.pop(p, 0.1 + i * 0.12, 0.5);
    });
    HR.C.thumbText(root, cfg.text, { size: 150 }).classList.add('th-under');
    HR.C.thumbMark(root, cfg);
  },
});
