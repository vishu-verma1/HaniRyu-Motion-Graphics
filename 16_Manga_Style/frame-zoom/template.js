HR.template({
  id: 'frame-zoom', name: 'Frame Zoom', category: 'Manga Style', duration: 4.2, noGlobalExit: true,
  description: 'Transition: a picture floats in a rounded frame, swipes to the next picture, then the frame pushes forward until it fills the screen. Lets one scene "become" the next (match cut).',
  defaults: { duration: 4.2, image: 'assets/placeholders/scene.svg', next: 'assets/placeholders/scene-b.svg', backgroundImage: 'assets/placeholders/scene.svg', backgroundDim: 0.5 },
  fields: [
    { key: 'image', label: 'First picture', type: 'image' }, { key: 'next', label: 'Second picture (what the screen becomes)', type: 'image' },
    { key: 'backgroundImage', label: 'Backdrop picture (shown blurred; blank = plain dark)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 3, max: 10, step: 0.1 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, E = HR.ease;
    HR.manga.backdrop(root, cfg);
    const fr = h('div', 'mg-fz'); root.append(fr);
    const a = h('div', 'mg-fzi'), b = h('div', 'mg-fzi'); HR.bgImage(a, cfg.image); HR.bgImage(b, cfg.next || cfg.image); fr.append(a, b);
    const sw = Math.max(1.6, dur * 0.42), zm = sw + 0.7;
    A(fr, [{ opacity: 0, transform: 'translateY(90px) rotate(-4deg) scale(.92)' }, { opacity: 1, transform: 'rotate(-1.2deg) scale(1)' }], { at: 0, dur: 0.9 });
    A(fr, [{ transform: 'rotate(-1.2deg) scale(1)' }, { transform: 'rotate(.6deg) scale(1.03)' }], { at: 0.9, dur: sw - 0.9 + 0.1, ease: E.drift, fill: 'both' });
    A(a, [{ transform: 'none' }, { transform: 'translateX(-100%)' }], { at: sw, dur: 0.55, ease: E.io });
    A(b, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { at: sw, dur: 0.55, ease: E.io });
    A(fr, [{ transform: 'rotate(.6deg) scale(1.03)' }, { transform: 'rotate(0deg) scale(1.75)' }], { at: zm, dur: Math.max(0.8, dur - zm - 0.35), ease: E.io, fill: 'both' });
    HR.cue('whoosh', 0.05, 0.5); HR.cue('swipe', sw, 0.8); HR.cue('whoosh', zm, 0.8);
  },
});
