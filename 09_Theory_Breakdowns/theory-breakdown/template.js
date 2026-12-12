HR.template({
  id: 'theory-breakdown', name: 'Theory Breakdown', category: 'Analysis', ownStatus: true, portrait: 'native', duration: 15,
  description: 'Theory → supporting evidence → counterargument → final possibility. Permanently labelled as theory, never as canon.',
  defaults: {
    duration: 15,
    kicker: 'Theory Breakdown',
    title: 'What if…?',
    badge: 'Theory · Not canon',
    theory: 'State the theory in one clear sentence. Make it something the viewer can agree or disagree with.',
    evidence: ['First thing in the story that supports it.', 'Second supporting detail, with the episode or chapter.', 'Third supporting detail.'],
    counter: ['The strongest argument against the theory.', 'A detail that does not fit.'],
    possibility: 'Your honest conclusion: how likely is it, and what would confirm or kill it?',
    confidence: 'plausible',
    backgroundImage: '',
    branding: true,
  },
  fields: [
    { key: 'kicker', label: 'Kicker', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'badge', label: 'Badge', type: 'text' },
    { key: 'theory', label: 'The theory', type: 'textarea' },
    { key: 'evidence', label: 'Supporting evidence (max 4)', type: 'strlist', max: 4 },
    { key: 'counter', label: 'Counterarguments (max 3)', type: 'strlist', max: 3 },
    { key: 'possibility', label: 'Final possibility', type: 'textarea' },
    { key: 'confidence', label: 'Confidence', type: 'select', options: ['speculative', 'plausible', 'likely'] },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 8, max: 60, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    const ev = (cfg.evidence || []).filter(Boolean).slice(0, 4), co = (cfg.counter || []).filter(Boolean).slice(0, 3);
    HR.C.header(root, cfg, { rule: false, size: 52 });
    const badge = h('div', 'tb-badge', HR.C.tag(cfg.badge, 'red dashed', HR.C.icon('q', 'currentColor'))); root.append(badge); HR.pop(badge, 0.8, 0.7);

    // timing plan
    const tTheory = 1.4, tEv = tTheory + 2.8, tCo = tEv + 0.7 + ev.length * 1.0 + 0.4, tFin = Math.max(tCo + 0.7 + co.length * 1.0 + 0.6, dur - 4.8);
    HR.cue('tick', tEv, 0.6); HR.cue('tick', tCo, 0.6); HR.cue('riser', Math.max(0, tFin - 2.5), 0.45); HR.cue('chime', tFin + 0.6, 0.7);

    // THEORY (left)
    const L = h('div', 'tb-L'); root.append(L);
    const bar = h('div', 'vrule tb-bar'); L.append(bar); A(bar, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { at: tTheory - 0.2, dur: 1.1, ease: ease.io });
    const lb = h('div', { class: 'eyebrow', text: 'The theory' }); L.append(lb); HR.fadeUp(lb, tTheory, 0.8, 12);
    const len = HR.text(cfg.theory).length; const th = h('div', 'display tb-th' + (len > 150 ? ' s42' : len > 100 ? ' s48' : '')); L.append(th);
    HR.words(th, cfg.theory, { at: tTheory + 0.3, stagger: 0.05, dur: 0.8 });
    const conf = ['speculative', 'plausible', 'likely'].indexOf(cfg.confidence);
    if (conf >= 0) {
      const cb = h('div', 'tb-conf'); root.append(cb);
      cb.append(h('div', { class: 'micro tb-conflab', text: 'Confidence — editor’s read, not fact' }));
      const row = h('div', 'tb-confrow');
      ['Speculative', 'Plausible', 'Likely'].forEach((n, i) => {
        const seg = h('div', 'tb-seg', h('div', 'tb-segbar' + (i <= conf ? ' c' + i : '')), h('div', { class: 'micro tb-seglab' + (i === conf ? ' cur' : ''), text: n })); row.append(seg);
        if (i <= conf) A(seg.firstChild, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { at: tFin + i * 0.3, dur: 0.7, ease: ease.out });
      });
      cb.append(row); HR.fadeIn(cb, tFin - 0.2, 0.8);
    }
    // RIGHT column: evidence + counter
    const R = h('div', 'tb-R'); root.append(R);
    const block = (label, items, icon, tone, t0) => {
      const b = h('div', 'tb-block ' + tone); const head = h('div', 'tb-bh', h('span', 'ico', HR.C.icon(icon, 'currentColor')), h('span', { class: 'eyebrow', text: label }));
      b.append(head); HR.fadeUp(head, t0, 0.8, 12);
      items.forEach((it, i) => { const row = h('div', 'tb-row', h('i'), h('div', { class: 'tb-rt', text: it })); b.append(row); HR.fadeUp(row, t0 + 0.7 + i * 1.0, 0.9, 16); });
      return b;
    };
    if (ev.length) R.append(block('Supporting evidence', ev, 'check', 'gold', tEv));
    if (co.length) R.append(block('Counterargument', co, 'x', 'red', tCo));
    // FINAL
    const fin = h('div', 'tb-fin', h('div', { class: 'eyebrow tb-finlab', text: 'Final possibility' }), h('i'), h('div', { class: 'tb-fint' + (HR.text(cfg.possibility).length > 110 ? ' sm' : ''), text: cfg.possibility }));
    root.append(fin); HR.mask(fin, tFin, 1.0, 'right'); A(fin, [{ opacity: 0 }, { opacity: 1 }], { at: tFin, dur: 0.2 });
    HR.C.chrome(root, cfg, 'Theory · Not confirmed canon');
  },
});
