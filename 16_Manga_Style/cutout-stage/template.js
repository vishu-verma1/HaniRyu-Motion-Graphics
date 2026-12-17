HR.template({
  id: 'cutout-stage', name: 'Cutout Stage', category: 'Manga Style', duration: 7, noGlobalExit: true,
  description: 'A background-less character (PNG) rises onto a scene, floats, and speaks in manga speech bubbles. Optional leaning picture card. Bake a white sticker outline first with tools/sticker.mjs.',
  defaults: {
    duration: 7, backgroundImage: 'assets/placeholders/scene.svg', backgroundDim: 0.55, cutout: 'assets/placeholders/portrait-b.svg', cutX: 68, cutH: 88, from: 'bottom',
    card: '', cardAt: 1.2,
    bubbles: [{ text: 'Ye *sach* mein main hoon?', at: 1.4, tail: 'br' }, { text: 'Ya wo jo sab dekhte hain?', at: 3.6, tail: 'br', until: 6.4 }],
  },
  fields: [
    { key: 'backgroundImage', label: 'Scene picture', type: 'image' }, { key: 'cutout', label: 'Cutout PNG (transparent background)', type: 'image' },
    { key: 'cutX', label: 'Cutout centre X (% of width)', type: 'number', min: 10, max: 90 }, { key: 'cutH', label: 'Cutout height (% of frame)', type: 'number', min: 40, max: 120 },
    { key: 'from', label: 'Enters from', type: 'select', options: ['bottom', 'left', 'right'] },
    { key: 'card', label: 'Leaning picture card (optional)', type: 'image' },
    { key: 'bubbles', label: 'Speech bubbles', type: 'list', max: 5, item: [
      { key: 'text', label: 'Text (*word* = red)', type: 'text' }, { key: 'at', label: 'At (s)', type: 'number', step: 0.1 }, { key: 'until', label: 'Until (s)', type: 'number', step: 0.1 },
      { key: 'tail', label: 'Tail', type: 'select', options: ['bl', 'br', 'tl', 'tr'] }, { key: 'shout', label: 'Shout (spiky)', type: 'bool' }] },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 3, max: 20, step: 0.5 },
  ],
  async build({ cfg, root, dur }) {
    const { h, A } = HR, E = HR.ease, H = 1080, W = 1920, sz = await HR.imageSize(cfg.cutout);
    HR.manga.backdrop(root, { ...cfg, blurBackdrop: cfg.blurBackdrop ?? false });
    if (cfg.card) {
      const c = h('div', 'mg-card'); Object.assign(c.style, { left: '150px', top: '170px', width: '560px', height: '700px' }); const ci = h('div'); HR.bgImage(ci, cfg.card); c.append(ci); root.append(c);
      A(c, [{ opacity: 0, transform: 'translateY(120px) rotate(-10deg)' }, { opacity: 1, transform: 'rotate(-4deg)' }], { at: cfg.cardAt ?? 1.2, dur: 0.9 }); HR.cue('page', cfg.cardAt ?? 1.2, 0.6);
    }
    const ch = Math.round(H * (+cfg.cutH || 88) / 100), cut = h('div', 'mg-cut'); cut.style.height = ch + 'px'; const ci = HR.img(cfg.cutout, ''); cut.append(ci); root.append(cut);
    const cw = Math.round(ch * sz.w / sz.h); cut.style.left = Math.round(W * (+cfg.cutX || 68) / 100 - cw / 2) + 'px'; cut.style.width = cw + 'px';
    const fromT = { bottom: 'translateY(55%)', left: 'translateX(-90%)', right: 'translateX(90%)' }[cfg.from] || 'translateY(55%)';
    A(cut, [{ opacity: 0, transform: fromT }, { opacity: 1, transform: 'none' }], { at: 0.2, dur: 1.0, ease: E.out, fill: 'both' });
    A(cut, [{ transform: 'none' }, { transform: 'scale(1.035) translateY(-6px)' }, { transform: 'none' }], { at: 1.3, dur: Math.max(2, dur - 1.3), ease: E.io, fill: 'forwards' });
    HR.cue('swipe', 0.2, 0.7);
    (cfg.bubbles || []).forEach((b, i) => {
      if (!b || !b.text) return; const w = Math.min(640, 300 + HR.text(b.text).length * 9), ht = Math.round(w * 0.52), right = (b.tail || 'br')[1] === 'r';
      const cxm = W * ((+cfg.cutX || 68) / 100), x = b.x ?? Math.round(right ? Math.max(80, cxm - cw / 2 - w + 60 - (i % 2) * 40) : Math.min(W - w - 80, cxm + cw / 2 - 60)), y = b.y ?? Math.round(110 + i * (ht + 40));
      HR.manga.bubble(root, b.text, { x, y, w, h: ht, at: +b.at || 0, until: b.until ? +b.until : 0, tail: b.tail || 'br', shout: !!b.shout });
    });
  },
});
