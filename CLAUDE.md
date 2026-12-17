# HaniRyu Motion Graphics Library

Anime-documentary motion graphics: HTML/CSS/JS templates driven by a seekable timeline, rendered frame-exact by headless Chrome + ffmpeg. 29 templates (15 motion graphics + source panel + 6 thumbnails + 7 manga-style), themeable, 16:9 and 9:16, synced sound.

**New machine / missing tools?** Read `VIDEO_EDITING_SETUP.md` (tool list, versions, install + verify steps) before anything else.

**Read first:** `.claude/skills/haniryu-motion/SKILL.md` (house rules, safe areas, definition of done). The other skills in `.claude/skills/` are generic motion guidance (MIT, from iart-ai/motion-design-skills — see `THIRD_PARTY.md`); `haniryu-motion` wins on conflicts.

## Commands
- `npm install` once · `npm run build` (manifest, index files, gallery data) · `node tools/qa.mjs` (all checks; `--cues`, `--shots`, `--only <id>`, `--modes …`)
- `node tools/render.mjs thumbs --thumb` → 1280×720 thumbnails in `exports/thumbnails/`
- `node tools/render.mjs <id|all> --config x.json [--theme name] [--aspect 9:16] [--jobs 4 --fast] [--still T | --contact] [--no-sound]`
- Cutout character (transparent PNG) → sticker outline baked: `node tools/sticker.mjs <cut.png>` (see `documentation/MANGA_STYLE.md`).
- Image/clip that doesn't fill the frame → blurred copy as background, never black bars: `node tools/blurfill.mjs <file> [--aspect 9:16]` (templates: `HR.blurFill`, source-panel does it by default).
- Gallery: open `gallery/index.html` in Chrome (no server).

## Docs
`documentation/` — MANGA_STYLE (story-edit devices, cutouts, speech bubbles, rhythm + sound rules), TEMPLATES, EXPORT, WORKFLOW, ANIMATION_GUIDELINES, THEMING (theme, 9:16, fps), SOUND, VFX (9 seekable effects any template can use: `vfxPreset` / `vfx[]`, `HR.vfx.*`).

## Video editing rules (voiceover videos)
- **No end screen.** Do not use the `end-screen` template: no HaniRyu logo/wordmark, closing headline, handle or "next video" card. Close on movie footage with only a red **Subscribe** button (text only, no icon).
- **No headline text over full-screen clips** (no kicker + title overlays on footage). Split-screen comparisons with labels are fine.
- **No small labels** above titles on cards ("Character File 01", "Part 02", chapter numbers and the like).
- No subtitles. On-screen text in Hinglish. Headings Helvetica, body Inter.
- No particle/snow backgrounds, no generic icons.
- Text / sign / frame scenes sit on a blurred manga image or film still, never plain black (black only for deliberate black beats).
- Voiceover loud; music and SFX well underneath.
