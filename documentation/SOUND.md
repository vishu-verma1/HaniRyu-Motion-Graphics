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
| Kind | Sounds like | Used for | Variants |
|---|---|---|---|
| `tick` | UI tick | words, list points, timeline events | 3 (tick, wood, glass; mostly the plain one) |
| `whoosh` | air sweep | wipes, masks, curtains, exits, light leaks | 3 (soft, airy, low) |
| `chime` | soft bell | reveals, "Subscribed", evidence zoom | 1 |
| `impact` | low hit | key evidence, key events, glitch, VFX burst | 3 (low, thud, crack) |
| `riser` | dark build-up | before a highlight | 1 |
| `slash` | blade swish | VFX `slash` | 1 |
| `zap` | electric crackle | VFX `arc`, power-ups | 1 |
| `boom` | deep sub drop | VFX `shockwave`, big reveals, scale | 1 |
| `sparkle` | magic glints | small positive reveals | 1 |
| `heartbeat` | lub-dub | fear / tension beats | 1 |
| `stamp` | slam | verdicts, "confirmed" / "not canon" stamps | 1 |
| `page` | paper turn | manga pages, documents | 1 |
| `drone` | dark ambient bed (8 s) | under mystery sections | 1 |
| `swipe` | quick rising sweep | frame / card swipes, scene hand-offs | 1 |
| `flip` | rapid page flutter | start of a manga montage | 1 |
| `pop` | soft pop | speech bubbles | 1 |
| `thump` | heavy thump + small bounce | a figure falling / landing | 1 |
| `stinger` | dissonant falling hit | jump-scare / threat reveal (rare) | 1 |

A kind with several variants picks one per cue (seeded, so a render is repeatable) and never plays the same file twice in a row, so a long video doesn't machine-gun one sample. Balance between kinds is the `gain` in `sounds.json` (every file is levelled to −3 dBFS, so loudness comes from `gain`, not from the file).

**Your own cues on any template** (no code): `"sfx": [{ "kind": "heartbeat", "at": 6.2 }, { "kind": "stamp", "at": 9.5, "gain": 0.8 }]` in the config, or *Extra sound cues* in the gallery form. VFX add their own cue automatically (`slash`→`slash`, `arc`→`zap`, `shockwave`→`boom`, `burst`→`impact`; `sound:false` silences it).

## How cues are made
* **Automatic:** `HR.fadeUp/fadeSide` → quiet tick, `HR.pop` → tick, `HR.mask` → whoosh, `HR.words` → tick on the first word (and every 4th), `HR.glitch` → impact, the global exit → soft whoosh.
* **Explicit** (for moments that deserve it): `HR.cue('chime', t, gain)` inside a template — e.g. the mystery-board highlight (riser → impact → chime), the foreshadowing zoom, the end-screen "Subscribe" click.
* **Thinning:** per kind, cues closer than a minimum gap (tick 0.3 s, whoosh 0.6 s, chime 1 s, impact 0.5 s, riser 2 s, slash 0.5, zap 0.3, boom 1.5, sparkle 0.5, heartbeat 1, stamp 0.6, page 0.6, drone 8) are merged — the louder one wins — so it never machine-guns.
* The mix is **deterministic** (small seeded pitch/pan variation per cue): same cues → identical file. The bed is normalised to a −12 dBFS peak and limited at −1 dBFS after muxing.
* `node tools/qa.mjs --cues` lists the cues of every template and fails if one has none, has cues outside the clip, or is too dense.
* Standalone: `node tools/sound.mjs --cues x.cues.json --duration 8 --out x.wav` and `node tools/sound.mjs --mux x.mp4 --wav x.sfx.wav [--music bed.mp3]`.

Mix tip: the bed is clearly audible on its own. Under narration, lower it with `--sound-db -8` (or in your editor).

## Real sound effects, and staying clear of copyright claims
**Honest limits first:** no one can guarantee that YouTube will never flag a video. What this library does is remove the usual causes and give you proof if a claim ever arrives.

1. **The built-in effects are original.** All 19 are synthesised from maths + ffmpeg by `node tools/make-sfx.mjs` (no recordings, no samples, no third-party audio), so there is nothing to license and nothing for a claimant to match. They are recorded as `synthesised` in `13_Sound_Effects/sources.json`.
2. **Real recordings go in through one door:** `node tools/sound.mjs --import <file> --kind impact --license CC0 --source <page url> --author "<name>"`. It refuses a file without a licence from the allowed list (`CC0`, `Public Domain`, `Own work`, `YouTube Audio Library`, `CC-BY`, `Paid license`), a source page and an author; converts it to a clean mono 48 kHz WAV (silence trimmed, fades, −3 dBFS) in `13_Sound_Effects/library/<kind>/`; and writes the record (licence, author, URL, date) to `sources.json`. Files you drop in by hand without a record **fail QA**.
3. **Imported files win over built-ins** for that kind (`settings.json → sound.library`: `"prefer"` default, `"mix"` to use both, `"off"` to ignore the library).
4. **Before you publish:** `node tools/sound.mjs --check` (levels + records) and `node tools/sound.mjs --credits` (prints any attribution lines CC-BY needs for the video description, and the licence list). Keep the screenshot/PDF of each source's licence page next to your project — it is your evidence.
5. **Never import:** sounds ripped from anime, games, films or other YouTube videos (including with `yt-dlp`), "free" packs with no stated licence, or anything whose licence you aren't sure of. If unsure, don't import.
6. **A claim can still happen** even with a legitimate CC0 / royalty-free file (someone may have registered the same sound elsewhere). If it does: find the claim in YouTube Studio → Copyright, dispute it with the licence page and `sources.json`, or replace that one sound (the file is named in `*.cues.json`). A claim is not a strike; read YouTube's current policy before deciding.
7. **Music is the biggest risk** (this library ships none). Use your own tracks, YouTube's Audio Library tracks marked as free for monetised videos, or a paid licence you can prove; keep the licence next to the file (`assets/music/`) and use `--music`.

## Regenerating the sound effects
`node tools/make-sfx.mjs` (writes missing files; `--force` rewrites all — output is byte-identical every time). The recipes are in `tools/make-sfx.mjs`. The original five (tick, whoosh, chime, impact, riser) came from these one-liners and are now levelled to −3 dBFS:
```
ffmpeg -f lavfi -i "anoisesrc=d=1.4:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3500,afade=t=in:d=0.5,afade=t=out:st=0.5:d=0.9,volume=0.8" whoosh_soft.wav
ffmpeg -f lavfi -i "sine=f=55:d=1.2" -af "afade=t=out:d=1.2:curve=exp,volume=1.6,lowpass=f=140" impact_low.wav
ffmpeg -f lavfi -i "sine=f=1800:d=0.12" -af "afade=t=out:d=0.12,volume=0.5" ui_tick.wav
ffmpeg -f lavfi -i "aevalsrc='0.35*sin(2*PI*(60+140*t/3)*t)*min(1,t/2.6)':d=3:s=44100" -af "afade=t=out:st=2.7:d=0.3,lowpass=f=900" riser_dark.wav
ffmpeg -f lavfi -i "sine=f=660:d=0.9" -af "afade=t=out:d=0.9:curve=exp,volume=0.35,aecho=0.8:0.6:120:0.4" reveal_chime.wav
```
