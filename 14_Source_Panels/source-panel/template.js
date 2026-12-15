HR.template({
  id: 'source-panel', name: 'Source Panel Focus', category: 'Evidence', portrait: 'native', duration: 12,
  description: 'Your manga panel / anime frame as evidence: crop it, push in on the exact detail, spotlight it, and explain it in numbered callouts — with the chapter reference always on screen.',
  defaults: {
    duration: 12,
    kicker: 'Source Panel',
    title: 'What this panel really shows',
    image: 'assets/placeholders/scene.svg',
    series: 'Series name',
    chapter: 'Chapter 000',
    page: 'p. 00',
    crop: { x: '', y: '', w: '', h: '' },
    pullBack: true,
    blurFill: true,
    blurBackdrop: true,
    marks: [
      { at: null, x: 14, y: 52, w: 26, h: 34, zoom: true, label: 'First detail', text: 'What the viewer should notice here, in one or two lines.' },
      { at: null, x: 56, y: 14, w: 20, h: 26, zoom: true, label: 'Second detail', text: 'Why it matters — or what it connects to.' },
      { at: null, x: 40, y: 60, w: 42, h: 28, zoom: false, label: 'The wider context', text: 'Highlight without moving the camera.' },
    ],
    status: 'canon',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'image', label: 'Source panel / frame (your own image)', type: 'image' },
    { key: 'series', label: 'Series (source reference)', type: 'text' },
    { key: 'chapter', label: 'Chapter / episode (source reference)', type: 'text' },
    { key: 'page', label: 'Page / timestamp (source reference)', type: 'text' },
    { key: 'crop', label: 'Opening crop (% of the image, blank = whole panel)', type: 'object', item: [
      { key: 'x', label: 'X %', type: 'number' }, { key: 'y', label: 'Y %', type: 'number' }, { key: 'w', label: 'Width %', type: 'number' }, { key: 'h', label: 'Height %', type: 'number' }] },
    { key: 'blurFill', label: 'Fill the empty part of the frame with a blurred copy of the panel', type: 'bool' },
    { key: 'blurBackdrop', label: 'Use a blurred copy of the panel as the whole background', type: 'bool' },
    { key: 'pullBack', label: 'Pull back to the opening view at the end', type: 'bool' },
    { key: 'marks', label: 'Highlights & callouts (max 5, % of the image)', type: 'list', max: 5, item: [
      { key: 'at', label: 'At (s, blank = auto)', type: 'number', step: 0.5 }, { key: 'label', label: 'Callout title', type: 'text' }, { key: 'text', label: 'Callout text', type: 'textarea' },
      { key: 'x', label: 'X %', type: 'number' }, { key: 'y', label: 'Y %', type: 'number' }, { key: 'w', label: 'Width %', type: 'number' }, { key: 'h', label: 'Height %', type: 'number' },
      { key: 'zoom', label: 'Push the camera in', type: 'bool' }] },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  async build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease, num = (v) => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
    const marks = (cfg.marks || []).slice(0, 5).filter((m) => num(m.w) && num(m.h));
    const size = await HR.imageSize(cfg.image || 'assets/placeholders/scene.svg');

    HR.C.header(root, cfg, { rule: false, size: HR.portrait ? 0 : 52 });
    const frame = h('div', 'frame sp-frame'); root.append(frame); HR.C.brackets(frame, 'gold'); HR.mask(frame, 0.3, 1.1, 'right');
    const img0 = cfg.image || 'assets/placeholders/scene.svg';
    if (cfg.blurFill !== false) HR.blurFill(frame, img0, { blur: 28, dim: 0.5 });
    if (cfg.blurBackdrop !== false && HR.hosts && HR.hosts.bg) HR.blurFill(HR.hosts.bg, img0, { blur: 48, dim: 0.72 });
    const cam = h('div', 'sp-cam'), layer = h('div', 'sp-layer'); cam.append(layer); frame.append(cam);
    const FW = frame.offsetWidth, FH = frame.offsetHeight, s0 = Math.min(FW / size.w, FH / size.h), LW = size.w * s0, LH = size.h * s0, OX = (FW - LW) / 2, OY = (FH - LH) / 2;
    layer.style.cssText = `left:${OX}px;top:${OY}px;width:${LW}px;height:${LH}px`;
    layer.append(HR.img(cfg.image || 'assets/placeholders/scene.svg', 'cover-img'));

    /* camera: a view is {k,x,y} = scale + translate of the frame; fit(box) frames a % box with breathing room */
    const px = (m) => ({ x: OX + (m.x / 100) * LW, y: OY + (m.y / 100) * LH, w: (m.w / 100) * LW, h: (m.h / 100) * LH });
    const fit = (m, pad = 1.9, maxK = 3.2) => { const b = px(m), k = Math.max(1, Math.min(maxK, FW / (b.w * pad), FH / (b.h * pad))); return { k, x: FW / 2 - k * (b.x + b.w / 2), y: FH / 2 - k * (b.y + b.h / 2) }; };
    const tf = (v) => `translate(${v.x}px,${v.y}px) scale(${v.k})`;
    const crop = ['x', 'y', 'w', 'h'].every((k) => num(cfg.crop && cfg.crop[k]) != null) ? fit(cfg.crop, 1.0, 6) : { k: 1, x: 0, y: 0 };
    cam.style.transform = tf(crop);

    /* timing: explicit `at` wins (sync to narration); otherwise spread across the clip */
    const times = HR.sched(marks, 2.0, dur - 2.6, 3.2);
    let view = crop, lastZoomEnd = 0;
    marks.forEach((m, i) => {
      const t = times[i], next = i < marks.length - 1 ? times[i + 1] : null;
      if (m.zoom) { // camera push; fill:'forwards' so later moves take over from where this one ended
        const to = fit(m); A(cam, [{ transform: tf(view) }, { transform: tf(to) }], { at: Math.max(0, t - 0.15), dur: 1.2, ease: ease.io, fill: 'forwards' });
        HR.cue('whoosh', Math.max(0, t - 0.15), 0.3); view = to; lastZoomEnd = t + 1.05;
      }
      const kz = view.k, b = px(m);
      const box = h('div', { class: 'sp-hl', style: { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px', borderWidth: 3 / kz + 'px' } });
      const spot = h('i', 'sp-spot'), chip = h('b', { class: 'sp-chip', text: String(i + 1), style: { transform: `scale(${1 / kz})` } }); box.append(spot, chip); layer.append(box);
      A(box, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { at: t, dur: 0.6, ease: ease.out });
      HR.cue('tick', t, 0.5);
      if (next != null) { A(spot, [{ opacity: 1 }, { opacity: 0 }], { at: next - 0.1, dur: 0.5, ease: ease.soft, fill: 'forwards' }); A(box, [{ opacity: 1 }, { opacity: 0.4 }], { at: next - 0.1, dur: 0.5, ease: ease.soft, fill: 'forwards' }); }
    });
    if (cfg.pullBack !== false && marks.length && marks.some((m) => m.zoom)) {
      const t = Math.min(times[times.length - 1] + 2.4, dur - 1.9);
      if (t > lastZoomEnd) { A(cam, [{ transform: tf(view) }, { transform: tf(crop) }], { at: t, dur: 1.3, ease: ease.io, fill: 'forwards' }); HR.cue('whoosh', t, 0.25); }
    }

    /* numbered callouts */
    const col = h('div', 'sp-notes'); root.append(col);
    marks.forEach((m, i) => {
      if (!HR.text(m.label) && !HR.text(m.text)) return;
      const n = h('div', 'sp-note', h('b', { class: 'sp-n', text: String(i + 1) }), h('div', 'sp-nt', h('div', { class: 'display xs sp-nl', text: m.label }), h('div', { class: 'body s sp-nb', text: m.text })));
      col.append(n); HR.fadeSide(n, times[i], 0.8, 30);
      if (i < marks.length - 1) A(n, [{ opacity: 1 }, { opacity: 0.5 }], { at: times[i + 1] - 0.1, dur: 0.5, ease: ease.soft, fill: 'forwards' });
    });

    /* chapter reference — always on screen once the frame is up */
    const bits = [cfg.series, cfg.chapter, cfg.page].map(HR.text).filter(Boolean);
    if (bits.length) { const src = h('div', 'sp-src', HR.C.icon('diamond', 'currentColor'), h('span', { class: 'micro', text: 'Source' }), h('span', { class: 'sp-ref', text: bits.join('  ·  ') })); root.append(src); HR.fadeUp(src, 1.2, 0.7, 10); }
    HR.C.chrome(root, cfg, 'Source panel');
  },
});
