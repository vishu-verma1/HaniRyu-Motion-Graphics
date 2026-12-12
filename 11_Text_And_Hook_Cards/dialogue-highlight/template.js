HR.template({
  id: 'dialogue-highlight', name: 'Important Dialogue Highlight', category: 'Documentary', portrait: 'native', duration: 8,
  description: 'A line of dialogue revealed word by word with attribution and source. Mark emphasis with *asterisks*. Flag paraphrased lines.',
  defaults: {
    duration: 8,
    quote: 'The line goes here. Put *asterisks* around the words that carry the weight.',
    speaker: 'Character Name',
    role: '',
    source: 'Episode — · 00:00',
    paraphrased: false,
    image: '',
    backgroundImage: '',
    branding: false,
  },
  fields: [
    { key: 'quote', label: 'Quote (use *word* for emphasis)', type: 'textarea' },
    { key: 'speaker', label: 'Speaker', type: 'text' },
    { key: 'role', label: 'Role (optional)', type: 'text' },
    { key: 'source', label: 'Source reference (optional)', type: 'text' },
    { key: 'paraphrased', label: 'Mark as paraphrased', type: 'bool' },
    { key: 'image', label: 'Speaker image (optional)', type: 'image' },
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'duration', label: 'Duration (s)', type: 'number', min: 4, max: 20, step: 0.5 },
  ],
  build({ cfg, root, dur }) {
    const { h, A } = HR, ease = HR.ease;
    root.append(h('div', 'fill scrim-c'));
    HR.cue('impact', 0.4, 0.3);
    const top = h('div', 'dh-top', HR.C.tag('Dialogue', 'red'), cfg.paraphrased ? HR.C.tag('Paraphrased', 'gold dashed') : null, cfg.source ? h('span', { class: 'micro', text: cfg.source }) : null);
    root.append(top); HR.fadeSide(top, 0.3, 0.8, -20);
    const col = h('div', 'dh-col'); root.append(col);
    const qm = h('div', { class: 'display dh-qm', text: '\u201C' }); col.append(qm);
    A(qm, [{ opacity: 0, transform: 'translateY(30px) scale(.9)' }, { opacity: 0.95, transform: 'none' }], { at: 0.4, dur: 1.2, ease: ease.out });
    const len = HR.text(cfg.quote).length;
    const q = h('div', 'display ital dh-q ' + (len > 150 ? 's54' : len > 100 ? 's64' : len > 60 ? 's76' : '')); col.append(q);
    const qe = HR.words(q, cfg.quote, { at: 0.9, stagger: 0.085, dur: 0.7, mode: 'fade', em: 'em gold-em' });
    const att = h('div', 'dh-att'); col.append(att);
    const rule = h('i', 'rule dh-rule'); att.append(rule); HR.grow(rule, qe - 0.5, 0.8);
    if (cfg.image) { const av = HR.C.avatar(cfg.image, 92, 'var(--gold)'); att.append(av); HR.pop(av, qe - 0.3, 0.7); }
    const who = h('div', null, h('div', { class: 'dh-who', text: cfg.speaker }), cfg.role ? h('div', { class: 'micro dh-role', text: cfg.role }) : null);
    att.append(who); HR.fadeUp(who, qe - 0.3, 0.9, 14);
  },
});
