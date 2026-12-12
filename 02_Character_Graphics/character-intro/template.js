HR.template({
  id: 'character-intro', name: 'Character Introduction', category: 'Storytelling', portrait: 'native', duration: 8,
  description: 'First appearance of a character: portrait mask-reveal, name, role, short description and key facts.',
  defaults: {
    duration: 8,
    kicker: 'Character File 01',
    name: 'Character Name',
    altName: '',
    role: 'Role / Identity',
    description: 'A short description of who this character is and why they matter to the story. Two or three lines is plenty.',
    facts: [{ label: 'Affiliation', value: '—' }, { label: 'First seen', value: 'Episode —' }, { label: 'Status', value: '—' }],
    image: 'assets/placeholders/portrait.svg',
    imagePosition: '50% 20%',
    side: 'right',
    ghost: '',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'name', label: 'Character name', type: 'text' },
    { key: 'altName', label: 'Alt name (JP / Hindi)', type: 'text' },
    { key: 'role', label: 'Role / identity', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'facts', label: 'Facts (max 4)', type: 'list', max: 4, item: [{ key: 'label', label: 'Label', type: 'text' }, { key: 'value', label: 'Value', type: 'text' }] },
    { key: 'image', label: 'Character image', type: 'image' },
    { key: 'imagePosition', label: 'Image focus (CSS position)', type: 'text' },
    { key: 'side', label: 'Portrait side', type: 'select', options: ['right', 'left'] },
    { key: 'ghost', label: 'Ghost word behind (optional)', type: 'text' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 4, max: 30, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const side = cfg.side === 'left' ? ' left' : '';

    // ghost lettering — editorial depth, never competes with the name
    const ghost = h('div', { 'data-deco': '', class: 'display ci-ghost' + side, text: (cfg.ghost || cfg.name.split(' ')[0] || '').toUpperCase() });
    root.append(ghost); HR.fadeIn(ghost, 0.2, 2); HR.drift(ghost, { x: 0 }, { x: HR.portrait ? 0 : side ? -50 : 50 });

    // portrait
    const frame = h('div', 'frame ci-frame' + side);
    const pan = h('div', 'fill'), zoom = h('div', 'fill');
    const img = HR.img(cfg.image, 'cover-img', { style: `object-position:${cfg.imagePosition}` });
    zoom.append(img); pan.append(zoom); frame.append(pan, h('div', 'fill scrim-b ci-scrim'));
    root.append(frame);
    HR.mask(frame, 0.25, 1.5, 'up');
    A(zoom, [{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { at: 0.25, dur: 2.4, ease: ease.out });
    HR.drift(pan, { s: 1.0, y: 0 }, { s: 1.045, y: -10 });
    const bf = h('div', 'ci-frame' + side); HR.C.brackets(bf, 'red'); root.append(bf);
    HR.fadeIn(bf, 1.5, 0.8);

    // text column
    const col = h('div', 'ci-col' + side); root.append(col);
    const k = h('div', 'eyebrow ci-k', h('i'), cfg.kicker); col.append(k); HR.fadeSide(k, 0.7, 0.9, -24);

    const len = HR.text(cfg.name).length, hi = HR.portrait ? 124 : 172, lo = HR.portrait ? 76 : 88, step = HR.portrait ? 6 : 8;
    const nm = h('div', 'display ci-name'); nm.style.fontSize = Math.max(lo, Math.min(hi, hi - Math.max(0, len - 8) * step)) + 'px'; col.append(nm);
    HR.words(nm, cfg.name, { at: 1.0, stagger: 0.13, dur: 1.0 });

    if (cfg.altName) { const al = h('div', { class: 'display s ital ci-alt', text: cfg.altName }); col.append(al); HR.fadeUp(al, 1.5, 0.9, 16); }
    const rule = h('div', 'rule ci-rule'); col.append(rule); HR.grow(rule, 1.5, 0.9);
    const role = h('div', { class: 'role', text: cfg.role }); col.append(role); HR.fadeUp(role, 1.8, 0.9, 18);
    const ds = h('div', { class: 'body ci-desc', text: cfg.description }); col.append(ds); HR.fadeUp(ds, 2.15, 1.0, 22);

    const facts = (cfg.facts || []).filter((f) => f && (f.label || f.value)).slice(0, 4);
    if (facts.length) {
      const row = h('div', 'ci-facts');
      facts.forEach((f, i) => {
        const c = h('div', 'ci-fact', h('div', { class: 'micro', text: f.label }), h('div', { class: 'ci-fact-v', text: f.value }));
        row.append(c); HR.fadeUp(c, 2.7 + i * 0.18, 0.8, 14);
      });
      col.append(row); HR.fadeIn(row, 2.6, 0.8);
    }
    HR.C.chrome(root, cfg, '');
  },
});
