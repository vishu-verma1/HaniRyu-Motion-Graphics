# Template reference

Every template lives at `<NN_Folder>/<template-id>/` with `index.html` (shell), `template.js` (defaults + editable fields + layout/animation). All text accepts Hindi (Devanagari), Hinglish and English.
Common fields on every template: `duration` (seconds — all timings re-flow), `backgroundImage` (optional), `branding` (HaniRyu logo footer on/off).
Text helper: wrap words in `*asterisks*` to emphasise them (quote, takeaway, event/theory text where noted).
Image paths are relative to the library root (`assets/…`), or an absolute path/URL/data-URI.

| # | Template | Folder | Duration | Use it when | Key fields |
|---|---|---|---|---|---|
| 1 | `character-intro` | 02_Character_Graphics | 8 s | First appearance of a character | name, altName, role, description, facts[≤4], image, imagePosition, side(left/right), ghost |
| 2 | `story-timeline` | 05_Story_Timelines | 12 s | Chronology of events | title, events[2–8]{date,title,text,key,at} |
| 3 | `relationship-map` | 06_Relationship_Maps | 12 s | Who relates to whom | nodes[≤8]{id,name,role,image,x,y,hub}, edges[≤12]{from,to,label,type,arrow}, focusNode, focusEdge, focusAt |
| 4 | `arc-intro` | 07_World_Maps | 8 s | Opening an arc / location | kicker, title, subtitle, description, meta[], backgroundImage, bars |
| 5 | `event-breakdown` | 05_Story_Timelines | 12 s | Dissect one scene | title, sceneImage, sceneRef, focusPoint, explanation, points[≤5]{text,key,at} |
| 6 | `power-comparison` | 03_Power_Comparison | 11 s | Compare 2–3 characters/abilities | contenders[2–3], categories[≤6]{label,values[0-100|null]}, style(bars/tiers), showValues, verdict, disclaimer |
| 7 | `mystery-board` | 04_Mystery_Evidence_Board | 14 s | Theory videos, clue boards | question, clues[≤8]{id,tag,title,text,x,y,rot,image,unknown,note}, links[]{from,to}, highlight, highlightAt |
| 8 | `foreshadowing` | 08_Foreshadowing | 11 s | "This detail matters later" | sceneImage (16:9), region{x,y,w,h in %}, explanation, evidenceLabel, payoff |
| 9 | `theory-breakdown` | 09_Theory_Breakdowns | 15 s | Full theory argument | theory, evidence[≤4], counter[≤3], possibility, confidence(speculative/plausible/likely), badge |
| 10 | `canon-vs-theory` | 09_Theory_Breakdowns | 12 s | Separate fact from interpretation | rows[≤4]{canon,source,theory,at}, labels, footer |
| 11 | `chapter-card` | 10_Chapter_Graphics | 5 s | Open a section | label, number, total, title, subtitle |
| 12 | `section-transition` | 12_Transitions | 3.4 s | Between major sections | label, title, subtitle |
| 13 | `dialogue-highlight` | 11_Text_And_Hook_Cards | 8 s | Show an important line | quote (`*emphasis*`), speaker, role, source, paraphrased, image |
| 14 | `takeaway-card` | 11_Text_And_Hook_Cards | 6 s | One conclusion | label, index, statement (`*emphasis*`), support |
| 15 | `end-screen` | 11_Text_And_Hook_Cards | 20 s | Last 20 s of the video | headline, subline, handle, clickAt, relatedLabel, relatedTitle, slotImage |
| 16 | `source-panel` | 14_Source_Panels | 12 s | Show a manga panel / anime frame as evidence | image, series, chapter, page, crop{x,y,w,h %}, pullBack, blurFill, blurBackdrop, marks[≤5]{at,x,y,w,h (% of image),label,text,zoom}, status(canon) |
| 17–22 | `thumb-hero` `thumb-compare` `thumb-collage` `thumb-board` `thumb-diagram` `thumb-text` | 15_Thumbnails | 2 s (still) | YouTube thumbnails (render with `--thumb`) | text (2–4 words, `*accent*`), tag, image(s) / nameA·nameB·vs / nodes[]{label,hl} |
| 23 | `manga-montage` | 16_Manga_Style | 6 s | A time-skip / "everything at once" beat | images[≤14]{image}, step, mono, flash[]{text,at}, endBlack |
| 24 | `ink-bridge` | 16_Manga_Style | 4.4 s | Bridge between sections (picture → silhouette → black) | image, mode(out/in), focus, invert |
| 25 | `black-beat` | 16_Manga_Style | 2 s | A breath of black after a loud beat | text (optional), sound(none/heartbeat/drone/thump) |
| 26 | `kinetic-text` | 16_Manga_Style | 7 s | Narration-synced text in four moods | lines[≤6]{text,style(calm/whisper/glow/threat),at,until}, stack |
| 27 | `hanging-sign` | 16_Manga_Style | 5 s | A word carried in on a swinging sign | text (`*red*`), sub, width |
| 28 | `frame-zoom` | 16_Manga_Style | 4.2 s | Transition: framed picture → next → fills the screen | image, next |
| 29 | `cutout-stage` | 16_Manga_Style | 7 s | A PNG cutout character talks in manga bubbles | backgroundImage, cutout, cutX, cutH, from, card, bubbles[≤5]{text,at,until,tail,shout} |

