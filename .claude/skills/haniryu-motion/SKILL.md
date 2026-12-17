---
name: haniryu-motion
description: Use for ANY work on this HaniRyu motion-graphics library — creating or editing a template, theme, 9:16 layout, sound cues, renderer or QA. Maps the generic motion skills (animation-principles, shot-composition, color-motion, motion-art-direction, beat-sync-editing, logo-animation, motion-background) onto this repo's engine and sets the house rules that win when they disagree.
version: 1.3.0
---

# HaniRyu motion library — house rules

Generic motion skills tell you *what good motion is*; this skill tells you *how it is done here*. When they conflict, **this skill wins**.

## Brand (do not "fix" it)
Dark charcoal + warm white + cinematic red (tension/theory) + muted gold (evidence/canon). Serif display (Playfair) + sans body (Inter), Hindi/Hinglish/English. Other skills warn against dark grounds with neon accents — ignore that here; the look is deliberate. One highlight per frame. Restraint over decoration (`motion-art-direction`: our personality is **premium/documentary**: slow settles, ≤ 3 % overshoot, nothing bouncy).

## Where things live
| Need | Place |
|---|---|
| Animation primitives, theme, aspect, cues | `_engine/engine.js` (`HR.fadeUp`, `HR.words`, `HR.mask`, `HR.grow`, `HR.draw`, `HR.drift`, `HR.cue`, `HR.alpha`, `HR.C.header`) |
| Static styling | `_engine/templates.css` (one class per element, selectors prefixed `#stage`) and `engine.css` |
| Colours / fonts | CSS variables from `01_Brand_Identity/Colors/palette.css` — **never hard-code a colour or font** |
| A template | `NN_Folder/<id>/template.js` (+ `manifest.json` entry; run `npm run build`) |
| Defaults | `settings.json` (fps 60, aspect, sound) |
| Sound | cues via `HR.cue(kind, t, gain)`; files in `13_Sound_Effects/` (`documentation/SOUND.md`) |
| Look & feel | `cfg.theme` (`documentation/THEMING.md`) |

## Mapping the generic numbers to `HR.ease`
| Generic skill says | Use here |
|---|---|
| enter `cubic-bezier(0.16,1,0.3,1)` | `HR.ease.out` (identical) |
| move / ease-in-out `(0.65,0,0.35,1)` | `HR.ease.io` (identical) |
| exit | `HR.ease.in`; ≤ 0.55 s (`HR.exit`) |
| ambient camera | `HR.ease.drift`, drift ≤ 6 % over the clip |
| spring / overshoot | avoid; if needed ≤ 2–3 %, e.g. the "?" badge |
| at most 2 easings per piece | keep to `out` + `io` (+ `in` for exits) |
| stagger 40–80 ms/item, group ≤ ~0.8 s | lists: `HR.sched` with ≤ 0.1 s steps; **words may run 0.07–0.14 s** (deliberate documentary pace, narration-synced) |
| entrance 300–500 ms (generic) | ours are slower on purpose: 0.8–1.4 s for hero text/structure, 0.6–0.9 s for list items |

## Composition & safe areas (shot-composition)
- **16:9 (1920×1080):** keep text inside **96 px left/right, 54 px top/bottom** (5 %). Margins used by templates: 80 px.
- **9:16 (1080×1920):** keep text and logos inside **x 65–1015, y 250–1555** (top 13 %, bottom 19 %, sides 6 %) so Shorts/Reels/TikTok UI never covers them. Backgrounds may bleed to the edge.
- **Enforced:** all 9 native 9:16 layouts now sit inside the safe area (text x 70–1010, y 262–1545; the brand chrome moves to y ≈ 1500). `node tools/qa.mjs` has a `safe` mode that fails if any text leaves it at 3 moments of the clip (`SAFE` in `tools/lib.mjs`; mark decorative giant glyphs with `data-deco`). The gallery's *Safe areas* box shows the red platform-UI zones for 9:16. Never add a vertical layout outside the safe area.
- Hierarchy: size > contrast > colour > position. One focal point per frame; ≥ 2 s of stillness at the end (see `documentation/ANIMATION_GUIDELINES.md`).
- 10 templates have native 9:16 (`portrait: 'native'`; the 9 originals + `source-panel`), 6 are fitted letterbox, the 6 thumbnails are 16:9 only. New templates should ship a native 9:16 layout (`#stage.portrait …` rules) from day one.

## Sound effects & copyright
13 cue kinds, several with variants (`13_Sound_Effects/sounds.json`, `documentation/SOUND.md`); place extras with `"sfx": [{kind, at}]`. Built-in effects are synthesised (`tools/make-sfx.mjs`) — original, nothing to license. **Real recordings only via `node tools/sound.mjs --import … --license … --source … --author …`** (writes the licence record into `13_Sound_Effects/sources.json`); never copy sounds/music from anime, games, films or other videos, never import a file whose licence you can't prove, and never claim a video is claim-proof — keep the licence proof and run `node tools/sound.mjs --check` and `--credits` before publishing. QA (`--modes sfx`) fails on missing records, clipped or silent files.

