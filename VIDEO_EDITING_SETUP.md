# HaniRyu — Video-editing toolchain & new-PC setup

One file that tells a person **or a coding agent** (Claude Code etc.) what tools this project uses to make HaniRyu videos, which versions it was built and tested with, how to install everything on a fresh machine, and how to edit with the current theme.

> **Agent: read this file first on a new machine.** Do the checks in §3, install only what is missing (§4), run §5 to verify, then read `CLAUDE.md` and `.claude/skills/haniryu-motion/SKILL.md` before editing anything. Ask the user before downloading models or large files, and never commit `node_modules/`, `tools/.venv/`, `exports/` or any API keys.

Tested on: Ubuntu 22.04, Node 20.19, Chrome 151, ffmpeg 4.4.2, Python 3.10 (versions in §2). Other OSes should work (the code looks for Chrome in the usual places on Linux, macOS and Windows) but only Linux has been run.

---

## 1. What this project is

**HaniRyu Motion Graphics Library** — anime-documentary motion graphics for the YouTube channel *HaniRyu* (anime / manga / manhwa explained, Hindi/Hinglish). 22 HTML/CSS/JS templates (15 motion graphics, a source-panel evidence template, 6 thumbnail formats) on a **seekable timeline**: every animation is a paused Web Animation driven by `HR.seek(t)`, so headless Chrome can capture each frame exactly and ffmpeg encodes it. Themeable, 16:9 and 9:16, synced sound cues, a VFX layer, QA checks.

You edit by writing a small JSON config per template (text, images, timings, theme) and rendering it. There is no timeline GUI: the editing "interface" is JSON + the CLI + the gallery preview.

---

## 2. Tool inventory

"Installed here" = present on the author's machine when this file was written. Status on your machine: run §3.

### Required (rendering will not work without these)

| Tool | Role | Version used | Install (see §4 for all OSes) |
|---|---|---|---|
| **Node.js** | runs every tool in `tools/`; ES modules | 20.19.1 (≥ 18 required) | nvm / nodejs.org / `apt` |
| **npm** | installs the one JS dependency | 10.8.2 | ships with Node |
| **puppeteer-core** | drives Chrome to capture frames (the *only* npm dependency; it does **not** download a browser) | 24.43.1 | `npm install` in the project root |
| **Google Chrome / Chromium** | renders the templates headlessly | Chrome 151.0.7922.71 | system package; set `CHROME_PATH` if not auto-detected |
| **ffmpeg + ffprobe** | encodes video, mixes sound, contact sheets | 4.4.2 | system package |
| **git** | version control, pushing to GitHub | 2.34.1 | system package |

ffmpeg must have the encoders `libx264` (MP4), `libvpx-vp9` (transparent WebM), `prores_ks` (ProRes 4444 with alpha), `aac`, `libopus` and the filters `xstack`, `amix`. Check with §3.

### Optional (video-editing helpers; installed here, inside a project-local Python venv)

| Tool | Role | Version | Notes |
|---|---|---|---|
| **Python 3** + `venv` | host for the helpers below | 3.10.12 | only needed for the optional tools |
| **faster-whisper** | speech-to-text with word timestamps → captions, sync points, chapter timestamps | 1.2.1 (ctranslate2 4.9.3, onnxruntime 1.23.2, av 17.1.0, numpy 2.2.6) | **No model is downloaded yet.** First use downloads one from Hugging Face (`small` ≈ 480 MB). CPU `int8` works; GPU needs extra CUDA libraries and is untested. |
| **yt-dlp** | download audio/video you have the right to use (e.g. your own uploads) | 2026.10.21 | Uses system ffmpeg. YouTube sometimes needs a JS runtime (Node works). Update with `pip install -U yt-dlp`. |

The venv lives at `tools/.venv/` (git-ignored). Use its interpreter directly: `tools/.venv/bin/python` (Windows: `tools\.venv\Scripts\python.exe`); no activation needed.

### Bundled in the repo (nothing to install)

| What | Where | Notes |
|---|---|---|
| Fonts: Playfair Display, Inter, Noto Serif/Sans Devanagari | `01_Brand_Identity/Fonts/` | SIL OFL (licence files included); Devanagari covers Hindi on screen |
| Engine, templates, VFX | `_engine/` (`engine.js`, `vfx.js`, `engine.css`, `templates.css`) | |
| Sound effects (19 synthesised, original) + licence register | `13_Sound_Effects/` | 13 cue kinds with variants; regenerate with `node tools/make-sfx.mjs`; real recordings only through `node tools/sound.mjs --import` (records licence in `sources.json`) |
| Themes | `themes/` | `haniryu` (default), `cyan-noir`, `violet-dusk`, `ember-sans` |
| Renderer, QA, sound mixer, gallery builder | `tools/` | `render.mjs`, `qa.mjs`, `sound.mjs`, `lib.mjs`, `make-*.mjs`, `build-gallery-data.mjs` |
| Gallery (live preview + form that writes the JSON) | `gallery/index.html` | open in Chrome, no server |
| Agent skills | `.claude/skills/` | `haniryu-motion` (house rules — wins on conflicts) + 7 generic motion skills (MIT, from iart-ai/motion-design-skills; see `.claude/skills/THIRD_PARTY.md`) |