The 16_Manga_Style family is described in `MANGA_STYLE.md` (devices, rhythm rules, sound language, cutouts). Helper `HR.manga.bubble` and `tools/sticker.mjs` are documented there.

## Extra sound cues on any template
`"sfx": [{ "kind": "heartbeat", "at": 6.2 }]` — place any of the 18 cue kinds (see `SOUND.md`) at a time. Also in the gallery form.

## VFX on any template
Every template accepts `vfxPreset` and `vfx[]` (off by default) — see `VFX.md`. Example: `"vfxPreset": "impact"` adds a burst, shockwave and speed lines at 30 % of the clip.

## Claim labels — Canon · Interpretation · Opinion · Theory
Every template (except the two that draw their own) accepts three optional keys, also shown in the gallery form:
`"status": "canon" | "interpretation" | "opinion" | "theory"` (default: none = the template looks as before), `"statusLabel": "…"` (custom text, e.g. Hinglish), `"statusPos": "tr" | "tl" | "br" | "bl"`.
Colours follow the brand: canon = gold ✓, interpretation = white 👁, opinion = muted dashed, theory = red `?` "Not canon". In 9:16 the badge sits inside the safe area. Build your own with `HR.C.badge(kind)`. `source-panel` defaults to *canon*; `theory-breakdown` always shows its own theory badge.

## Source panel — how to use it
Use only art you own or are allowed to use. Put the panel in `assets/…` and set `image`. Marks are rectangles in **% of the image** (x, y = top-left): `zoom:true` pushes the camera onto it, otherwise it is only highlighted. Leave `at` blank to spread marks across the clip, or set seconds to sync with your narration. `crop` sets the opening view; `pullBack` returns to it at the end. `series`/`chapter`/`page` build the always-visible source line (Part 3 of the brief: verify them).

## Thumbnails — rules baked in
2–4 words (QA fails above 5), main text ≥ 64 px at 1920 (the templates use 110–250 px), nothing in the bottom-right corner where YouTube draws the duration badge, one focal point. Pick the format by topic: **hero** (character analysis, candid moment, minimal), **compare** (power systems), **collage** (progression/reveal), **board** (mysteries, foreshadowing), **diagram** (how an ability works, theories), **text** (quick facts). The text should add curiosity to the title, not repeat it. Use real panels/frames as images — never generated art presented as source material.

## Content-integrity notes
* **Power comparison** never invents numbers: values are yours, `null` = *Unknown* (striped bar), numbers are hidden unless `showValues` is true, and a disclaimer line is shown. Use `tiers` for opinion-based rankings.
* **Theory** graphics are permanently marked (red, dashed, `?`, "Not canon" footer). **Canon** uses gold, solid, ✓ and a `source` reference.
* **Dialogue** has a `paraphrased` flag; quote only lines you are permitted to quote.
* Sample data (`samples/*.json`) is fictional and labelled so; defaults are neutral placeholders.

## Writing a new template
1. Copy any folder, rename it, add an entry to `manifest.json`, run `npm run build`.
2. In `template.js` call `HR.template({ id, name, defaults, fields, build })`. In `build({cfg, root, dur})` create elements with `HR.h`, animate with the helpers in `_engine/engine.js` (`fadeUp, mask, grow, draw, words, drift, exit`). Use `HR.sched(items, start, end)` to space sequential reveals.
3. Re-run `node tools/qa.mjs` — it stress-tests with long Hindi text.
