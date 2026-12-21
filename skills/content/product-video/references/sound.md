# Sound

The voice leads; effects land under it on the frame of the motion they voice. Videos feel finished because every landing makes a small, real sound.

## Effects

Supply a project SoundMap with paths relative to public/. The motion example generates only tick and toggle for SfxTrack. For SfxCues pass the map explicitly. Track asset provenance, rights and edits in the project.

| Name | Sound | Use for | Volume |
| --- | --- | --- | --- |
| `whoosh` | Light air whoosh, 2.3 s | Things start travelling, a ring collapsing, a camera move | 0.28–0.32, cut to 1–1.4 s |
| `impact` | Soft, big hit, peak at 25 ms | A merge, the logo landing | 0.30–0.35 |
| `drop` | A card snapped on a table, 0.4 s | A row or card landing in its slot | 0.42 then lower each time |
| `chime` | Two bell notes | A reminder or notification, only when the story is one | 0.30 |
| `paper` | Paper sliding on a desk | A document entering | 0.40, cut to 1.2 s |
| `key` | One soft mechanical keystroke | Typing: every third key, seeded jitter, 0.5 s | 0.16–0.24 |
| `enter` | A soft Enter key | A request or prompt sent | 0.35 |
| `pop` | Two glassy mallet notes | An answer or confirmation arriving | 0.32 |

The voice peaks at −3 dB; the finished mix must peak between −3 and −1 dB.

## Rules

- One table of `SfxCue`s per video (`<SfxCues cues={events} sounds={sounds} />`), each `t` from a cue or score beat plus the recipe's landing offset (`ROW_LANDINGS`, `STACK_LANDINGS`, `LOCKUP.brake`), never a bare second.
- Repeats get quieter (0.42, 0.34, 0.27) and stop after three: a fourth identical sound reads as a machine gun.
- No sound for decoration, no music under a voice that explains figures, no synthetic UI beeps unless the story is a notification.

## Music

Trim and fade an approved bed with FFmpeg before rendering. Start with a one-second fade in and two-second release for a full spot. Use a constant Audio volume. Long runtime volume curves can produce fragile FFmpeg expressions. Try effects at 1.6 times the narrated mix level, then measure. Aim for peaks between −6 and −3 dB and a mean near −20 dB for music-led work. Keep narrated peaks near −3 dB. Never exceed −1 dB.
