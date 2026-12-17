HR.template({
  id: 'relationship-map', name: 'Character Relationship Map', category: 'Storytelling', duration: 12,
  description: 'Character nodes joined by animated, labelled connections. Spotlight one character or one relationship while narrating.',
  defaults: {
    duration: 12,
    kicker: 'Relationship Map',
    title: 'Who is connected to whom',
    nodes: [
      { id: 'a', name: 'Character A', role: 'Protagonist', image: 'assets/placeholders/portrait.svg', x: 960, y: 560, hub: true },
      { id: 'b', name: 'Character B', role: 'Rival', image: 'assets/placeholders/portrait-b.svg', x: 460, y: 360 },
      { id: 'c', name: 'Character C', role: 'Mentor', image: 'assets/placeholders/portrait-c.svg', x: 1460, y: 360 },
      { id: 'd', name: 'Character D', role: 'Unknown', image: 'assets/placeholders/portrait-b.svg', x: 460, y: 800 },
      { id: 'e', name: 'Character E', role: 'Sibling', image: 'assets/placeholders/portrait.svg', x: 1460, y: 800 },
    ],
    edges: [
      { from: 'a', to: 'b', label: 'Rivals', type: 'rival' },
      { from: 'a', to: 'c', label: 'Trained by', type: 'ally', arrow: true },
      { from: 'a', to: 'e', label: 'Family', type: 'family' },
      { from: 'a', to: 'd', label: 'Not yet revealed', type: 'unknown' },
      { from: 'b', to: 'd', label: 'Allies', type: 'ally' },
    ],
    focusNode: '', focusEdge: 0, focusAt: null,
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'nodes', label: 'Characters (max 8) — x/y in 1920×1080 px', type: 'list', max: 8, item: [
      { key: 'id', label: 'ID (unique)', type: 'text' }, { key: 'name', label: 'Name', type: 'text' }, { key: 'role', label: 'Role', type: 'text' }, { key: 'image', label: 'Image', type: 'image' },
      { key: 'x', label: 'X', type: 'number' }, { key: 'y', label: 'Y', type: 'number' }, { key: 'hub', label: 'Larger (hub)', type: 'bool' }] },
    { key: 'edges', label: 'Connections (max 12)', type: 'list', max: 12, item: [
      { key: 'from', label: 'From ID', type: 'text' }, { key: 'to', label: 'To ID', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }, { key: 'type', label: 'Type', type: 'select', options: ['ally', 'rival', 'family', 'unknown'] }, { key: 'arrow', label: 'Arrow (from → to)', type: 'bool' }] },
    { key: 'focusNode', label: 'Spotlight character ID', type: 'text' },
    { key: 'focusEdge', label: 'Spotlight connection # (1 = first, 0 = none)', type: 'number', min: 0, max: 12 },
    { key: 'focusAt', label: 'Spotlight at (s, blank = auto)', type: 'number', step: 0.5 },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A, svg } = HR, ease = HR.ease;
    const nodes = (cfg.nodes || []).slice(0, 8), edges = (cfg.edges || []).slice(0, 12);
    HR.C.header(root, cfg, { size: 50 });

    const hasFocus = !!(cfg.focusNode || cfg.focusEdge);
    const fAt = typeof cfg.focusAt === 'number' ? cfg.focusAt : Math.max(5, dur - 4.5);
    const TYPES = ['ally', 'rival', 'family', 'unknown'];
    const R = (n) => (n.hub ? 100 : 78);
    // auto layout when x/y are missing
    nodes.forEach((n, i) => { if (typeof n.x !== 'number' || typeof n.y !== 'number') { const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2; n.x = 960 + Math.cos(a) * 520; n.y = 570 + Math.sin(a) * 300; } });
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

    const S = svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.append(S);
    S.append(svg('defs', {}, ...TYPES.map((ty) => svg('marker', { id: 'ar-' + ty, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto' }, svg('path', { class: 'rm-m ' + ty, d: 'M0,0 L10,5 L0,10 Z' })))));
    const nodeAt = {}; const nodeEls = {};
    const order = [...nodes].sort((a, b) => (b.hub ? 1 : 0) - (a.hub ? 1 : 0)); const nTimes = order.map((_, i) => 1.2 + i * 0.35);
    order.forEach((n, i) => { nodeAt[n.id] = nTimes[i]; });
    const eStart = 1.6 + order.length * 0.3, eTimes = HR.sched(edges, eStart, Math.max(eStart + 1, fAt - 1), 0.9);
    const edgeEls = [];
    edges.forEach((e, i) => {
      const a = byId[e.from], b = byId[e.to]; if (!a || !b) return;
      // each node's footprint = avatar + its name label, modelled as an ellipse centred slightly below the avatar centre
      const foot = (n) => { const r = R(n); return { cx: n.x, cy: n.y + 42, rx: r + 10, ry: r + 46 }; };
      const fa = foot(a), fb = foot(b), dx = fb.cx - fa.cx, dy = fb.cy - fa.cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const reach = (f, sx, sy, pad) => 1 / Math.sqrt((sx / (f.rx + pad)) ** 2 + (sy / (f.ry + pad)) ** 2);
      const ta = reach(fa, ux, uy, 0), tb = reach(fb, ux, uy, e.arrow ? 8 : 0);
      const x1 = fa.cx + ux * ta, y1 = fa.cy + uy * ta, x2 = fb.cx - ux * tb, y2 = fb.cy - uy * tb, ty = TYPES.includes(e.type) ? e.type : 'ally';
      const p = svg('path', { class: 'rm-e ' + ty, d: `M${x1},${y1} L${x2},${y2}`, pathLength: 1, 'marker-end': e.arrow ? `url(#ar-${ty})` : null });
      S.append(p);
      const T = Math.max(eTimes[i], nodeAt[e.from] + 0.5, nodeAt[e.to] + 0.5);
      if (ty === 'unknown') HR.fadeIn(p, T, 0.9); else HR.draw(p, T, 0.9);
      if (ty === 'unknown') HR.cue('tick', T, 0.4); else { HR.cue('swipe', T, 0.4); if (e.arrow) HR.cue('pop', T + 0.85, 0.45); } // line draws → swipe, arrowhead lands → pop
      const pill = h('div', { class: 'rm-pill', style: { left: (x1 + x2) / 2 + 'px', top: (y1 + y2) / 2 + 'px' } }, h('div', { class: 'micro rm-pillin ' + ty, text: (ty === 'unknown' ? '? ' : '') + (e.label || '') }));
      if (e.label) { root.append(pill); HR.fadeIn(pill, T + 0.5, 0.6); }
      edgeEls.push({ e, p, pill, i, T });
    });
    nodes.forEach((n) => {
      const r = R(n), T = nodeAt[n.id];
      const box = h('div', { class: 'rm-node' + (n.hub ? ' hub' : ''), style: { left: n.x - 150 + 'px', top: n.y - r + 'px' } },
        HR.C.avatar(n.image, r * 2),
        h('div', { class: 'display xs rm-name', text: n.name }),
        n.role ? h('div', { class: 'micro rm-role', text: n.role }) : null);
      root.append(box); HR.pop(box, T, 0.8); nodeEls[n.id] = box;
    });
    // spotlight
    if (hasFocus) {
      HR.cue('chime', fAt + 0.2, 0.7);
      const fe = cfg.focusEdge ? edgeEls.find((x) => x.i === cfg.focusEdge - 1) : null;
      const keepN = new Set(fe ? [fe.e.from, fe.e.to] : [cfg.focusNode]); edgeEls.forEach((x) => { if (!fe && (x.e.from === cfg.focusNode || x.e.to === cfg.focusNode)) { keepN.add(x.e.from); keepN.add(x.e.to); } });
      Object.entries(nodeEls).forEach(([id, el]) => { if (!keepN.has(id)) A(el, [{ opacity: 1 }, { opacity: 0.16 }], { at: fAt, dur: 1, ease: ease.io, fill: 'forwards' }); });
      edgeEls.forEach((x) => { const on = fe ? x === fe : x.e.from === cfg.focusNode || x.e.to === cfg.focusNode;
        if (!on) { A(x.p, [{ opacity: 1 }, { opacity: 0.1 }], { at: fAt, dur: 1, ease: ease.io, fill: 'forwards' }); A(x.pill, [{ opacity: 1 }, { opacity: 0.1 }], { at: fAt, dur: 1, ease: ease.io, fill: 'forwards' }); }
        else A(x.p, [{ strokeWidth: 3 }, { strokeWidth: 6 }], { at: fAt, dur: 0.9, ease: ease.io, fill: 'forwards' }); });
      const fn = fe ? null : byId[cfg.focusNode];
      if (fn) { const rr = R(fn) + 18, ring = h('div', { class: 'rm-ring', style: { left: fn.x - rr + 'px', top: fn.y - rr + 'px', width: rr * 2 + 'px', height: rr * 2 + 'px' } }); root.append(ring); HR.pop(ring, fAt + 0.2, 0.8); }
    }
    HR.C.chrome(root, cfg, 'Relationships');
  },
});
