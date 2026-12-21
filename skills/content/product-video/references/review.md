# Review

Run before every render and on every change. `layout` measures; this list is what you look for in the stills and mid-motion frames. A row that fails blocks the render.

## Never ship

| Never | Instead |
| --- | --- |
| `layout` failing | Move or resize until it prints "Layout check passed." |
| Two cards, rows or blocks touching or closer than 40 px | Real spacing; set `rowHeight` from the measured height |
| Text in the middle of the frame next to the product | Headline and line at the bottom (theme y 1360 / 1426) |
| A line, curve or other element visible inside or through an icon, card or label | Opaque surfaces above lines; lines start and end under them; labels clear of paths |
| Vertical text below y 1500, in the right 140 px, or above y 180 | Inside the readable frame |
| A growing area chart that dips to zero for days not yet shown | Bars growing (`defaultType="bar"`) |
| A badge or figure popping in at the end of a count | Present from the start, its value driven by the frame |
| A drawing of a screen or document the app has | The real component or a render of the real file |
| A number with no source, a claim the product does not support | The source's figure or the demo's, the product's own copy |
| A beat whose key moment misses its word | Retime from the transcript or score |
| A repeated move as the star of two beats | A different recipe |
| Notes nobody needs ("Données de démonstration") | Nothing; only the footnotes VIDEO.md requires |
| The plan footnote stuck to the call to action | Alone at the bottom of the readable frame |
| A real component on see-through glass: the backdrop's gradient or ribs show through its text | A `ProductSurface` under it |
| A demo value that depends on when it renders | Pin fixture values and time |
| Announcing as available what the public page calls "bientôt" | The launch state the site states |
| A logo or brand moment held under 1 s | Hold at least one second after it lands |
| Mix peaking above −1 dB, or an effect louder than the voice | Lower the effect |

## What to look at

1. The settled still of every beat (`stills`), with and without `--safe`.
2. Mid-motion frames: the middle of each flight, merge, write and collapse. Overlaps during motion are fine only while things are moving.
3. A contact sheet of all of them side by side: does each beat say one thing, is the rhythm of layouts varied, does the eye land on the product?
4. Frames pulled from the rendered MP4, not only from stills.

5. At normal speed check intelligibility, held frames and transitions. State what was actually reviewed.

The probe measures visible boxes at named frames. It cannot catch all clipping, safe-zone violations, font substitutions or transient collisions. Review the overlay separately. For landscape use the caption band and margins in formats.md.
