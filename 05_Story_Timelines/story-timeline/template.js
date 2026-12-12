HR.template({
  id: 'story-timeline', name: 'Story Timeline', category: 'Storytelling', duration: 12,
  description: 'Horizontal timeline. The line draws across; each event lands as the line reaches it. Mark turning points as key events.',
  defaults: {
    duration: 12,
    kicker: 'Story Timeline',
    title: 'How it unfolded',
    events: [
      { date: 'Episode 1', title: 'The beginning', text: 'What sets the story in motion.' },
      { date: 'Episode 4', title: 'First turning point', text: 'Something changes for good.', key: true },
      { date: 'Episode 7', title: 'A new threat', text: 'The stakes are raised.' },
      { date: 'Episode 10', title: 'The reveal', text: 'A truth comes out.', key: true },
      { date: 'Episode 12', title: 'Aftermath', text: 'What it costs them.' },
    ],
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'events', label: 'Events (2–8) — tick Key for turning points; optional Appear-at (s) for narration sync', type: 'list', max: 8, item: [
      { key: 'date', label: 'Date / chapter / episode', type: 'text' }, { key: 'title', label: 'Title', type: 'text' }, { key: 'text', label: 'Short text', type: 'textarea' }, { key: 'key', label: 'Key event', type: 'bool' }, { key: 'at', label: 'Appear at (s)', type: 'number', step: 0.5 }] },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 6, max: 40, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const ev = (cfg.events || []).slice(0, 8), n = ev.length;
    const tlen = HR.text(cfg.title).length;
    HR.C.header(root, cfg, { variant: 'b', cls: 'display m', size: tlen > 44 ? 44 : tlen > 30 ? 56 : 68, ruleTop: null });

    const X0 = 150, X1 = 1770, w = n > 5 ? 262 : 330, start = 1.6, end = Math.max(start + 2, dur - 2.6);
    const xs = ev.map((_, i) => (n === 1 ? 960 : X0 + (i * (X1 - X0)) / (n - 1)));
    const times = ev.map((e, i) => (typeof e.at === 'number' ? e.at : start + (n === 1 ? 0 : (i / (n - 1)) * (end - start))));
    // base line + progress line
    const base = h('div', 'tl-base'); root.append(base); HR.grow(base, 0.8, 1.2);
    const prog = h('div', 'tl-prog'); root.append(prog);
    A(prog, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { at: start - 0.2, dur: Math.max(1, times[n - 1] - start + 0.25), ease: ease.lin });
    const arrow = h('div', 'tl-arrow'); root.append(arrow); HR.fadeIn(arrow, end + 0.2, 0.6);

    ev.forEach((e, i) => {
      const x = xs[i], dir = i % 2 === 0 ? 'up' : 'down', T = times[i], key = !!e.key, M = key ? 38 : 24, k = key ? ' key' : '';
      HR.cue(key ? 'impact' : 'tick', T, key ? 0.6 : 0.5);
      const mk = h('div', { class: 'tl-mk' + k, style: { left: x - M / 2 + 'px' } });
      root.append(mk); HR.pop(mk, T, 0.6);
      if (key) { const ring = h('div', { class: 'tl-ring', style: { left: x - 30 + 'px' } }); root.append(ring); A(ring, [{ opacity: 0.8, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(2.2)' }], { at: T + 0.15, dur: 1.2, ease: ease.out, fill: 'forwards' }); }
      const stem = h('div', { class: `tl-stem ${dir}${k}`, style: { left: x - 1 + 'px' } });
      root.append(stem); A(stem, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { at: T + 0.15, dur: 0.6, ease: ease.io });
      const card = h('div', { class: `tl-card ${dir}${k}`, style: { left: Math.max(60, Math.min(1920 - 60 - w, x - w / 2)) + 'px', width: w + 'px' } },
        key ? h('span', { class: 'tag solid-red tl-ktag', text: 'Key event' }) : null,
        h('div', { class: 'micro tl-date', text: e.date }),
        h('div', { class: 'display tl-title', text: e.title }),
        e.text ? h('div', { class: 'tl-text', text: e.text }) : null);
      root.append(card); HR.fadeUp(card, T + 0.35, 0.9, dir === 'up' ? 18 : -18);
    });
    HR.C.chrome(root, cfg, 'Timeline');
  },
});
