HR.template({
  id: 'kinetic-text', name: 'Kinetic Text', category: 'Manga Style', duration: 7, noGlobalExit: true,
  description: 'Narration-synced lines on black with a mood each: calm (white glow), whisper, glow (gold, important) and threat (red, arched, trembling). *word* = emphasis.',
  defaults: {
    duration: 7, stack: true, exitAt: 0, backgroundImage: 'assets/placeholders/city.svg', backgroundDim: 0.6,
    lines: [
      { text: 'Darro *mat*', style: 'whisper', at: 0.3 },
      { text: 'Kyunki iss story ke *end* tak', style: 'calm', at: 1.1 },
      { text: 'Aasmano tak', style: 'threat', at: 3.6 },
    ],
  },
  fields: [
    { key: 'lines', label: 'Lines', type: 'list', max: 6, item: [
      { key: 'text', label: 'Text (*word* = emphasis)', type: 'text' }, { key: 'style', label: 'Mood', type: 'select', options: ['calm', 'whisper', 'glow', 'threat'] },
      { key: 'at', label: 'At (s)', type: 'number', step: 0.1 }, { key: 'until', label: 'Until (s, blank = stays)', type: 'number', step: 0.1 }] },
    { key: 'backgroundImage', label: 'Backdrop picture (shown blurred; blank = plain dark)', type: 'image' },
    { key: 'stack', label: 'Keep lines stacked (off = every line centred in the same place)', type: 'bool' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 2, max: 20, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, E = HR.ease;
    root.append(h('div', 'mg-black'));
    HR.manga.backdrop(root, cfg);
    const box = h('div', 'mg-kt'); root.append(box);
    const fit = (len, base) => Math.round(base * Math.min(1, 1 / (1 + Math.max(0, len - 16) / 26)));
    (cfg.lines || []).forEach((ln, i) => {
      if (!ln || !ln.text) return; const st = ['calm', 'whisper', 'glow', 'threat'].includes(ln.style) ? ln.style : 'calm', at = +ln.at || 0, len = HR.text(ln.text).replace(/\*/g, '').length;
      const el = h('div', 'mg-kl ' + st); box.append(el);
      if (!cfg.stack) { el.style.position = 'absolute'; el.style.left = '140px'; el.style.right = '140px'; }
      const base = { calm: 76, whisper: 30, glow: 118, threat: 128 }[st]; if (st !== 'whisper') el.style.fontSize = fit(len, base) + 'px';
      if (st === 'threat') { // letters sit on a shallow arch and tremble (deterministic)
        const letters = [...HR.text(ln.text).replace(/\*/g, '')], mid = (letters.length - 1) / 2, end = at;
        letters.forEach((c, k) => {
          const lt = h('span', { class: 'lt', text: c === ' ' ? ' ' : c }), d = (k - mid) / Math.max(1, mid), rot = d * 9, dy = d * d * 26;
          el.append(lt); const t = at + k * 0.045;
          A(lt, [{ opacity: 0, transform: `translateY(${dy + 40}px) rotate(${rot}deg) scale(1.5)` }, { opacity: 1, transform: `translateY(${dy}px) rotate(${rot}deg) scale(1)` }], { at: t, dur: 0.35 });
          const fr = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => ({ transform: `translateY(${dy + Math.sin(k * 1.7 + q * 2.1) * 3}px) rotate(${rot + Math.sin(k * 2.3 + q * 1.3) * 1.6}deg)`, offset: q / 7 }));
          A(lt, fr, { at: t + 0.35, dur: Math.max(1, dur - t), ease: E.lin, fill: 'forwards' });
        });
        HR.cue('stinger', at, 0.55);
      } else {
        const em = st === 'calm' ? 'em' : 'em gold';
        HR.words(el, ln.text, { at, stagger: st === 'whisper' ? 0.07 : 0.11, dur: 0.55, mode: 'fade', em });
        if (st === 'glow') { HR.cue('impact', at, 0.5); A(el, [{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { at, dur: 0.9 }); }
      }
      if (ln.until) HR.exit(el, +ln.until, 0.35);
      else { const x = +cfg.exitAt || dur; if (x < dur - 0.2) HR.exit(el, x, 0.35); }
    });
  },
});
