# Shot recipes

Each recipe is a tuned scene in `src/motion/recipes/`, ported from a video-shotcraft card and re-skinned with the theme. Use them as they are; change a timing only with a reason you can state, and never below a card's "known pitfall".

| Recipe | File | Shows | Inputs | Pitfalls kept |
| --- | --- | --- | --- | --- |
| **Converge** (`bezier-source-converge-merge`) | `converge.tsx` | Several things become one | `sources` (icon, label, x, cue second), `merge` cue, `hub` content | Opaque nodes over the curves; labels above nodes so a line never crosses text; nodes shrink slowly then are swallowed in the last quarter; whole packet laps |
| **RowEmbed** (`row-embed`) | `row-embed.tsx` | Records arriving in a list | `rows` (real components), `layout` {left, width, top, rowHeight, gap} | Rows keep speed into the slot, press with a 4-frame bounce; one amber seam per row, bottom edge only; landings quicken (10 → 8 frames); no sound per row past three |
| **SpringStack** (`card-stack`, entrance) | `spring-stack.tsx` | A few things that need you | `cards`, `top`, `height`, `gap`, `highlight` {index, cue} | Damping 13 spring from below the frame; ±9° tilt straightening; 5 px weight per landing; the highlight is one amber rim inside the radius |
| **DocumentReveal** (`document-typewriter-reveal`) | `document-reveal.tsx` | A document filling itself | `src` (a real render), `page` size in points, `blocks` in points, `width`, `top` | Blocks written two at a time behind one caret; mask in the paper's colour; camera from a tilted close-up to the full page; never a redrawn document |
| **BrandLockup** (`logo-shrink-wordmark-lockup`) | `brand-lockup.tsx` | The ending | `start` (closing cue), `free` (offer cue), `cta` | Ring collapses 5.4× → 1 with a 6 % brake, heals before it lands; logo holds over 1 s; plan footnote alone at the bottom |
| **CameraRig over a world plane** | `../components/camera-rig.tsx` | Several real surfaces as one space | `keys` `{ t, x, y, scale }` | Surfaces placed once and never moved; `data-qa` only while a surface is fully in frame; the product band masked above the caption |
| **Typed input** | `typed-text.tsx` | A prompt, a request, a search | text, start second | Seeded bursts, never constant speed; one caret; a hold before Enter |
| **FlutedBackdrop** | `../components/fluted-backdrop.tsx` | Landscape stage | `dim` under busy scenes | Drifting mesh, ribbed glass, grain at 0.045; never loops |
| **ProductSurface** | `../components/product-surface.tsx` | The page under any real component | `padding`, `radius`, `qa` | Opaque `--background` (#03050d) with a soft top light, hairline rim, layered shadows; check row opacity when embedding |
| **GlassCard + real component** | `../components/glass-card.tsx` | A product surface or chart | scaled children | Bars, not area, when values grow from zero |

## Layout numbers that passed `layout`

| Scene | Numbers |
| --- | --- |
| RowEmbed with a tall record | width 540 (zoom 1.35), rowHeight 274, gap 60, top 250 |
| SpringStack with alert rows | top 500, height 190, gap 70, width 820 |
| DocumentReveal, A4 page | width 680, top 248 |
| GlassCard with a chart | top 360, height 800 |

## Adapting a shot

Paths in the table are relative to src/motion/recipes. Use the stage, theme provider and timing helpers from the installed foundation. RowEmbed takes up to five rows and SpringStack up to three cards. Keep the approved landing offsets in sync with the sound table. For a fourth card, split the shot or design a new landing pattern.

For a new recipe, record the source and reuse rights, the exact timings, the known pitfalls and a minimal fixture. Accept product content through props. Check settled boxes and moving frames, then add a row above. See [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) for the original shot vocabulary.
