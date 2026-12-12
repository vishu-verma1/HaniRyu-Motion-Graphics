HR.template({
  id: 'mystery-board', name: 'Mystery Investigation Board', category: 'Analysis', duration: 14,
  description: 'Central mystery, clue cards joined by red string, question marks, and a camera push onto one highlighted piece of evidence.',
  defaults: {
    duration: 14,
    kicker: 'Case File',
    title: 'The Central Mystery',
    questionLabel: 'The question',
    question: 'What really happened?',
    clues: [
      { id: 'c1', tag: 'Clue 01', title: 'First clue title', text: 'One or two lines on what was seen or said.', x: 390, y: 400, rot: -3, image: '' },
      { id: 'c2', tag: 'Clue 02', title: 'Second clue title', text: 'Keep it short — narration carries the detail.', x: 1530, y: 390, rot: 2.5, image: '', unknown: true },
      { id: 'c3', tag: 'Clue 03', title: 'The key evidence', text: 'This is the detail the whole theory hinges on.', x: 370, y: 790, rot: 2, image: '', note: 'Why it matters: one line.' },
      { id: 'c4', tag: 'Clue 04', title: 'Fourth clue title', text: 'Supporting detail or contradiction.', x: 1550, y: 780, rot: -2, image: '' },
      { id: 'c5', tag: 'Clue 05', title: 'Fifth clue title', text: 'A loose thread that does not fit yet.', x: 960, y: 905, rot: 1.2, image: '', unknown: true },
      { id: 'c6', tag: 'Clue 06', title: 'Sixth clue title', text: 'Context from an earlier episode or chapter.', x: 1230, y: 165, rot: -1.5, image: '' },
    ],
    links: [{ from: 'center', to: 'c1' }, { from: 'center', to: 'c2' }, { from: 'center', to: 'c3' }, { from: 'center', to: 'c4' }, { from: 'center', to: 'c5' }, { from: 'center', to: 'c6' }, { from: 'c1', to: 'c3' }, { from: 'c2', to: 'c4' }],
    highlight: 'c3',
    highlightAt: null,
    stamp: 'Key evidence',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'questionLabel', label: 'Centre label', type: 'text' },
    { key: 'question', label: 'Central mystery (question)', type: 'textarea' },
    { key: 'clues', label: 'Clue cards (max 8)', type: 'list', max: 8, item: [
      { key: 'id', label: 'ID (unique)', type: 'text' }, { key: 'tag', label: 'Tag', type: 'text' }, { key: 'title', label: 'Title', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' },
      { key: 'x', label: 'X (0-1920)', type: 'number' }, { key: 'y', label: 'Y (0-1080)', type: 'number' }, { key: 'rot', label: 'Tilt °', type: 'number', step: 0.5 },
      { key: 'image', label: 'Image', type: 'image' }, { key: 'unknown', label: 'Show ? badge', type: 'bool' }, { key: 'note', label: 'Highlight note', type: 'text' }] },
    { key: 'links', label: 'String links (use id "center" for the mystery)', type: 'list', max: 14, item: [{ key: 'from', label: 'From ID', type: 'text' }, { key: 'to', label: 'To ID', type: 'text' }] },
    { key: 'highlight', label: 'Highlighted clue ID', type: 'text' },
    { key: 'highlightAt', label: 'Highlight at (s, blank = auto)', type: 'number', step: 0.5 },
    { key: 'stamp', label: 'Highlight stamp', type: 'text' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 8, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease, svg = HR.svg;
    const clues = (cfg.clues || []).slice(0, 8);
    const hlAt = typeof cfg.highlightAt === 'number' ? cfg.highlightAt : Math.max(6, dur - 4.8);
    const hl = clues.find((c) => c.id === cfg.highlight);
    const CX = 960, CY = 540;

    // ---- title (outside the board so the camera push doesn't scale it)
    const tl = HR.text(cfg.title).length;
    const k = h('div', { class: 'eyebrow', text: cfg.kicker }), ttl = h('div', 'display s mb-title' + (tl > 44 ? ' t36' : tl > 32 ? ' t44' : '')), hr = h('div', 'rule mb-rule');
    const head = h('div', 'mb-head', k, ttl, hr); HR.fadeSide(k, 0.3, 0.8, -20); HR.words(ttl, cfg.title, { at: 0.5, stagger: 0.09 }); HR.grow(hr, 1.0, 0.8);
    // ---- board
    const camera = h('div', 'fill');          // ambient drift
    const board = h('div', 'fill');           // highlight push
    camera.append(board); root.append(camera, head);
    HR.drift(camera, { s: 1.0, x: 0, y: 0 }, { s: 1.035, x: -10, y: -6 });

    const nodes = {}; // id -> {x,y,el,at,w,h,rot}
    const mkPos = (x, y, rot) => { const pos = h('div', { class: 'mb-pos', style: { left: x + 'px', top: y + 'px' } }); const r = h('div', { class: 'mb-rot', style: { transform: `rotate(${rot || 0}deg)` } }); const an = h('div'); r.append(an); pos.append(r); return { pos, r, an }; };
    const pin = () => h('i', 'mb-pin');

    // ---- centre card
    const c0 = mkPos(CX, CY, 0);
    const centre = h('div', 'mb-centre',
      h('div', { class: 'eyebrow mb-ql', text: cfg.questionLabel }),
      h('div', { class: 'display mb-q', text: '?' }),
      h('div', { class: 'display xs mb-qq', text: cfg.question }));
    centre.append(pin()); c0.an.append(centre); board.append(c0.pos);
    A(c0.an, [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }], { at: 1.0, dur: 1.1 });
    const ring = h('div', 'mb-ring'); board.append(ring);
    A(ring, [{ opacity: 0.7, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.45)' }], { at: 1.5, dur: 1.5, ease: ease.out, fill: 'forwards' });
    HR.glitch(centre.children[1], 2.0);
    nodes.center = { x: CX, y: CY, at: 1.3, el: c0.pos, w: 480, h: c0.pos.offsetHeight, rot: 0 };

    // ---- clue cards
    const cardBody = (c, dark) => h('div', 'mb-body' + (dark ? ' dark' : ''),
      c.image ? h('div', 'mb-img', HR.img(c.image, 'cover-img')) : null,
      h('div', { class: 'micro mb-tag', text: c.tag }),
      h('div', { class: 'display mb-ct', text: c.title }),
      h('div', { class: 'mb-tx', text: c.text }));
    const times = HR.sched(clues, 2.3, Math.max(3.5, hlAt - 1.8), 0.9);
    clues.forEach((c, i) => {
      const P = mkPos(c.x, c.y, c.rot); const t = times[i];
      const card = h('div', 'mb-card', cardBody(c, false), pin());
      P.an.append(card); board.append(P.pos);
      A(P.an, [{ opacity: 0, transform: 'translateY(-46px) scale(1.1)' }, { opacity: 1, transform: 'none' }], { at: t, dur: 0.85 });
      let inv = null;
      if (hl && c.id === hl.id) {
        inv = h('div', 'mb-inv', cardBody(c, true), pin());
        card.append(inv); HR.fadeIn(inv, hlAt + 0.2, 0.7);
      }
      if (c.unknown) { const q = h('div', { class: 'mb-unk', text: '?' }); card.append(q); A(q, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], { at: t + 0.7, dur: 0.6, ease: ease.spring ?? 'cubic-bezier(.34,1.5,.64,1)' }); }
      nodes[c.id] = { x: c.x, y: c.y, at: t, el: P.pos, w: 350, h: P.pos.offsetHeight, rot: c.rot || 0, inv, c };
    });

    // ---- strings (measured after layout so they hang from the pins)
    const S = svg('svg', { class: 'svg-layer ov', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); board.prepend(S);
    const pinPt = (n) => { if (!n.h) return { x: n.x, y: n.y }; const a = ((n.rot || 0) * Math.PI) / 180, dy = -n.h / 2 + 2; return { x: n.x - Math.sin(a) * dy, y: n.y + Math.cos(a) * dy }; };
    const strings = [];
    (cfg.links || []).forEach((L) => {
      const a = nodes[L.from], b = nodes[L.to]; if (!a || !b) return;
      const A_ = pinPt(a), B_ = pinPt(b);
      const mx = (A_.x + B_.x) / 2, my = (A_.y + B_.y) / 2, dx = B_.x - A_.x, dy = B_.y - A_.y, len = Math.hypot(dx, dy) || 1, sag = Math.min(46, len * 0.07);
      const p = svg('path', { class: 'mb-string', d: `M${A_.x},${A_.y} Q${mx},${my + sag} ${B_.x},${B_.y}`, pathLength: 1, opacity: 0.9 });
      S.append(p); const at = Math.max(a.at, b.at) + 0.45; HR.draw(p, at, 0.9, { ease: ease.io }); strings.push({ p, from: L.from, to: L.to });
    });

    // ---- highlight: camera push, dim everything else, invert card, stamp + note
    if (hl && nodes[hl.id]) {
      HR.cue('riser', Math.max(0, hlAt - 2.5), 0.6); HR.cue('impact', hlAt + 0.9, 0.9); HR.cue('chime', hlAt + 1.4, 0.4);
      const n = nodes[hl.id], dx = CX - n.x, dy = 470 - n.y, s = 1.32;
      board.style.transformOrigin = `${n.x}px ${n.y}px`;
      A(board, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], { at: hlAt, dur: 1.5, ease: ease.io });
      Object.entries(nodes).forEach(([id, o]) => { if (id !== hl.id) A(o.el, [{ opacity: 1 }, { opacity: 0.14 }], { at: hlAt, dur: 1.2, ease: ease.io, fill: 'forwards' }); });
      strings.forEach((st) => { if (st.from !== hl.id && st.to !== hl.id) A(st.p, [{ opacity: 0.9 }, { opacity: 0.12 }], { at: hlAt, dur: 1.2, ease: ease.io, fill: 'forwards' }); });
      A(head, [{ opacity: 1 }, { opacity: 0.25 }], { at: hlAt, dur: 1.0, ease: ease.io, fill: 'forwards' });
      const topY = n.y - n.h / 2;
      const stamp = h('div', { class: 'mb-stamp', style: { left: n.x - 175 + 'px', top: topY - 74 + 'px' } }, HR.C.tag(cfg.stamp, 'solid-gold', HR.C.icon('eye', 'currentColor'))); board.append(stamp);
      HR.mask(stamp, hlAt + 0.9, 0.7, 'right'); A(stamp, [{ opacity: 0 }, { opacity: 1 }], { at: hlAt + 0.9, dur: 0.2, fill: 'both' });
      const ringH = h('div', { class: 'mb-ringh', style: { left: n.x - 185 + 'px', top: n.y - n.h / 2 - 10 + 'px', height: n.h + 20 + 'px' } }); board.append(ringH); HR.fadeIn(ringH, hlAt + 0.5, 0.7);
      if (hl.note) {
        const note = h('div', { class: 'mb-note', style: { left: n.x - 175 + 'px', top: n.y + n.h / 2 + 24 + 'px' }, text: hl.note });
        board.append(note); HR.fadeUp(note, hlAt + 1.4, 0.8, 14);
      }
    }
    HR.C.chrome(root, cfg, 'Theory · Not confirmed canon');
  },
});
