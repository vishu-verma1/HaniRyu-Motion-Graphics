/* HaniRyu VFX — seekable, deterministic effects for any template.
 *
 * Every effect is a PURE FUNCTION of the clip time t (+ a seed): no simulation state, no Math.random, no real-time clock.
 * So HR.seek(t) always draws the same pixels, previews scrub correctly, and renders are frame-exact (same as the rest of the engine).
 * Effects draw on a transparent canvas ("under" = behind the template's content, hidden in --transparent renders;
 * "over" = on top of it, kept in transparent renders so they can be laid over your footage).
 * Colours are the THEME's (accent / accent2 / text / muted), so a custom theme recolours VFX too.
 *
 * Positions are PERCENT of the stage (x 0–100 = left→right, y 0–100 = top→bottom), sizes are % of the stage width, times are seconds,
 * so the same numbers work in 16:9 and 9:16.   o.power scales intensity (default 1), o.seed changes the random pattern.
 *
 *   embers({count,x,w,y,rise,color,color2})            rising sparks            (under)   ambient
 *   dust({count,color})                                 floating motes           (under)   ambient
 *   lightLeak({at,dur,color,y})                         soft light sweeping by   (under)
 *   glow({at,dur,x,y,r,color})                          pulsing energy glow      (under)
 *   burst({at,x,y,count,speed,gravity,color})           impact sparks + flash    (over)    + impact cue
 *   shockwave({at,x,y,r,color,dur})                     expanding rings          (over)    + impact cue
 *   slash({at,x,y,x2,y2,curve,width,color})             anime sword slash        (over)    + whoosh cue
 *   speedlines({at,dur,mode:'radial'|'linear',x,y,angle,color})  manga focus / speed lines (over)
 *   arc({at,dur,x,y,x2,y2,amp,color})                   crackling energy arc     (over)    + tick cue
 * Use from a template's build():  HR.vfx.burst({ at: 3.2, x: 50, y: 45 })   — or from any config: "vfx": [{ "type": "burst", "at": 3.2 }]
 * or "vfxPreset": "impact".  Sound: pass sound:false to silence an effect's automatic cue.                                            */
