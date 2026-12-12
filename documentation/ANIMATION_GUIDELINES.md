# Animation guidelines

**Principle: every movement must tell the viewer where to look or what changed.**

| Purpose | Technique | Timing | Curve (`HR.ease`) |
|---|---|---|---|
| Introduce text | word mask-rise (`HR.words`) | 0.8–1.0 s per word, 0.07–0.13 s stagger | `out` |
| Introduce structure | line draw / `HR.grow`, `HR.mask` | 0.8–1.4 s | `io` |
| Introduce an image | mask reveal + inner push-in (1.12→1) | 1.3 s reveal, 2.4 s push | `io` / `out` |
| Show relationship | stroke draw (`HR.draw`) after both ends exist | 0.9 s | `io` |
| Emphasise ONE thing | dim everything else to 14–25 %, push camera | 1.0–1.5 s | `io` |
| Ambient life | camera drift ≤ 6 % over whole clip (`HR.drift`) | clip length | `drift` |
| Exit | fade (`HR.exit`) | 0.55 s | `in` |
| Instability (rare) | `HR.glitch` | ≤ 0.35 s, once per video segment | linear |

Rules
1. One highlight per frame. Highlight colour = gold (evidence/canon) or red (tension/theory).
2. Leave ≥ 2 s of stillness at the end of every template so narration can land.
3. Never animate two things on the same element with the same property (one wrapper per concern).
4. No glow, bounce, spin, or whip. One transition style per video.
5. Narration sync: list items accept `at` (seconds) — set it from your edit timeline.
6. Never present theory with canon styling: theory = red + dashed + "?"; canon = gold + solid + ✓.
