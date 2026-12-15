# Sound effects

19 effects, all **synthesised from maths + ffmpeg** (`node tools/make-sfx.mjs`) — no recordings, no third-party audio, nothing to license. Peak-normalised to −3 dBFS, mono 48 kHz WAV. `sounds.json` maps cue kinds to files (with variants), base gain, pitch variation and pan; `sources.json` is the **licence register** (one record per file). Details: `documentation/SOUND.md`.

| Kind | Files |
|---|---|
| tick | `ui_tick`, `tick_wood`, `tick_glass` |
| whoosh | `whoosh_soft`, `whoosh_air`, `whoosh_low` |
| chime | `reveal_chime` |
| impact | `impact_low`, `impact_thud`, `impact_crack` |
| riser | `riser_dark` |
| slash · zap · boom | `slash_swish`, `zap_arc`, `boom_deep` |
| sparkle · heartbeat · stamp · page | `sparkle`, `heartbeat`, `stamp`, `page_turn` |
| drone | `drone_dark` (8 s ambient bed) |

**Adding real recordings:** `node tools/sound.mjs --import file.mp3 --kind impact --license CC0 --source <url> --author "<name>"` → `library/<kind>/` + a record in `sources.json`. Files without a record fail `node tools/qa.mjs`. Only import sounds whose licence you can prove; never rip sounds from anime, games or other videos. Before publishing: `node tools/sound.mjs --check` and `--credits`.
