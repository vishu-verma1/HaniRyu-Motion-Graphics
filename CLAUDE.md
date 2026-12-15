# HaniRyu Motion Graphics Library

Anime-documentary motion graphics: HTML/CSS/JS templates driven by a seekable timeline, rendered frame-exact by headless Chrome + ffmpeg. 22 templates (15 motion graphics + source panel + 6 thumbnails), themeable, 16:9 and 9:16, synced sound.

**New machine / missing tools?** Read `VIDEO_EDITING_SETUP.md` (tool list, versions, install + verify steps) before anything else.

**Read first:** `.claude/skills/haniryu-motion/SKILL.md` (house rules, safe areas, definition of done). The other skills in `.claude/skills/` are generic motion guidance (MIT, from iart-ai/motion-design-skills — see `THIRD_PARTY.md`); `haniryu-motion` wins on conflicts.

## Commands
- `npm install` once · `npm run build` (manifest, index files, gallery data) · `node tools/qa.mjs` (all checks; `--cues`, `--shots`, `--only <id>`, `--modes …`)
- `node tools/render.mjs thumbs --thumb` → 1280×720 thumbnails in `exports/thumbnails/`
- `node tools/render.mjs <id|all> --config x.json [--theme name] [--aspect 9:16] [--jobs 4 --fast] [--still T | --contact] [--no-sound]`
- Image/clip that doesn't fill the frame → blurred copy as background, never black bars: `node tools/blurfill.mjs <file> [--aspect 9:16]` (templates: `HR.blurFill`, source-panel does it by default).
- Gallery: open `gallery/index.html` in Chrome (no server).

## Docs
`documentation/` — TEMPLATES, EXPORT, WORKFLOW, ANIMATION_GUIDELINES, THEMING (theme, 9:16, fps), SOUND, VFX (9 seekable effects any template can use: `vfxPreset` / `vfx[]`, `HR.vfx.*`).