(function () {
  const HR = window.HR; if (!HR) return;
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  /* seeded random: rng(seed)() → [0,1) sequence;  hash(seed,a,b) → one stable value (for per-frame flicker without state) */
  const rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hash = (seed, a, b = 0) => rng((seed * 374761393 + a * 668265263 + b * 2147483647) >>> 0)();

  const V = (HR.vfx = {});
  let S = { layers: {}, probe: null, colors: {} };
  V.reset = () => { S = { layers: {}, probe: null, colors: {} }; };

  /* ---- theme colours → [r,g,b] (resolved from the CSS variables, so themes recolour VFX) ---- */
  const NAMES = { accent: '--red', accent2: '--gold', text: '--text', muted: '--muted' };
  function rgb(name) {
    if (S.colors[name]) return S.colors[name];
    if (!S.probe) { S.probe = document.createElement('i'); S.probe.style.cssText = 'display:none'; document.getElementById('stage').append(S.probe); }
    S.probe.style.color = ''; S.probe.style.color = NAMES[name] ? `var(${NAMES[name]})` : name;
    const c = getComputedStyle(S.probe).color, n = (c.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
    return (S.colors[name] = c.startsWith('color(') ? n.slice(0, 3).map((v) => Math.round(v * 255)) : n.slice(0, 3));
  }
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a)})`;

  /* ---- layers: one transparent canvas per layer, redrawn on every seek ---- */
  function layer(kind) {
    if (S.layers[kind]) return S.layers[kind];
    const cv = document.createElement('canvas'); cv.width = HR.W; cv.height = HR.H; cv.className = 'vfx-canvas ' + kind; cv.setAttribute('aria-hidden', 'true');
    (kind === 'under' ? HR.hosts.bg : HR.hosts.content).append(cv);
    const L = (S.layers[kind] = { cv, ctx: cv.getContext('2d'), fx: [] });
    HR.seekHooks.push((t) => {
      const c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      for (const f of L.fx) { if (t < f.at || t > f.end) continue; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round'; f.draw(c, t - f.at, f.dur); c.restore(); }
    });
    return L;
  }
  const px = { x: (p) => (p / 100) * HR.W, y: (p) => (p / 100) * HR.H, w: (p) => (p / 100) * HR.W };
  const U = () => Math.max(HR.W, HR.H) / 1920; // 1 at design size in both orientations
  function add(o, where, defDur, draw, cue) {
    const at = Math.max(0, +o.at || 0), dur = o.dur != null ? +o.dur : defDur != null ? defDur : Math.max(0.1, HR.duration - at);
    layer(o.layer || where).fx.push({ at, end: at + dur, dur, draw });
    if (cue && o.sound !== false) HR.cue(cue[0], at + (cue[1] || 0), cue[2] ?? 0.5);
  }
  const env = (t, d, fi = 0.8, fo = 0.8) => clamp(t / fi) * clamp((d - t) / fo);

  /* ================= ambient ================= */
  V.embers = (o = {}) => {
    const n = Math.round((o.count ?? 70) * (o.power ?? 1)), R = rng(o.seed ?? 11), c1 = rgb(o.color || 'accent'), c2 = rgb(o.color2 || 'accent2');
    const P = Array.from({ length: n }, () => ({ x: R(), sp: lerp(40, 130, R()), amp: lerp(8, 40, R()), fr: lerp(0.5, 1.6, R()), ph: R() * TAU, L: lerp(3, 7, R()), off: R() * 7, r: lerp(1.5, 3.8, R()), c: R() < 0.65 ? 0 : 1, fl: lerp(4, 11, R()) }));
    add(o, 'under', null, (c, t, d) => {
      const E = env(t, d), u = U();
      for (const p of P) {
        const a = (t + p.off) % p.L, k = a / p.L, col = p.c ? c2 : c1;
        const x = px.x((o.x ?? 0) + p.x * (o.w ?? 100)) + Math.sin(a * p.fr + p.ph) * p.amp * u, y = px.y(o.y ?? 106) - p.sp * a * (o.rise ?? 1) * u;
        const al = Math.pow(Math.sin(Math.PI * k), 1.3) * (0.6 + 0.4 * Math.sin(t * p.fl + p.ph)) * E * 0.9;
        c.fillStyle = rgba(col, al * 0.22); c.beginPath(); c.arc(x, y, p.r * 3.6 * u, 0, TAU); c.fill();
        c.fillStyle = rgba(col, al); c.beginPath(); c.arc(x, y, p.r * u, 0, TAU); c.fill();
      }
    });
  };
  V.dust = (o = {}) => {
    const n = Math.round((o.count ?? 60) * (o.power ?? 1)), R = rng(o.seed ?? 5), col = rgb(o.color || 'text');
    const P = Array.from({ length: n }, () => ({ x: R(), y: R(), r: lerp(1.5, 6, R() ** 2), sp: lerp(6, 28, R()), ph: R() * TAU, bob: lerp(6, 24, R()), a: lerp(0.05, 0.2, R()), tw: lerp(0.4, 1.2, R()) }));
    add(o, 'under', null, (c, t, d) => {
      const E = env(t, d, 1.2, 1.2), u = U(), span = HR.W + 80 * u;
      for (const p of P) {
        const x = ((p.x * span + p.sp * u * t) % span) - 40 * u, y = p.y * HR.H + Math.sin(t * p.tw + p.ph) * p.bob * u;
        const al = p.a * E * (0.7 + 0.3 * Math.sin(t * p.tw * 2 + p.ph));
        c.fillStyle = rgba(col, al * 0.5); c.beginPath(); c.arc(x, y, p.r * 3 * u, 0, TAU); c.fill();
        c.fillStyle = rgba(col, al); c.beginPath(); c.arc(x, y, p.r * u, 0, TAU); c.fill();
      }
    });
  };
  V.lightLeak = (o = {}) => {
    const col = rgb(o.color || 'accent'), col2 = rgb(o.color2 || 'accent2'), pw = o.power ?? 1;
    add(o, 'under', o.dur ?? Math.min(5, Math.max(1.5, HR.duration - (+o.at || 0))), (c, t, d) => {
      const k = t / d, e = Math.pow(Math.sin(Math.PI * clamp(k)), 1.2) * pw, cx = lerp(-0.25, 1.25, k) * HR.W, cy = px.y(o.y ?? 35), r = 0.6 * HR.W;
      [[col, 0, 0.42], [col2, -0.12 * HR.W, 0.28]].forEach(([cl, dx, a]) => {
        c.save(); c.translate(cx + dx, cy); c.rotate(-0.35); c.scale(1, 0.38);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(cl, a * e)); g.addColorStop(0.5, rgba(cl, a * 0.35 * e)); g.addColorStop(1, rgba(cl, 0));
        c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
      });
    }, ['whoosh', 0, 0.2]);
  };
  V.glow = (o = {}) => {
    const col = rgb(o.color || 'accent'), pw = o.power ?? 1;
    add(o, 'under', null, (c, t, d) => {
      const e = env(t, d, 0.7, 0.9) * pw, r = px.w(o.r ?? 30) * (1 + 0.06 * Math.sin(t * TAU * 0.5)), x = px.x(o.x ?? 50), y = px.y(o.y ?? 50);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 0.5 * e)); g.addColorStop(0.45, rgba(col, 0.18 * e)); g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    });
  };

  /* ================= moments ================= */
  V.burst = (o = {}) => {
    const n = Math.round((o.count ?? 46) * (o.power ?? 1)), R = rng(o.seed ?? 3), c1 = rgb(o.color || 'accent2'), c2 = rgb(o.color2 || 'text'), sp = o.speed ?? 1, g = (o.gravity ?? 1) * 500;
    const P = Array.from({ length: n }, () => ({ a: R() * TAU, v: lerp(260, 1100, Math.pow(R(), 0.7)) * sp, life: lerp(0.55, 1.2, R()), w: lerp(1.5, 4, R()), c: R() < 0.35 }));
    const pos = (p, t, x, y, u) => { const kd = 3.2, dist = p.v * u * (1 - Math.exp(-kd * t)) / kd; return [x + Math.cos(p.a) * dist, y + Math.sin(p.a) * dist + 0.5 * g * u * t * t]; };
    add(o, 'over', 1.4, (c, t) => {
      const u = U(), x = px.x(o.x ?? 50), y = px.y(o.y ?? 50);
      if (t < 0.25) { const r = lerp(60, 320, easeOut(t / 0.25)) * u, a = (1 - t / 0.25) * 0.7 * (o.power ?? 1), gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c1, a)); gr.addColorStop(1, rgba(c1, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (const p of P) {
        if (t > p.life) continue; const k = t / p.life, h = pos(p, t, x, y, u), tl = pos(p, Math.max(0, t - 0.05), x, y, u);
        c.strokeStyle = rgba(p.c ? c2 : c1, Math.pow(1 - k, 1.2)); c.lineWidth = Math.max(0.5, p.w * (1 - k) * u); c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(h[0], h[1]); c.stroke();
      }
    }, ['impact', 0, 0.5]);
  };
  V.shockwave = (o = {}) => {
    const col = rgb(o.color || 'accent'), d = o.dur ?? 0.9, pw = o.power ?? 1;
    add(o, 'over', d + 0.3, (c, t) => {
      const u = U(), x = px.x(o.x ?? 50), y = px.y(o.y ?? 50);
      [0, 0.14].forEach((delay, j) => { const tj = t - delay; if (tj < 0 || tj > d) return; const k = tj / d; c.strokeStyle = rgba(col, Math.pow(1 - k, 1.6) * pw * (j ? 0.6 : 1)); c.lineWidth = lerp(16, 2, k) * u; c.beginPath(); c.arc(x, y, px.w(o.r ?? 22) * easeOut(k), 0, TAU); c.stroke(); });
    }, ['impact', 0, 0.4]);
  };
  V.slash = (o = {}) => {
    const col = rgb(o.color || 'accent'), core = rgb(o.color2 || 'text'), pw = o.power ?? 1;
    add(o, 'over', 0.9, (c, t) => {
      const u = U(), A = [px.x(o.x ?? 20), px.y(o.y ?? 30)], B = [px.x(o.x2 ?? 80), px.y(o.y2 ?? 70)], len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      const nx = -(B[1] - A[1]) / len, ny = (B[0] - A[0]) / len, C = [(A[0] + B[0]) / 2 + nx * len * (o.curve ?? 0.12), (A[1] + B[1]) / 2 + ny * len * (o.curve ?? 0.12)];
      const Q = (s) => { const m = 1 - s; return [m * m * A[0] + 2 * m * s * C[0] + s * s * B[0], m * m * A[1] + 2 * m * s * C[1] + s * s * B[1]]; };
      const head = easeOut(t / 0.16), tail = easeOut((t - 0.08) / 0.4), al = (1 - clamp((t - 0.3) / 0.4)) * pw; if (head - tail < 0.002 || al <= 0) return;
      const N = 28, L = [], Rr = [], Lc = [], Rc = []; const w = (o.width ?? 34) * u;
      for (let i = 0; i <= N; i++) { const s = lerp(tail, head, i / N), p = Q(s), q = Q(Math.min(1, s + 0.01)), tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1, px_ = -ty / tl, py_ = tx / tl, ww = w * Math.pow(Math.sin(Math.PI * (i / N)), 0.8);
        L.push([p[0] + px_ * ww / 2, p[1] + py_ * ww / 2]); Rr.push([p[0] - px_ * ww / 2, p[1] - py_ * ww / 2]); Lc.push([p[0] + px_ * ww / 7, p[1] + py_ * ww / 7]); Rc.push([p[0] - px_ * ww / 7, p[1] - py_ * ww / 7]); }
      const poly = (a, b, fill) => { c.fillStyle = fill; c.beginPath(); a.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); b.slice().reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); };
      poly(L, Rr, rgba(col, 0.85 * al)); poly(Lc, Rc, rgba(core, 0.95 * al));
    }, ['whoosh', 0, 0.45]);
  };
  V.speedlines = (o = {}) => {
    const col = rgb(o.color || 'text'), n = Math.round((o.count ?? 70) * (o.power ?? 1)), seed = o.seed ?? 8;
    add(o, 'over', o.dur ?? 1.2, (c, t, d) => {
      const u = U(), E = env(t, d, 0.15, 0.35), step = Math.floor(t * 14), diag = Math.hypot(HR.W, HR.H);
      if (o.mode === 'linear') {
        c.translate(HR.W / 2, HR.H / 2); c.rotate(((o.angle ?? 0) * Math.PI) / 180);
        for (let i = 0; i < n; i++) { const len = lerp(160, 520, hash(seed, i, 1)) * u, sp = lerp(1400, 3000, hash(seed, i, 2)) * u, y = (hash(seed, i, 3) - 0.5) * diag, span = diag + len, x = ((hash(seed, i, 4) * span + sp * t) % span) - span / 2;
          c.strokeStyle = rgba(col, 0.35 * E); c.lineWidth = lerp(2, 5, hash(seed, i, 5)) * u; c.beginPath(); c.moveTo(x - len, y); c.lineTo(x, y); c.stroke(); }
        return;
      }
      const cx = px.x(o.x ?? 50), cy = px.y(o.y ?? 50), R0 = (o.inner ?? 0.28) * Math.min(HR.W, HR.H);
      c.fillStyle = rgba(col, 0.38 * E);
      for (let i = 0; i < n; i++) { // manga focus lines: thin at the inner end, widening outwards, re-jittered 14×/s
        const a = hash(seed, i, 0) * TAU, r0 = R0 * (1 + hash(seed, i, 10 + step) * 0.5), r1 = diag * (0.6 + hash(seed, i, 100 + step) * 0.5), hw = lerp(0.004, 0.012, hash(seed, i, 1));
        c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a - hw) * r1, cy + Math.sin(a - hw) * r1); c.lineTo(cx + Math.cos(a + hw) * r1, cy + Math.sin(a + hw) * r1); c.closePath(); c.fill();
      }
    });
  };
  V.arc = (o = {}) => {
    const col = rgb(o.color || 'accent'), core = rgb(o.color2 || 'text'), seed = o.seed ?? 2, pw = o.power ?? 1;
    add(o, 'over', o.dur ?? 0.9, (c, t, d) => {
      const u = U(), A = [px.x(o.x ?? 25), px.y(o.y ?? 60)], B = [px.x(o.x2 ?? 75), px.y(o.y2 ?? 40)], len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / len, ny = (B[0] - A[0]) / len;
      const step = Math.floor(t * 18), SEG = 16, amp = (o.amp ?? 2.2) * HR.W / 100, flick = 0.6 + 0.4 * hash(seed, step, 99), E = env(t, d, 0.06, 0.25) * flick * pw, pts = [];
      for (let i = 0; i <= SEG; i++) { const s = i / SEG, off = (hash(seed, step, i) - 0.5) * 2 * amp * Math.sin(Math.PI * s); pts.push([lerp(A[0], B[0], s) + nx * off, lerp(A[1], B[1], s) + ny * off]); }
      [[16, col, 0.18], [6, col, 0.45], [2, core, 0.95]].forEach(([w, cl, a]) => { c.strokeStyle = rgba(cl, a * E); c.lineWidth = w * u; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); });
    }, ['tick', 0, 0.4]);
  };

  /* ================= presets & config ================= */
  V.presets = {
    'ember-drift': (d) => [{ type: 'embers' }, { type: 'lightLeak', at: 0.4, dur: Math.min(6, d - 0.8), color: 'accent' }],
    'dust-motes': () => [{ type: 'dust' }],
    impact: (d) => [{ type: 'burst', at: d * 0.3, x: 50, y: 50 }, { type: 'shockwave', at: d * 0.3, x: 50, y: 50 }, { type: 'speedlines', at: Math.max(0, d * 0.3 - 0.1), dur: 0.9 }],
    'power-surge': (d) => [{ type: 'glow', at: d * 0.2, x: 50, y: 50, color: 'accent' }, { type: 'arc', at: d * 0.3, x: 30, y: 60, x2: 70, y2: 40, dur: 1.2 }, { type: 'arc', at: d * 0.3 + 0.3, x: 70, y: 65, x2: 35, y2: 30, dur: 1.2, seed: 4 }, { type: 'embers', count: 40 }],
    mystery: (d) => [{ type: 'dust', color: 'text' }, { type: 'lightLeak', at: d * 0.35, dur: 4, color: 'accent2' }],
    'slash-reveal': (d) => [{ type: 'slash', at: d * 0.25 }, { type: 'burst', at: d * 0.25 + 0.12, x: 80, y: 70, count: 30 }],
  };
  V.types = ['embers', 'dust', 'lightLeak', 'glow', 'burst', 'shockwave', 'slash', 'speedlines', 'arc'];
  /* cfg.vfxPreset + cfg.vfx[] → effects. Form values arrive as strings / blanks, so clean them first. */
  V.apply = (cfg) => {
    const list = [];
    if (typeof cfg.vfxPreset === 'string' && V.presets[cfg.vfxPreset]) list.push(...V.presets[cfg.vfxPreset](HR.duration));
    if (Array.isArray(cfg.vfx)) list.push(...cfg.vfx);
    for (const e of list) {
      if (!e || !V.types.includes(e.type)) continue;
      const o = {}; for (const k in e) { const v = e[k]; if (k === 'type' || v === '' || v == null || v === 'default') continue; o[k] = typeof v === 'string' && v.trim() !== '' && !isNaN(+v) ? +v : v; }
      V[e.type](o);
    }
  };
})();
