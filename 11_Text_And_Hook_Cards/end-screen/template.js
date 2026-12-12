HR.template({
  id: 'end-screen', name: 'Subscribe / Related Video End Screen', category: 'Documentary', portrait: 'native', duration: 20,
  description: 'HaniRyu branding, a subscribe reminder that clicks itself, and a framed slot for one related video. Keep ≥ 5 s for YouTube end-screen elements (20 s default).',
  defaults: {
    duration: 20,
    headline: 'Dekhne ke liye shukriya',
    subline: 'Anime, explained and analysed — Hindi / Hinglish.',
    handle: '@haniryuyt',
    subscribeText: 'Subscribe',
    subscribedText: 'Subscribed',
    clickAt: 6,
    relatedLabel: 'Next video',
    relatedTitle: 'Title of the related video goes here',
    slotImage: 'assets/placeholders/thumb.svg',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'headline', label: 'Headline', type: 'text' },
    { key: 'subline', label: 'Subline', type: 'text' },
    { key: 'handle', label: 'Channel handle', type: 'text' },
    { key: 'subscribeText', label: 'Subscribe button text', type: 'text' },
    { key: 'subscribedText', label: 'After-click text', type: 'text' },
    { key: 'clickAt', label: 'Auto-click at (s)', type: 'number', step: 0.5 },
    { key: 'relatedLabel', label: 'Related label', type: 'text' },
    { key: 'relatedTitle', label: 'Related video title', type: 'text' },
    { key: 'slotImage', label: 'Slot thumbnail (blank = empty slot for YouTube element)', type: 'image' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 5, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const lg = HR.C.logo({ size: 54 }); lg.classList.add('es-logo'); root.append(lg); HR.fadeSide(lg, 0.3, 1, -24);
    const L = h('div', 'es-L'); root.append(L);
    const hlen = HR.text(cfg.headline).length, hl = h('div', 'display es-hl' + (hlen > 60 ? ' s56' : hlen > 28 ? ' s76' : '')); L.append(hl);
    const he = HR.words(hl, cfg.headline, { at: 0.8, stagger: 0.11, dur: 1.0 });
    const sl = h('div', { class: 'body l es-sl', text: cfg.subline }); L.append(sl); HR.fadeUp(sl, he - 0.2, 0.9, 16);
    const CL = Math.max(3, cfg.clickAt || 6);
    HR.cue('tick', CL, 0.9); HR.cue('chime', CL + 0.1, 0.6);
    const pillBox = h('div', 'es-pillbox'); L.append(pillBox);
    const mkPill = (cls, txt, icon) => h('div', 'tag es-pill ' + cls, icon, txt);
    const bell = h('span', 'es-bell', HR.C.icon('bell', 'currentColor')); bell.firstChild.setAttribute('width', 30); bell.firstChild.setAttribute('height', 30);
    const a = mkPill('solid-red', cfg.subscribeText, bell);
    const tick = HR.C.icon('check', 'currentColor'); tick.setAttribute('width', 30); tick.setAttribute('height', 30);
    const b = mkPill('done', cfg.subscribedText, tick);
    pillBox.append(a, b); HR.fadeUp(a, he + 0.3, 0.9, 20); A(b, [{ opacity: 0 }, { opacity: 1 }], { at: CL, dur: 0.35, ease: ease.soft });
    A(a, [{ opacity: 1 }, { opacity: 1, offset: 0 }, { opacity: 0, offset: 1 }], { at: CL, dur: 0.35, ease: ease.soft, fill: 'forwards' });
    A(bell, [{ transform: 'rotate(0)' }, { transform: 'rotate(18deg)', offset: .2 }, { transform: 'rotate(-16deg)', offset: .4 }, { transform: 'rotate(12deg)', offset: .6 }, { transform: 'rotate(-8deg)', offset: .8 }, { transform: 'rotate(0)' }], { at: CL - 1.4, dur: 0.9, ease: ease.lin, fill: 'none' });
    A(a, [{ transform: 'scale(1)' }, { transform: 'scale(.95)', offset: .5 }, { transform: 'scale(1)' }], { at: CL - 0.15, dur: 0.4, ease: ease.out, fill: 'none' });
    const rp = h('div', 'es-rp'); pillBox.append(rp);
    A(rp, [{ opacity: 0.8, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25,1.6)' }], { at: CL, dur: 0.9, ease: ease.out, fill: 'forwards' });
    const hd = h('div', { class: 'micro es-handle', text: cfg.handle }); L.append(hd); HR.fadeIn(hd, he + 0.8, 0.9);
    // related video slot
    const tag = h('div', 'es-rtag', HR.C.tag(cfg.relatedLabel, 'red', HR.C.icon('play', 'currentColor'))); root.append(tag); HR.fadeSide(tag, 1.2, 0.8, -16);
    const slot = h('div', 'frame es-slot' + (cfg.slotImage ? '' : ' empty')); root.append(slot);
    if (cfg.slotImage) { const im = HR.img(cfg.slotImage, 'cover-img'); slot.append(im); A(im, [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { at: 1.2, dur: 2.4, ease: ease.out }); }
    HR.mask(slot, 1.2, 1.2, 'right');
    const bf = h('div', 'es-slot'); HR.C.brackets(bf); root.append(bf); HR.fadeIn(bf, 2.1, 0.8);
    const rt = h('div', { class: 'display es-rt', text: cfg.relatedTitle }); root.append(rt); HR.fadeUp(rt, 2.4, 0.9, 16);
  },
});
