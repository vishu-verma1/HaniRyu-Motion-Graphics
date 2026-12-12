HR.template({
  id: 'event-breakdown', name: 'Important Event Breakdown', category: 'Storytelling', portrait: 'native', duration: 12,
  description: 'Break down one scene: the footage frame, the event title, supporting points and one highlighted key detail. Points can be timed to narration.',
  defaults: {
    duration: 12,
    kicker: 'Event Breakdown',
    title: 'The event title',
    sceneImage: 'assets/placeholders/scene.svg',
    sceneTag: 'Scene',
    sceneRef: 'Episode — · 00:00',
    focusPoint: '62% 42%',
    explanation: 'Space for the narration-driven explanation of what happens in this scene and why it matters.',
    points: [
      { text: 'First supporting point about what happens.' },
      { text: 'Second point — a consequence or reaction.' },
      { text: 'The detail that is easy to miss.', key: true },
      { text: 'How this connects to what comes next.' },
    ],
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Event title', type: 'text' },
    { key: 'sceneImage', label: 'Scene image / frame (16:9)', type: 'image' },
    { key: 'sceneTag', label: 'Scene tag', type: 'text' },
    { key: 'sceneRef', label: 'Scene reference', type: 'text' },
    { key: 'focusPoint', label: 'Push-in focus (CSS position)', type: 'text' },
    { key: 'explanation', label: 'Explanation under scene', type: 'textarea' },
    { key: 'points', label: 'Supporting points (max 5)', type: 'list', max: 5, item: [{ key: 'text', label: 'Text', type: 'textarea' }, { key: 'key', label: 'Key detail', type: 'bool' }, { key: 'at', label: 'Appear at (s)', type: 'number', step: 0.5 }] },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const pts = (cfg.points || []).slice(0, 5);
    // scene
    const tag = h('div', 'eb-tag', HR.C.tag(cfg.sceneTag, 'red', HR.C.icon('eye', 'currentColor')), h('span', { class: 'micro', text: cfg.sceneRef }));
    root.append(tag); HR.fadeSide(tag, 0.3, 0.8, -20);
    const frame = h('div', 'frame eb-frame');
    const zoom = h('div', { class: 'fill', style: { transformOrigin: cfg.focusPoint || '50% 50%' } }); zoom.append(HR.img(cfg.sceneImage, 'cover-img')); frame.append(zoom);
    root.append(frame); HR.mask(frame, 0.5, 1.3, 'right'); A(zoom, [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { at: 0.5, dur: 2.4, ease: ease.out });
    const bf = h('div', 'eb-frame'); HR.C.brackets(bf); root.append(bf); HR.fadeIn(bf, 1.5, 0.8);
    const ex = h('div', { class: 'body eb-ex', text: cfg.explanation }); root.append(ex); HR.fadeUp(ex, 2.4, 1, 16);
    // right column
    const k = h('div', { class: 'eyebrow eb-k', text: cfg.kicker });
    const t = h('div', 'display m eb-t' + (HR.text(cfg.title).length > 26 ? ' sm' : ''));
    root.append(k, t); HR.fadeSide(k, 0.4, 0.8, -20); const te = HR.words(t, cfg.title, { at: 0.7, stagger: 0.1 });
    const hr = h('div', 'rule eb-rule'); root.append(hr); HR.grow(hr, te - 0.3, 0.8);
    const times = HR.sched(pts, 2.8, Math.max(4, dur - 2.5), 1.6);
    const list = h('div', 'eb-list'); root.append(list);
    pts.forEach((p, i) => {
      const key = !!p.key;
      const row = h('div', 'eb-row' + (key ? ' key' : ''),
        h('div', { class: 'display eb-n', text: String(i + 1).padStart(2, '0') }),
        h('div', null, key ? h('div', { class: 'micro eb-keylab', text: 'Key detail' }) : null, h('div', { class: 'eb-txt', text: p.text })));
      list.append(row); HR.fadeUp(row, times[i], 0.9, 20);
      if (key) HR.cue('impact', times[i] + 0.3, 0.5);
            if (key) A(zoom, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }], { at: times[i] + 0.3, dur: 1.6, ease: ease.io, fill: 'forwards' });
    });
    HR.C.chrome(root, cfg, 'Breakdown');
  },
});
