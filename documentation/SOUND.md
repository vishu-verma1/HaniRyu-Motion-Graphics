# Sound

Sound is **generated from the animation itself**. Each template registers *cues* — "a whoosh belongs here, a tick there" — while it builds its timeline. `tools/render.mjs` collects them, mixes your SFX files into a track, and muxes it into the video. Change the text, the duration or the fps and the sound re-flows with the visuals.

## Using it
| Goal | How |
|---|---|
| Video with sound (default) | `node tools/render.mjs chapter-card --config my.json` → `exports/final/chapter-card.mp4` (AAC) + `chapter-card.sfx.wav` + `chapter-card.cues.json` |
| No sound | `--no-sound`, or `"sound": false` in the config, or `"enabled": false` in `settings.json` |
| Transparent overlays | silent by default (your editor adds sound); force with `--sound` |
| Louder / quieter | `--sound-db -6` (master, relative to the −12 dBFS peak of the bed) |
| Music bed | `--music assets/music/bed.mp3 --music-db -22` — looped, faded in/out, mixed under the effects |
| Hear it while editing | gallery → **Sound** checkbox (plays the same cues live) |
| Your own editor | drop `*.sfx.wav` on the timeline, or use `*.cues.json` (kind + time in seconds) to place your own sounds |

Per-config: `{ "template": "...", "sound": { "enabled": true, "volume": -3, "music": "assets/music/bed.mp3", "musicVolume": -20 } }`.
Defaults live in `settings.json` → `sound`.

## Cue kinds (`13_Sound_Effects/sounds.json`)
`tick` (list points, words, timeline events) · `whoosh` (wipes, masks, curtains, exits) · `chime` (reveals, "Subscribed") · `impact` (key evidence, key events, glitch) · `riser` (build-up before a highlight).
To use your own sounds, replace the WAV files or edit `sounds.json` (file, base gain, pitch variation, pan).

## How cues are made
* **Automatic:** `HR.fadeUp/fadeSide` → quiet tick, `HR.pop` → tick, `HR.mask` → whoosh, `HR.words` → tick on the first word (and every 4th), `HR.glitch` → impact, the global exit → soft whoosh.
* **Explicit** (for moments that deserve it): `HR.cue('chime', t, gain)` inside a template — e.g. the mystery-board highlight (riser → impact → chime), the foreshadowing zoom, the end-screen "Subscribe" click.
* **Thinning:** per kind, cues closer than a minimum gap (tick 0.3 s, whoosh 0.6 s, chime 1 s, impact 0.5 s, riser 2 s) are merged — the louder one wins — so it never machine-guns.
* The mix is **deterministic** (small seeded pitch/pan variation per cue): same cues → identical file. The bed is normalised to a −12 dBFS peak and limited at −1 dBFS after muxing.
* `node tools/qa.mjs --cues` lists the cues of every template and fails if one has none, has cues outside the clip, or is too dense.
* Standalone: `node tools/sound.mjs --cues x.cues.json --duration 8 --out x.wav` and `node tools/sound.mjs --mux x.mp4 --wav x.sfx.wav [--music bed.mp3]`.

Mix tip: the bed is clearly audible on its own. Under narration, lower it with `--sound-db -8` (or in your editor).

## Regenerating the sound effects
```
ffmpeg -f lavfi -i "anoisesrc=d=1.4:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3500,afade=t=in:d=0.5,afade=t=out:st=0.5:d=0.9,volume=0.8" whoosh_soft.wav
ffmpeg -f lavfi -i "sine=f=55:d=1.2" -af "afade=t=out:d=1.2:curve=exp,volume=1.6,lowpass=f=140" impact_low.wav
ffmpeg -f lavfi -i "sine=f=1800:d=0.12" -af "afade=t=out:d=0.12,volume=0.5" ui_tick.wav
ffmpeg -f lavfi -i "aevalsrc='0.35*sin(2*PI*(60+140*t/3)*t)*min(1,t/2.6)':d=3:s=44100" -af "afade=t=out:st=2.7:d=0.3,lowpass=f=900" riser_dark.wav
ffmpeg -f lavfi -i "sine=f=660:d=0.9" -af "afade=t=out:d=0.9:curve=exp,volume=0.35,aecho=0.8:0.6:120:0.4" reveal_chime.wav
```
