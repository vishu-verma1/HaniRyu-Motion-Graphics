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

## Content-integrity notes
* **Power comparison** never invents numbers: values are yours, `null` = *Unknown* (striped bar), numbers are hidden unless `showValues` is true, and a disclaimer line is shown. Use `tiers` for opinion-based rankings.
* **Theory** graphics are permanently marked (red, dashed, `?`, "Not canon" footer). **Canon** uses gold, solid, ✓ and a `source` reference.
* **Dialogue** has a `paraphrased` flag; quote only lines you are permitted to quote.
* Sample data (`samples/*.json`) is fictional and labelled so; defaults are neutral placeholders.

## Writing a new template
1. Copy any folder, rename it, add an entry to `manifest.js`, run `node tools/make-index.mjs`.
2. In `template.js` call `HR.template({ id, name, defaults, fields, build })`. In `build({cfg, root, dur})` create elements with `HR.h`, animate with the helpers in `_engine/engine.js` (`fadeUp, mask, grow, draw, words, drift, exit`). Use `HR.sched(items, start, end)` to space sequential reveals.
3. Re-run `node tools/qa.mjs` — it stress-tests with long Hindi text.
