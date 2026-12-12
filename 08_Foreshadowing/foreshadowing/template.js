HR.template({
  id: 'foreshadowing', name: 'Foreshadowing Breakdown', category: 'Analysis', duration: 11,
  description: 'Show the original scene, spotlight a small detail, zoom into it, then explain what it foreshadows. Includes an optional later-payoff strip.',
  defaults: {
    duration: 11,
    kicker: 'Foreshadowing',
    title: 'The detail you missed',
    sceneImage: 'assets/placeholders/scene.svg',
    sceneTag: 'Original scene',
    sceneRef: 'Episode 1 · 03:42',
    region: { x: 62, y: 14, w: 14, h: 22 },
    evidenceLabel: 'Evidence 01',
    explanation: 'Explain what the viewer sees here, and why it only makes sense once you know what happens later.',
    payoffLabel: 'Later payoff · Episode 12',
    payoff: 'The scene or line that pays this detail off.',
    highlightAt: null,
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'sceneImage', label: 'Scene image / frame (16:9)', type: 'image' },
    { key: 'sceneTag', label: 'Scene tag', type: 'text' },
    { key: 'sceneRef', label: 'Scene reference', type: 'text' },
    { key: 'region', label: 'Highlight region — % of frame', type: 'object', item: [{ key: 'x', label: 'X %', type: 'number' }, { key: 'y', label: 'Y %', type: 'number' }, { key: 'w', label: 'Width %', type: 'number' }, { key: 'h', label: 'Height %', type: 'number' }] },
    { key: 'evidenceLabel', label: 'Evidence label', type: 'text' },
    { key: 'explanation', label: 'Explanation', type: 'textarea' },
    { key: 'payoffLabel', label: 'Payoff label (blank = hide)', type: 'text' },
    { key: 'payoff', label: 'Payoff text', type: 'textarea' },
    { key: 'highlightAt', label: 'Spotlight at (s, blank = auto)', type: 'number', step: 0.5 },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A, svg } = HR, ease = HR.ease;
    const FX = 80, FY = 200, FW = 1100, FH = 619, r = cfg.region || { x: 60, y: 20, w: 15, h: 20 };
    const T = typeof cfg.highlightAt === 'number' ? cfg.highlightAt : 3.2;
    HR.cue('whoosh', T, 0.6); HR.cue('chime', T + 0.9, 0.7);
    HR.C.header(root, cfg, { rule: false, size: HR.text(cfg.title).length > 36 ? 42 : 52 });

    // scene
    const frame = h('div', 'frame fs-frame');
    const push = h('div', 'fill'); push.append(HR.img(cfg.sceneImage, 'cover-img')); frame.append(push);
    const rx = (r.x / 100) * FW, ry = (r.y / 100) * FH, rw = (r.w / 100) * FW, rh = (r.h / 100) * FH;
    const rect = { left: rx + 'px', top: ry + 'px', width: rw + 'px', height: rh + 'px' };
    const dim = h('div', { class: 'fs-dim', style: rect }); frame.append(dim); HR.fadeIn(dim, T, 0.9);
    const ring = h('div', { class: 'fs-ring', style: rect }); frame.append(ring);
    A(ring, [{ opacity: 0, transform: 'scale(1.7)' }, { opacity: 1, transform: 'none' }], { at: T, dur: 0.9, ease: ease.out });
    const sTag = h('div', 'fs-stag', HR.C.tag(cfg.sceneTag, '', HR.C.icon('eye', 'currentColor')), h('span', { class: 'micro', text: cfg.sceneRef })); frame.append(sTag);
    root.append(frame); HR.mask(frame, 0.5, 1.3, 'right'); HR.drift(push, { s: 1 }, { s: 1.06, x: -8 });
    const bf = h('div', 'fs-frame'); HR.C.brackets(bf); root.append(bf); HR.fadeIn(bf, 1.5, 0.8);

    // zoom panel
    const ZX = 1260, ZMAXW = 580, ZMAXH = 520, asp = rw / rh; const zw = Math.min(ZMAXW, ZMAXH * asp), zh = zw / asp, ZY = FY;
    const zpanel = h('div', { class: 'fs-zpanel', style: { width: zw + 'px', height: zh + 'px' } });
    const zin = h('div', 'fill'); const zimg = h('div', 'fs-zimg'); zin.append(zimg); zpanel.append(zin); root.append(zpanel);
    const u = HR.resolve(cfg.sceneImage);
    HR.preload(u).then((im) => { const iw = im.naturalWidth || 1600, ih = im.naturalHeight || 900, sc = Math.max(FW / iw, FH / ih), dw = iw * sc, dh = ih * sc, ox = (FW - dw) / 2, oy = (FH - dh) / 2, z = zw / rw;
      Object.assign(zimg.style, { width: dw * z + 'px', height: dh * z + 'px', backgroundImage: `url("${u}")`, backgroundSize: '100% 100%', transform: `translate(${-(rx - ox) * z}px,${-(ry - oy) * z}px)` }); });
    HR.mask(zpanel, T + 0.9, 1.0, 'right'); A(zin, [{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { at: T + 0.9, dur: 2.4, ease: ease.out });
    const eTag = h('div', 'fs-etag', HR.C.tag(cfg.evidenceLabel, 'solid-gold', HR.C.icon('diamond', 'currentColor'))); root.append(eTag); HR.fadeSide(eTag, T + 0.8, 0.8, -16);
    // connector lines from the region to the zoom panel
    const S = svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.append(S);
    [[FX + rx + rw, FY + ry, ZX, ZY], [FX + rx + rw, FY + ry + rh, ZX, ZY + zh]].forEach(([x1, y1, x2, y2]) => { const l = svg('path', { class: 'fs-conn', d: `M${x1},${y1} L${x2},${y2}`, pathLength: 1 }); S.append(l); HR.draw(l, T + 0.5, 0.9); });
    const ex = h('div', { class: 'body fs-ex', style: { top: ZY + zh + 36 + 'px' }, text: cfg.explanation }); root.append(ex); HR.fadeUp(ex, T + 2.2, 1, 18);
    if (cfg.payoffLabel) {
      const line = h('div', 'rule gold fs-pline'); root.append(line); HR.grow(line, T + 4.2, 0.8);
      const pl = h('div', { class: 'micro fs-plab', text: cfg.payoffLabel }); root.append(pl); HR.fadeUp(pl, T + 4.4, 0.8, 12);
      const pt = h('div', { class: 'fs-ptxt', text: cfg.payoff }); root.append(pt); HR.fadeUp(pt, T + 4.6, 0.9, 16);
    }
    HR.C.chrome(root, cfg, 'Foreshadowing');
  },
});