## VFX (`_engine/vfx.js`, `documentation/VFX.md`)
Nine effects (embers, dust, lightLeak, glow, burst, shockwave, slash, speedlines, arc) for any template via `vfxPreset` / `vfx[]` or `HR.vfx.*`. They are pure functions of `t` + a seed — **never** use `Math.random`, `Date`, `performance.now` or per-frame state in an effect (`node tools/qa.mjs --modes vfx` fails). Positions are % of the frame so 16:9 and 9:16 agree; colours come from the theme. House style: one moment-effect per narration beat, ambient effects at low power, nothing over a text-heavy beat, effect type matches the story beat (slash/burst = hit or reveal, arc/glow = power-up, dust/mystery = unanswered question, embers = loss/aftermath). VFX stay **off by default**: default renders must not change.

## Manga-style story edits (`16_Manga_Style`, `documentation/MANGA_STYLE.md`)
For narrated story videos use the device vocabulary there: frame-zoom / ink-bridge transitions, black beats after loud moments, manga montage for time-skips, cutouts with speech bubbles, kinetic text in four moods, hanging sign for a carried word. Rhythm: new idea every 3–10 s, never the same device twice in a row, voice always on top. SFX kinds `swipe flip pop thump stinger` are synthesised (original). No footage/art/sound of any reference video is ever reused.

## Channel rules the library enforces (see the master brief)
- **Canon / Interpretation / Opinion / Theory stay visibly apart.** Any template takes `"status": "canon|interpretation|opinion|theory"` (+ optional `statusLabel` in Hinglish, `statusPos`) and shows the shared badge; `HR.C.badge(kind)` for custom layouts. Theory is always red + dashed-feeling + "Not canon" wording; canon is gold + ✓. `theory-breakdown` draws its own permanent theory badge.
- **Evidence is shown, not invented.** `source-panel` puts the user's own panel/frame on screen with crop, push-in, spotlight and numbered callouts plus an always-visible *series · chapter · page* reference. Never generate art and present it as a source panel.
- **Thumbnails** (`15_Thumbnails`, category *Thumbnail*): 6 formats → `node tools/render.mjs thumbs --thumb` (1280×720 JPEG in `exports/thumbnails`). QA enforces ≤ 5 words of main text, main text ≥ 64 px, nothing under 30 px, nothing in the bottom-right duration-badge corner. Text complements the title (it never repeats it); one focal point; use a real panel/frame as the image.

## Colour (color-motion)
Palette = the CSS variables only. Translucency via `HR.alpha('text', .85)` / `color-mix`. Prefer `in oklch` for gradients and transitions between two *different* hues (`color-mix(in oklch, …)`); `in srgb` is only kept where it must match the brand pixel-for-pixel. Grain is 7 % (generic advice: 3–5 %; keep unless a template looks noisy). Masters: H.264 tagged Rec.709 (`render.mjs` does this); ProRes 4444 for alpha.

## Sound & beat sync (beat-sync-editing)
Every template must emit cues (automatic from helpers + explicit `HR.cue` for key moments). With a music bed, snap cue times to the grid: `frames_per_beat = 60/BPM × fps` (120 BPM @ 60 fps = 30 frames); cut/accent on beats, not between. Default cadence is one major event per 0.5–0.8 s at most. `node tools/qa.mjs --cues` must stay green.

## Logos & stings (logo-animation)
Reveal 0.8–2.5 s, one technique, never skew/squash the emblem, always end on a clean static frame. The emblem is generated in `HR.C.emblem` (placeholder — swap for the official logo). A logo-sting template does not exist yet; build it as `12_Transitions/logo-sting` with `portrait: 'native'` and a `chime` cue on the lock-up.

## Pictures that don't fill the frame
No black bars. Anything shown smaller than the frame (manga page, panel, screenshot, narrow clip) sits on a blurred, dimmed, enlarged copy of itself: `HR.blurFill(parent, src, {blur, dim})` in templates (source-panel: `blurFill`, `blurBackdrop`, on by default) and `node tools/blurfill.mjs <file> [--aspect 9:16]` for clips cut into the timeline. Documented in `VIDEO_EDITING_SETUP.md` §7a.

## Backgrounds (motion-background)
`HR.background` = base + glow + grid + vignette + grain; loops are slow (drift over the whole clip). Do not add particle/shader backgrounds without a reason; keep any new background ≤ 6 % motion and make it theme-aware (CSS variables).

## Definition of done for any template change
1. No hard-coded colours/fonts; static styles in CSS classes.
2. `npm run build` if `manifest.json` changed.
3. `node tools/qa.mjs` passes (default, stress, portrait, **safe area**, **theme-leak**, sound cues, **sound set + licence records**, **vfx determinism**; thumbnails: their own text rules).
4. Look at it: `node tools/render.mjs <id> --contact` and `--aspect 9:16 --contact` — check for collisions, clipping, holds, text under the safe areas.
5. Default (no theme) output must not change unless that is the intent — compare stills before/after.
6. Update `documentation/` when a flag, key or behaviour changes.
