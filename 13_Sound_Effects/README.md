# Sound effects

Five simple effects **synthesised with ffmpeg** (no third-party audio, no licensing issues). They are placeholders-with-purpose: subtle, dark, low in the mix.

| File | Use with |
|---|---|
| `whoosh_soft.wav` | chapter card / section transition wipe |
| `impact_low.wav` | key-evidence highlight, key takeaway landing |
| `ui_tick.wav` | timeline events, list points appearing |
| `riser_dark.wav` | build-up before a reveal (3 s) |
| `reveal_chime.wav` | foreshadowing zoom, "Subscribed" click |

Mix at −24 to −18 dB under narration. Replace with your own library if you prefer; regenerate these with the ffmpeg one-liners in `documentation/SOUND.md`.

**These files are used automatically:** the renderer places them on the video from each template's sound cues (`sounds.json` maps cue kinds to files and base gains). See `documentation/SOUND.md`.
