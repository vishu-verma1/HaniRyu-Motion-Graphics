HR.template({
  id: 'black-beat', name: 'Black Beat', category: 'Manga Style', duration: 2, noGlobalExit: true, ownBackground: true,
  description: 'A breath of pure black after a big moment, optionally with one small calm line. Pacing tool: use after every loud beat.',
  defaults: { duration: 2, text: '', sound: 'heartbeat' },
  fields: [
    { key: 'text', label: 'Small line (optional)', type: 'text' },
    { key: 'sound', label: 'Sound', type: 'select', options: ['none', 'heartbeat', 'drone', 'thump'] },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 0.3, max: 4, step: 0.1 },
  ],
  build({ cfg, root, dur }) {
    const { h } = HR; root.append(h('div', 'mg-black'));
    if (cfg.text) { const k = h('div', 'mg-kt'); const l = h('div', 'mg-kl whisper'); k.append(l); root.append(k); HR.words(l, cfg.text, { at: 0.2, stagger: 0.08, dur: 0.5, mode: 'fade' }); HR.exit(l, dur - 0.3, 0.3); }
    if (cfg.sound && cfg.sound !== 'none') HR.cue(cfg.sound, 0.05, 0.8);
  },
});
