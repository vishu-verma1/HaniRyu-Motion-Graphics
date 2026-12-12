# Export guide

Requirements: Node 18+, ffmpeg, and Chrome/Chromium (auto-detected; set `CHROME_PATH` otherwise). Run `npm install` once in the library root (installs only `puppeteer-core`).

```
node tools/render.mjs <template-id|all> [options]
```

| Goal | Command | Output |
|---|---|---|
| Opaque video with HaniRyu background | `node tools/render.mjs chapter-card --config my.json` | `exports/final/<id>.mp4` (H.264, yuv420p, CRF 15, 1080p30) |
| Overlay with alpha, small file | `… --transparent --format webm` | `exports/transparent/<id>.webm` (VP9 + alpha) |
| Overlay with alpha for Premiere / Resolve / FCP | `… --transparent --format prores` | `exports/transparent/<id>.mov` (ProRes 4444 + alpha) |
| PNG sequence with alpha | `… --transparent --format png` | `exports/transparent/<id>/<id>_0000.png …` |
| One still frame | `… --still 5` | `exports/previews/<id>_t5.png` |
| 6-frame contact sheet | `… --contact` | `exports/previews/<id>_contact.png` |
| YouTube thumbnail | `node tools/render.mjs thumb-hero --config my.json --thumb` (or `thumbs --thumb` for all six) | `exports/thumbnails/<id>.jpg` — 1280×720, JPEG q92 (well under YouTube's 2 MB; `--format png` for PNG) |
| Different length / fps | `… --duration 10 --fps 30` | all timings re-flow to the new duration |

`--config my.json` holds only the fields you change (download it from the gallery's JSON tab). `--out name` sets the output name.

## Transparency — what it does and its limits
* `--transparent` removes the background layers (dark base, grid, vignette, grain, background image). Panels, cards and text keep their own fills, so **overlays that need to be readable over footage should be used with their own panels** (cards, theory, canon-vs-theory, timeline all are).
* **Section transition** keeps its dark curtain on purpose — with alpha it becomes a real wipe: transparent → curtain wipes in → holds the title → wipes out → transparent.
* **WebM (VP9 alpha)** is tiny and plays in browsers/OBS/DaVinci Resolve (Linux); **Premiere Pro and Final Cut do not import WebM alpha** — use ProRes 4444 (`.mov`) there. ProRes 4444 files are large (~15–20 MB/s); render them only for the clips you need.
* Check disk space: a long ProRes export can reach hundreds of MB.
* H.264 MP4 cannot carry alpha (format limitation) — alpha = WebM / ProRes / PNG sequence.

## Colour
Renders are sRGB/Rec.709 tagged. In DaVinci Resolve use "Rec.709 gamma 2.4" or "sRGB" input transform for the clip if blacks look lifted.