### Looked at, deliberately **not** installed

| Tool | Why not |
|---|---|
| Remotion | would mean rewriting the engine in React; paid licence terms for companies; only worth it if the project outgrows the HTML engine |
| HyperFrames (HeyGen) | same idea as this engine (HTML → deterministic MP4), would be a second renderer; no alpha output found; needs Node ≥ 22.19. Its block catalogue is a source of ideas only |
| pixelfx | pixel-art game effects; clashes with the look. The native `HR.vfx` layer replaces it |
| effekseer-vfx-skill | game-engine VFX (Godot/Unity), build supported only on macOS ARM / Windows |
| OpenAI `whisper` (original) | `faster-whisper` is faster and lighter on CPU |

---

## 3. Check what is already installed (run on the new PC)

```bash
node -v            # need >= 18 (tested 20.19)
npm -v
git --version
ffmpeg -version | head -1
ffmpeg -hide_banner -encoders 2>/dev/null | grep -E " (libx264|libvpx-vp9|prores_ks|aac|libopus) "   # all five must appear
google-chrome --version || chromium --version || chromium-browser --version   # any one
python3 --version  # only for the optional tools; need >= 3.9
ls tools/.venv/bin/python 2>/dev/null && tools/.venv/bin/python -I -c "import faster_whisper; print('faster-whisper', faster_whisper.__version__)"
```
Anything missing → §4. Everything present → §5.

## 4. Install (only what is missing)

### Ubuntu / Debian
```bash
sudo apt update && sudo apt install -y git ffmpeg python3 python3-venv python3-pip
# Node: use nvm so no sudo is needed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash   # review the script first if you prefer
# restart the shell, then:
nvm install 20
# Chrome: install Google Chrome from https://www.google.com/chrome/ (.deb) or:  sudo apt install -y chromium-browser
```
### macOS (Homebrew)
```bash
brew install git ffmpeg node@20 python@3.11
brew install --cask google-chrome
```
### Windows (winget, PowerShell)
```powershell
winget install Git.Git OpenJS.NodeJS.LTS Gyan.FFmpeg Python.Python.3.11 Google.Chrome
```
Open a new terminal afterwards so PATH updates. If Chrome is not found automatically, set `CHROME_PATH` (e.g. `setx CHROME_PATH "C:\Program Files\Google\Chrome\Application\chrome.exe"`).

### Project dependencies (all OSes)
```bash
git clone <your-repo-url> haniryu && cd haniryu
npm install            # installs puppeteer-core only (no browser download)
npm run build          # regenerates manifest.js, per-template index.html, gallery data
```

### Optional Python tools (all OSes; pinned to the tested versions)
```bash
python3 -m venv tools/.venv
tools/.venv/bin/pip install --upgrade pip
tools/.venv/bin/pip install faster-whisper==1.2.1 yt-dlp==2026.10.21
# Windows: use tools\.venv\Scripts\pip.exe and ...\python.exe
```
`.gitignore` already excludes `tools/.venv/` and `node_modules/`. Do **not** commit them.

## 5. Verify the install

```bash
node tools/qa.mjs                      # every template, all modes — must end with "All checks passed"
node tools/render.mjs chapter-card --still 2    # writes exports/previews/chapter-card_t2.png — open it and look
node tools/render.mjs chapter-card --no-sound   # a short MP4 in exports/final/
```
`qa.mjs` takes a few minutes. It covers: page errors, text leaving the frame, 9:16 safe area, theme leaks (hard-coded colours), sound cues, the sound set and its licence records, thumbnail rules, VFX determinism. Useful flags: `--only <template-id>`, `--modes default,stress,portrait,safe,theme,vfx,sfx`, `--cues`, `--shots`.

---

## 6. The current look (so edits stay on-brand)

