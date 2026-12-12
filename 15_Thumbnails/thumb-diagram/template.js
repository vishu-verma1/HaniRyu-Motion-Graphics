HR.template({
  id: 'thumb-diagram', name: 'Thumbnail · Whiteboard Diagram', category: 'Thumbnail', portrait: 'fit', duration: 2, noGlobalExit: true,
  description: 'A tiny cause → effect diagram for power-system, theory and "how it works" videos. Keep node labels to 1–2 words. Render with --thumb.',
  background: () => ({ grid: false }),
  defaults: {
    duration: 2,
    text: 'How it *works*',
    nodes: [{ label: 'Cause', hl: false }, { label: 'The trick', hl: true }, { label: 'Result', hl: false }],
    status: '', branding: true,
  },
  fields: [
    { key: 'text', label: 'Thumbnail text (2–4 words, *word* = accent)', type: 'textarea' },
    { key: 'nodes', label: 'Diagram nodes (2–4, one can be highlighted)', type: 'list', max: 4, item: [{ key: 'label', label: 'Label (1–2 words)', type: 'text' }, { key: 'hl', label: 'Highlight', type: 'bool' }] },
  ],
  build({ cfg, root }) {
    const { h, svg } = HR, nodes = (cfg.nodes || []).slice(0, 4).filter((n) => HR.text(n.label)), n = Math.max(1, nodes.length);
    const board = h('div', 'fill th-board'); root.append(board);
    HR.C.thumbText(root, cfg.text, { size: 190 }).classList.add('th-top');
    const W = 1920 - 2 * 110, gap = 90, bw = (W - gap * (n - 1)) / n, y = 560;
    const s = svg('svg', { class: 'svg-layer', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.append(s);
    nodes.forEach((nd, i) => {
      const x = 110 + i * (bw + gap);
      const box = h('div', { class: 'th-node' + (nd.hl ? ' hl' : ''), style: { left: x + 'px', top: y + 'px', width: bw + 'px' } }, h('div', { class: 'display th-nl', 'data-main': '', text: nd.label })); root.append(box); HR.pop(box, 0.3 + i * 0.15, 0.5);
      if (i < n - 1) { const x0 = x + bw + 10, x1 = x + bw + gap - 14, cy = y + 120;
        const a = svg('path', { d: `M${x0} ${cy} L${x1} ${cy} M${x1 - 26} ${cy - 24} L${x1} ${cy} L${x1 - 26} ${cy + 24}`, stroke: 'var(--text)', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1 }); s.append(a); HR.draw(a, 0.55 + i * 0.15, 0.4); }
    });
    HR.C.thumbMark(root, cfg);
  },
});
