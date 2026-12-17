HR.template({
  id: 'manga-montage', name: 'Manga Montage', category: 'Manga Style', duration: 6, noGlobalExit: true,
  description: 'Rapid-fire panels: your pictures flip every ~0.5 s as ink-black manga panels (full, tight crop, split), ending on a black beat. A time-skip / "everything at once" device.',
  defaults: {
    duration: 6, images: ['portrait.svg', 'scene.svg', 'portrait-b.svg', 'city.svg', 'portrait-c.svg', 'scene-b.svg'].map((n) => ({ image: 'assets/placeholders/' + n })),
    step: 0.5, mono: true, flash: [{ text: 'Toh yaar', at: 2.2 }], endBlack: 0.6,
  },
  fields: [
    { key: 'images', label: 'Pictures (one panel each, they cycle)', type: 'list', max: 14, item: [{ key: 'image', label: 'Picture', type: 'image' }] },
    { key: 'step', label: 'Seconds per panel', type: 'number', min: 0.25, max: 1.2, step: 0.05 },
    { key: 'mono', label: 'Black & white ink look', type: 'bool' },
    { key: 'flash', label: 'Flashed words', type: 'list', max: 4, item: [{ key: 'text', label: 'Text', type: 'text' }, { key: 'at', label: 'At (s)', type: 'number', step: 0.1 }] },
    { key: 'endBlack', label: 'Black beat at the end (s)', type: 'number', min: 0, max: 2, step: 0.1 },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 2, max: 20, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, E = HR.ease, imgs = (cfg.images || []).map((i) => (typeof i === 'string' ? i : i && (i.image || i.src))).filter(Boolean), step = Math.max(0.25, +cfg.step || 0.5), t0 = 0.12, endBlack = Math.max(0, +cfg.endBlack || 0);
    root.append(h('div', 'mg-black'));
    const beats = Math.max(1, Math.floor((dur - endBlack - t0) / step));
    const FOCUS = ['30% 22%', '68% 28%', '50% 18%', '40% 40%', '62% 20%'];
    const panel = (parent, i, box, o = {}) => {
      const p = h('div', 'mg-panel'); Object.assign(p.style, box); parent.append(p);
      const im = h('div', 'mg-pimg' + (cfg.mono !== false ? ' mg-mono' : '')); HR.bgImage(im, imgs[i % imgs.length]); im.style.backgroundPosition = o.pos || 'center'; p.append(im);
      HR.A(im, [{ transform: `scale(${o.s0 ?? 1.04})` }, { transform: `scale(${o.s1 ?? 1.16})` }], { at: o.t, dur: step + 0.05, ease: E.lin });
      return p;
    };
    HR.cue('flip', 0, 0.9);
    for (let b = 0; b < beats && imgs.length; b++) {
      const t = t0 + b * step, beat = h('div', 'fill'); root.append(beat);
      A(beat, [{ opacity: 0 }, { opacity: 1 }], { at: t, dur: 0.02, ease: E.lin });
      A(beat, [{ opacity: 1 }, { opacity: 0 }], { at: t + step, dur: 0.02, ease: E.lin, fill: 'forwards' });
      const kind = b % 4;
      if (kind === 2) { // two panels, diagonal feel: left rises, right drops
        const l = panel(beat, b, { left: '34px', top: '34px', width: '1090px', height: '1012px' }, { t, pos: FOCUS[b % 5] }), r = panel(beat, b + 1, { left: '1146px', top: '34px', width: '740px', height: '1012px' }, { t, pos: FOCUS[(b + 2) % 5], s0: 1.2, s1: 1.1 });
        A(l, [{ transform: 'translateY(-14%)' }, { transform: 'none' }], { at: t, dur: 0.14 }); A(r, [{ transform: 'translateY(14%)' }, { transform: 'none' }], { at: t, dur: 0.14 });
      } else if (kind === 1 || kind === 3) { // tight crop
        panel(beat, b, { left: '34px', top: '34px', width: '1852px', height: '1012px' }, { t, pos: FOCUS[b % 5], s0: 1.9, s1: kind === 1 ? 2.2 : 1.8 });
      } else panel(beat, b, { left: '34px', top: '34px', width: '1852px', height: '1012px' }, { t, pos: 'center' });
      if (b % 4 === 3) HR.cue('page', t, 0.35);
    }
    (cfg.flash || []).forEach((f, k) => {
      if (!f || !f.text) return; const e = h('div', { class: 'mg-flash', text: f.text, style: { left: '0', right: '0', textAlign: 'center', top: (36 + (k % 2) * 28) + '%', fontSize: '150px' } }); root.append(e);
      A(e, [{ opacity: 0, transform: 'scale(.9) rotate(-2deg)' }, { opacity: 1, transform: 'scale(1) rotate(-2deg)' }], { at: f.at, dur: 0.12, ease: E.lin });
      A(e, [{ opacity: 1 }, { opacity: 0 }], { at: f.at + 0.4, dur: 0.05, ease: E.lin, fill: 'forwards' }); HR.cue('impact', f.at, 0.4);
    });
    if (endBlack) { const bl = h('div', 'mg-black'); root.append(bl); A(bl, [{ opacity: 0 }, { opacity: 1 }], { at: dur - endBlack, dur: Math.min(0.3, endBlack), ease: E.in }); }
  },
});