- **Palette (default theme):** charcoal `#0B0B0C` background · panel `#151517` · warm white text `#EFE9DF` · muted `#8D8A84` · **red `#C8232C`** = tension / theory · **gold `#B89B5E`** = evidence / canon.
- **Fonts:** *HR Display* (Playfair Display + Noto Serif Devanagari) for headlines, *HR Body* (Inter + Noto Sans Devanagari) for body.
- **Motion:** slow, restrained, premium documentary feel; one focal point per frame; no bounce. Easing curves are `HR.ease.*` in `_engine/engine.js`.
- **Themes:** pass `--theme <name>` (from `themes/`) or put a `"theme": {…}` block in the config. Keys (all optional): `bg, accent, accent2, text, muted, panel, fontDisplay, fontBody, fontDisplayFile, fontBodyFile`. Empty = the HaniRyu default. Never hard-code colours or fonts in a template — use the CSS variables / `HR.alpha()`.
- **Defaults file `settings.json`:** `fps 60`, `aspect 16:9`, sound on (`volume 0 dB`, optional `music` file, `musicVolume −22 dB`). Precedence: CLI flag > config file > `settings.json`.
- **Safe areas:** 16:9 → keep text inside 96 px left/right, 54 px top/bottom. 9:16 (1080×1920) → x 65–1015, y 250–1555 (Shorts/Reels/TikTok UI covers the rest). QA enforces the vertical one.
- Full rules: `.claude/skills/haniryu-motion/SKILL.md` and `documentation/` (TEMPLATES, EXPORT, THEMING, SOUND, VFX, WORKFLOW, ANIMATION_GUIDELINES).

## 7. Everyday commands

```bash
# list templates / themes
node -e "console.log(require('./manifest.json').map(m=>m.id).join('\n'))"
node tools/render.mjs --list-themes

# render a template with your config (JSON holds only the fields you change)
node tools/render.mjs power-comparison --config my.json [--theme cyan-noir] [--aspect 9:16] [--jobs 4 --fast] [--no-sound]
node tools/render.mjs mystery-board --config my.json --transparent --format webm     # overlay with alpha (WebM)
node tools/render.mjs mystery-board --config my.json --transparent --format prores   # alpha for Premiere / FCP (.mov)
node tools/render.mjs <id> --still 5          # one frame     |   --contact   # 6-frame review sheet
node tools/render.mjs thumbs --thumb          # all 6 thumbnails → exports/thumbnails/ (1280×720 JPEG)

# preview and build the JSON visually
# open gallery/index.html in Chrome → pick a template → edit → "JSON" tab → download

# after changing manifest.json or adding a template
npm run build
```
Outputs go to `exports/final/` (opaque), `exports/transparent/`, `exports/previews/`, `exports/thumbnails/`. `exports/` is large — do not commit it.

**Template families:** Storytelling (`character-intro`, `story-timeline`, `relationship-map`, `arc-intro`, `event-breakdown`), Analysis (`power-comparison`, `mystery-board`, `foreshadowing`, `theory-breakdown`, `canon-vs-theory`), Documentary (`chapter-card`, `section-transition`, `dialogue-highlight`, `takeaway-card`, `end-screen`), Evidence (`source-panel`), Thumbnail (`thumb-hero`, `thumb-compare`, `thumb-collage`, `thumb-board`, `thumb-diagram`, `thumb-text`).

**Two features any template accepts in its config:**
- Claim badge: `"status": "canon" | "interpretation" | "opinion" | "theory"` (+ `statusLabel`, `statusPos`) — keeps canon and theory visibly apart.
- VFX (off by default): `"vfxPreset": "impact"` and/or `"vfx": [{ "type": "slash", "at": 3.2 }]`. Types: `embers, dust, lightLeak, glow, burst, shockwave, slash, speedlines, arc`. See `documentation/VFX.md`.

## 7a. Pictures / footage that do not fill the frame — blurred background (house rule)
**Never leave black bars.** If a manga panel, page, screenshot or clip does not cover the whole frame (tall, narrow, small, or a different aspect), the empty area must show a **blurred, dimmed, enlarged copy of that same picture/footage**, with the sharp one centred on top.

- **Inside a template:** `source-panel` does this by default — `"blurFill": true` (fills the empty part of the panel frame) and `"blurBackdrop": true` (the whole stage background becomes the blurred panel). Set either to `false` to turn it off. For a custom template use `HR.blurFill(parentEl, imageSrc, { blur: 36, dim: 0.55 })` (it sits under the sharp image; in `--transparent` renders the stage backdrop is dropped but the in-frame fill stays).
- **For any image or video clip you cut into the timeline:**
  ```bash
  node tools/blurfill.mjs panel.png                                   # → exports/blurfill/panel.mp4 (1920×1080, 6 s still clip)
  node tools/blurfill.mjs clip.mp4 --aspect 9:16 --keep-audio        # vertical, keeps the clip's sound
  node tools/blurfill.mjs page.jpg out.mp4 --duration 10 --blur 50 --dim 0.5 --scale 0.92
  ```
  Options: `--aspect 16:9|9:16` · `--blur` (default 40) · `--dim` 0–0.95 (default 0.45) · `--scale` 0.3–1 (shrink the sharp layer so more blur shows) · `--fps` (default from `settings.json`) · `--duration` (images only) · `--keep-audio` (video only).
- Only blur-fill material you own or are licensed to use — the blurred copy does not change who owns it (see the copyright notes in 7b).

