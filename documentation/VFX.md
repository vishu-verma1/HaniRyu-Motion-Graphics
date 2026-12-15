# VFX

Nine seekable effects you can switch on in **any** template. They are drawn on a transparent canvas by `_engine/vfx.js`, use your theme colours, and are *pure functions of the clip time* — scrubbing, previews and renders show identical pixels (QA proves it: `node tools/qa.mjs --modes vfx`). **Off by default** — a template looks exactly as before until you ask for an effect.

## Use it
**Gallery:** pick a *VFX preset* or add rows under *VFX effects* at the bottom of the form (it is saved in the JSON).
**Config / CLI:**
```json
{ "vfxPreset": "impact",
  "vfx": [ { "type": "slash", "at": 3.2 }, { "type": "burst", "at": 3.3, "x": 60, "y": 50, "color": "accent" } ] }
```
`node tools/render.mjs power-comparison --config my.json` (works with `--aspect 9:16`, `--theme`, `--transparent`).
**In a template:** `HR.vfx.burst({ at: 3.2, x: 50, y: 45 })` inside `build()`.

Coordinates are **% of the frame** (x 0 = left, y 0 = top, so the same numbers work in 16:9 and 9:16); sizes (`r`) are % of the width; times are seconds. Every effect takes `at`, `dur` (blank = auto), `power` (intensity, 1 = normal), `seed` (different random pattern), `color` (`accent` red · `accent2` gold · `text` · `muted`, or any CSS colour), `layer` (`under`/`over`) and `sound:false` (silence its automatic cue).

| Effect | Looks like | Options | Layer · cue |
|---|---|---|---|
| `embers` | sparks rising | count, x/w (area), y (start), rise, color2 | under |
| `dust` | slow floating motes | count | under |
| `lightLeak` | soft light sweeping across | y, color, color2 | under · whoosh |
| `glow` | pulsing energy glow | x, y, r | under |
| `burst` | impact sparks + flash | x, y, count, speed, gravity | over · impact |
| `shockwave` | expanding rings | x, y, r | over · impact |
| `slash` | anime sword slash | x, y → x2, y2, curve, width | over · whoosh |
| `speedlines` | manga focus / speed lines | mode `radial`/`linear`, x, y, angle, inner | over |
| `arc` | crackling energy arc | x, y → x2, y2, amp | over · tick |

**Presets:** `ember-drift` (embers + light leak — atmosphere), `dust-motes`, `impact` (burst + shockwave + speed lines at 30 % of the clip), `power-surge` (glow + two arcs + embers), `mystery` (dust + slow gold light leak), `slash-reveal` (slash + burst).

*under* effects sit behind the template and are hidden in `--transparent` renders (they are part of the background); *over* effects stay in transparent renders, so you can lay slashes, bursts and arcs over your footage in the editor.

## Using it well (house style)
Restraint is the look: **at most one "moment" effect per narration beat** (a burst, slash or shockwave marks a reveal, a hit or a power-up — not decoration), ambient embers/dust at low power under calm sections, and nothing over a text-heavy beat (speed lines and arcs cover words). Match the effect to the story: `slash`/`burst` for impacts and reveals, `arc`/`glow` for power-ups, `mystery`/`dust` for unanswered questions, `embers` for loss or aftermath. Don't use VFX to make a recap look busier — it must support the explanation. Effects add sound cues automatically; check them with `node tools/qa.mjs --cues`.

## Add an effect
In `_engine/vfx.js` add `V.myEffect = (o = {}) => { …; add(o, 'over', defaultDuration, (ctx, t, dur) => { /* draw at time t, from t only */ }, ['impact', 0, .5]); }`, list it in `V.types` and the gallery option list (`HR.vfxFields` in `engine.js`). Rules: **no `Math.random`, `Date`, `performance.now` or state kept between frames** — derive everything from `t` and `rng(seed)` / `hash(seed, a, b)`; the QA determinism check fails otherwise.
