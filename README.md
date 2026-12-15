# HaniRyu Motion Graphics Library

Reusable anime-documentary motion graphics for **HaniRyu (@haniryuyt)** — 22 templates (15 motion graphics, a source-panel evidence template and 6 YouTube thumbnail formats), a VFX layer (embers, slash, burst, shockwave, arcs, speed lines… on any template), one design system, a live gallery, and a one-command renderer, themeable colours/fonts and a 9:16 mode.
1920 × 1080 · 60 fps (set in settings.json) · editable text/images/colours/duration · MP4 with background or transparent WebM / ProRes 4444 overlays · Hindi, Hinglish and English.

## Start here
1. **Browse & edit:** open `gallery/index.html` in Chrome (no server needed). Pick a template → edit in the right panel → *Download config.json*.
2. **Render:** `npm install` once, then
   `node tools/render.mjs character-intro --config samples/sample-character-intro.json`
   → `exports/final/character-intro.mp4`. Transparent overlay: add `--transparent --format webm` (or `prores`).
3. Drop the clip into your editor. Full details: `documentation/EXPORT.md`, `documentation/WORKFLOW.md`.

## What's inside (follows your folder structure)
```
HaniRyu_Motion_Graphics/
├── 01_Brand_Identity/      Colors/ (palette.css, .json) · Fonts/ (bundled, OFL) · Logo/ · design-system.html/.png
├── 02_Character_Graphics/  character-intro
├── 03_Power_Comparison/    power-comparison
├── 04_Mystery_Evidence_Board/ mystery-board
├── 05_Story_Timelines/     story-timeline · event-breakdown
├── 06_Relationship_Maps/   relationship-map
├── 07_World_Maps/          arc-intro   (arc / location introduction)
├── 08_Foreshadowing/       foreshadowing
├── 09_Theory_Breakdowns/   theory-breakdown · canon-vs-theory
├── 10_Chapter_Graphics/    chapter-card
├── 11_Text_And_Hook_Cards/ dialogue-highlight · takeaway-card · end-screen
├── 12_Transitions/         section-transition
├── 13_Sound_Effects/       5 synthesised SFX
├── _engine/                engine.css · engine.js (shared runtime & components)
├── gallery/                index.html — preview, edit, test
├── samples/                3 fictional demos (+ more configs you save)
├── assets/                 placeholders/ · textures/ · backgrounds/ ← put your licensed images here
├── tools/                  render.mjs · qa.mjs · make-*.mjs
├── exports/                final/ · transparent/ · previews/
└── settings.json           fps · aspect · sound defaults
└── documentation/          TEMPLATES · EXPORT · WORKFLOW · ANIMATION_GUIDELINES · SOUND
```

## New: themes, 9:16, faster renders
* **Theme** any template (font, text colour, graphic colour, background) — default stays the HaniRyu look: `--theme cyan-noir` or the *Look & feel* panel in the gallery. See `documentation/THEMING.md`.
* **9:16 vertical:** `--aspect 9:16` (9 templates have native vertical layouts, 6 are fitted).
* **Sound baked in:** every template emits sound cues; renders get a synced SFX track (+ optional music bed) — `--no-sound`, `--music`, gallery *Sound* preview. See `documentation/SOUND.md`.
* **Parallel capture:** `--jobs 4 [--fast]`, ~2–3× faster.
* **Shared tooling:** `tools/lib.mjs` (manifest, Chrome discovery); `manifest.json` is the source of truth — run `npm run build` after editing it.

## Why this technology
Checked first: Node 20, ffmpeg 4.4 (x264, ProRes, VP9-alpha), Chrome 151 were present; After Effects and Remix/Remotion were not (and the drive has ~1.5 GB free, so a 300 MB+ toolchain was a poor fit).
Every template is plain HTML/CSS/JS driven by a **seekable timeline** (Web Animations API): the gallery plays it live, the renderer steps it frame-by-frame in headless Chrome and pipes frames to ffmpeg — so output is exactly what you previewed, free of dropped frames. Only dependency: `puppeteer-core`.

## Design system (summary)
Charcoal `#0B0B0C` · panel `#151517` · warm white `#EFE9DF` · muted `#8D8A84` · **red `#C8232C`** (tension, theory) · **gold `#B89B5E`** (evidence, canon).
Fonts: *HR Display* = Playfair Display + Noto Serif Devanagari; *HR Body* = Inter + Noto Sans Devanagari (all SIL OFL, bundled). See `01_Brand_Identity/design-system.png` and `documentation/ANIMATION_GUIDELINES.md`.

## The three polished samples (fictional data — not canon)
`exports/final/sample-character-intro.mp4` · `sample-mystery-board.mp4` · `sample-power-comparison.mp4` (configs in `samples/`).

## Using your own images
Put files under `assets/` (e.g. `assets/ep12/frame.png`) and reference `assets/ep12/frame.png` in the config, or use *Upload* in the gallery. Only use artwork you own or have permission to use; the library ships neutral placeholders only.

## Quality control
`node tools/qa.mjs` loads all 22 templates with defaults and with stress text (long Hindi + English) and checks console errors, text leaving the frame, 9:16 layouts, the vertical safe area (Shorts/Reels UI), theme leaks (hard-coded colours), sound cues the thumbnail rules (≤ 5 words, readable size, clear of the duration badge) and VFX determinism (same time ⇒ same pixels). Last run: all passed. Contact sheets of every template are in `exports/previews/`.

## Known limitations
* Logo is a working mark generated in code — swap `HR.C.emblem` for your official one.
* MP4 cannot hold alpha; WebM alpha does not import into Premiere/Final Cut (use ProRes 4444 there).
* Foreshadowing zoom and scene frames assume 16:9 source images.
* The built-in sounds are simple synthesised placeholders — swap the files in `13_Sound_Effects/` for your own library.