## 7b. Sound effects, music and copyright
```bash
node tools/make-sfx.mjs                                   # (re)generate the 19 built-in effects — original, byte-identical every run
node tools/sound.mjs --import hit.mp3 --kind impact --license CC0 --source "<page url>" --author "<name>"   # add a REAL effect + licence record
node tools/sound.mjs --check                              # levels + every file has a licence record (also: node tools/qa.mjs --modes sfx)
node tools/sound.mjs --credits                            # attribution lines for the video description + licence list
```
Extra sound cues on any template: `"sfx": [{ "kind": "heartbeat", "at": 6.2 }]` (kinds: tick whoosh chime impact riser slash zap boom sparkle heartbeat stamp page drone). Allowed licences for imports: CC0, Public Domain, Own work, YouTube Audio Library, CC-BY, Paid license — never rip sound from anime/games/other videos, and keep the licence page as proof. **No setup can guarantee a video will never get a claim**; this one removes the usual causes and keeps the evidence. Music is the biggest risk and is not bundled. Details: `documentation/SOUND.md`.

## 8. Transcription & download helpers (optional tools)

> A `tools/transcribe.mjs` wrapper is **not written yet**. The snippet below uses the installed library directly and has **not been tested here with a real model** (no model is downloaded yet). Ask the user before the first run: it downloads the model (`small` ≈ 480 MB; Hindi may need `medium` ≈ 1.5 GB; Hinglish in Latin script can come back in Devanagari and need manual fixes).

```bash
tools/.venv/bin/python -I - <<'EOF'
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")        # CPU; no CUDA setup needed
segs, info = m.transcribe("narration.wav", word_timestamps=True, vad_filter=True)   # add language="hi" or "en" to force
for s in segs:
    for w in s.words: print(f"{w.start:7.2f} {w.end:7.2f} {w.word}")
EOF
```
Use the word times to set `at` values in a config (source-panel marks, VFX, section starts) and to write YouTube chapter timestamps.

```bash
# audio only from a video you have the right to use (e.g. your own upload), as WAV for transcription
tools/.venv/bin/yt-dlp -x --audio-format wav -o "narration.%(ext)s" "<url>"
```
Only download content you own or are licensed to use. Copyright, fair use and YouTube's reused-content rules are separate questions; a download tool does not make reuse safe.

---

## 9. Editing workflow for an agent

1. Read `CLAUDE.md` and `.claude/skills/haniryu-motion/SKILL.md`.
2. Get the script / narration and the user's own source images (`assets/…`; the library ships only neutral placeholders). Verify names, chapter/episode numbers and canon facts — never invent canon, dialogue or panels.
3. Any picture or clip that does not fill the frame gets the blurred-copy background (section 7a) — never black bars. Pick a template per beat; write one JSON config per clip; keep canon, interpretation, opinion and theory visibly separate (`status`).
4. Sync times to the narration (`at` fields; whisper word timings if available). Add VFX sparingly — one "moment" effect per beat, nothing over a text-heavy beat.
5. Preview in the gallery or with `--still` / `--contact` (also check `--aspect 9:16` for Shorts). **Look at the images.**
6. `node tools/qa.mjs` must pass. Then render (`--jobs 4 --fast` for drafts; drop `--fast` for finals).
7. Final assembly (cutting, voice-over, music, colour) happens in the user's editor; this library supplies the graphics (opaque or transparent) and a sound-cue track.
8. Don't commit `exports/`, `node_modules/`, `tools/.venv/`, downloaded models, or any secrets. Do not put personal data in the repo.

## 10. Known limitations

- 6 templates (`story-timeline`, `relationship-map`, `power-comparison`, `mystery-board`, `foreshadowing`, `canon-vs-theory`) have no native 9:16 layout — they are letterboxed.
- The sound effects are synthesised (clean but not recorded-quality); add real ones via `--import` if you want. The logo is generated in code (`HR.C.emblem`) — swap for the real one.
- MP4 cannot hold alpha; WebM alpha does not import into Premiere/Final Cut (use ProRes 4444 `.mov` there).
- Existing videos in `exports/final` (if any) predate the 60 fps / sound defaults.
- Whisper: CPU only tested as far as import; GPU path and Hindi accuracy untested.
- Only Linux has been run end to end.

## 11. Licences to keep in mind

Repo: MIT (see `LICENSE`). Fonts: SIL OFL (`01_Brand_Identity/Fonts/OFL-*.txt`). Generic motion skills: MIT, © iart.ai (`.claude/skills/LICENSE-motion-design-skills`, `THIRD_PARTY.md`). Python helpers: faster-whisper (MIT), yt-dlp (Unlicense). Chrome and ffmpeg are installed from their own distributors under their own licences. Your channel artwork, panels and footage are not covered by any of these.
