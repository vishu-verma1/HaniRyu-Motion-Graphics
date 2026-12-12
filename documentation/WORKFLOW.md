# Adding graphics to a new video (workflow)

1. **Script pass** – while writing, mark moments that need graphics: character first appearance, timeline, theory, key evidence, chapter starts.
2. **Gather assets (legally)** – put screenshots/art you have permission to use in `assets/` (e.g. `assets/episode-12/frame-03.png`). Use 16:9 for scene images.
3. **Open the gallery** – double-click `gallery/index.html` (works from disk). Pick the template, choose "Default placeholders" or a sample, edit text in the right panel, upload your image, scrub the timeline, tick *Transparent* to preview over a checkerboard.
4. **Save the config** – JSON tab → *Download config.json* → save as `projects/<video-name>/<NN>-<template>.json` (any folder works).
5. **Render** – `node tools/render.mjs <template-id> --config projects/<video>/<file>.json --transparent --format webm` (or `prores` for Premiere).
   Batch: put several commands in a `render.sh` per video.
6. **Edit** – drop the clip on the track above the footage. Align the key beat: every template reaches its main read by ~⅓ of its duration and holds. Trim to the narration; or render again with `--duration`.
7. **Narration sync** – list items accept `at` (seconds) so points land on the words; re-render.
8. **Sound** – add `13_Sound_Effects` whoosh/tick/impact under the narration at −24 to −18 dB.
9. **Check** – confirm theory graphics carry the "Not canon" label; confirm every image is licensed/permitted.
10. **Archive** – keep the JSON configs. Re-rendering later (e.g. new language) is one command.

Suggested video skeleton: `chapter-card` → content templates → `section-transition` between parts → `takeaway-card` at the end of each part → `end-screen` for the last 20 s.
