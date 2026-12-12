# Theming & formats

Every template can be restyled **without touching its code**. Anything you leave unset stays the HaniRyu brand look — an empty theme renders exactly like before.

## Theme keys (`"theme": { … }` in any config)
| key | what it changes | default |
|---|---|---|
| `bg` | theme colour (background; cards follow automatically) | `#0b0b0c` |
| `accent` | graphic colour — rules, emphasis, tension, theory | `#c8232c` |
| `accent2` | second graphic colour — evidence, canon, key details | `#b89b5e` |
| `text` | primary text | `#efe9df` |
| `muted` | secondary text | `#8d8a84` |
| `panel` | card colour (optional; derived from `bg` if omitted) | `#151517` |
| `fontDisplay` / `fontBody` | font family: `HR Display`, `HR Body`, or any font installed on the machine | Playfair / Inter |
| `fontDisplayFile` / `fontBodyFile` | path (relative to the library root) or `data:` URL of a .ttf/.otf/.woff2; wins over the family name | – |

Devanagari glyphs automatically fall back to the bundled Noto fonts when your font lacks them.

## Ways to use it
* **Gallery:** *Look & feel — theme* at the top of the right panel: presets, colour pickers, font pickers, per-colour ↺ default. The theme and the format switch stay when you change template and are saved in *Download config.json*.
* **CLI:** `node tools/render.mjs chapter-card --theme cyan-noir` (themes live in `themes/*.json`; `--list-themes`). Config values override the named theme.
* **Config:** `{ "template": "chapter-card", "theme": { "accent": "#19b5c8", "fontDisplay": "Georgia" } }`

Add your own preset by dropping a JSON file in `themes/` and running `npm run samples` (bundles it into the gallery).

## For template authors
Never hard-code a colour or font in a template. Use the CSS variables (`var(--red)`, `var(--gold)`, `var(--text)`, `var(--bg)`, `var(--font-display)` …), the derived ones in `palette.css` (`--line`, `--text-soft`, `--red-soft` …), or `HR.alpha('text', .85)` for translucent versions. `node tools/qa.mjs` has a *theme* mode that fails if any brand colour is still painted under a wild theme.
Static styling goes in `_engine/templates.css` (class per element); inline styles are only for geometry computed from data.

## 9:16 vertical
Set `"aspect": "9:16"` in the config, `--aspect 9:16` on the CLI, or *Format* in the gallery → 1080 × 1920.
* **Native layouts (9):** character-intro, arc-intro, event-breakdown, theory-breakdown, chapter-card, section-transition, dialogue-highlight, takeaway-card, end-screen.
* **Fitted (6):** story-timeline, relationship-map, power-comparison, mystery-board, foreshadowing, canon-vs-theory are built on landscape coordinates, so the 16:9 layout is scaled to the frame width and centred (background fills the rest; `"portraitAlign": "top"` pins it to the top). Readable for big titles, small for dense text — design a native layout before using them for Shorts.
**Safe area (Shorts / Reels / TikTok):** text and logos stay inside x 65–1015, y 250–1555 (the app's title, buttons and caption cover the rest). All native layouts follow it; `node tools/qa.mjs --modes safe` fails if one doesn't, and the gallery's *Safe areas* box shows the covered zones in red for 9:16. The brand chrome (`HR.C.chrome`) moves to y ≈ 1500 in vertical.
Add a native layout by setting `portrait: 'native'` in the template and adding `#stage.portrait .your-class{…}` rules.

## Faster renders
`--jobs N` captures frames on N Chrome processes in parallel (default half your cores, output is bit-identical to a single job). `--fast` captures JPEG q95 instead of PNG for opaque exports. Example (150-frame clip, 8 cores): 28.7 s → 13.3 s (`--jobs 4`) → 9.5 s (`--jobs 4 --fast`).
