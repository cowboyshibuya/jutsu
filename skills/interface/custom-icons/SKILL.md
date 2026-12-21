---
name: custom-icons
description: Draw or extend a product’s custom SVG icon family, assign consistent entity icons, or audit glyph sizing, cutouts and state cues. Use for Alabasta-style filled icons, navigation, menus and status marks. Skip brand logo design and routine placement of an existing control icon.
---

# Custom icons

Read the product’s design notes, icon exports and actual rows first. Find the same concept in navigation, breadcrumbs, menus, search, empty states and creation actions. Reuse its existing icon. If the project already has a distinct visual language, carry its grid, weight, corner treatment and optical size into any new drawing.

## Choose the role

The Alabasta 1.0 convention is a useful starting point when the product has no established family or asks for this style.

- **Objects** get one filled silhouette per concept. Project uses the cube everywhere. Reuse Date for due, start and target dates. A specific product can show its own logo or colored initial. Keep the generic glyph for the concept.
- **Actions** like Archive, Copy, Peek and Trash use filled glyphs in menus. Use quieter ink than the label. Destructive actions share the label’s danger color. Preserve meaningful state colors.
- **Controls** like plus, chevrons, search, close and filters use light outlines (1.5 units on the 24 grid). Link and ID in the Copy menu also stay outline. Avoid mixing arbitrary icon packs.
- **Values** can replace the generic object mark where the state is the useful fact, such as a task’s status beside its name in a detail breadcrumb. Pair color with a distinct shape and an accessible name.

## Draw and wire

Compare the [size and surface preview](assets/preview.png). Start with [glyphs.tsx](assets/glyphs.tsx). Copy the needed exports and their helpers into the product’s icon module. Keep the geometry portable across frameworks. In React, render components through JSX so hooks work. Use [entity-icon.tsx](assets/entity-icon.tsx) with the full set or trim its imports and map together. Adapt the nouns to the product. Keep raw artwork imports behind the map for entities.

1. Draw the outer silhouette first on a 24 × 24 viewBox. Most shapes occupy about 20 units. Inherit currentColor and forward SVG props. Compare optical mass beside a known neighbor before adding detail.
2. Let the real background show through. Use even-odd paths for simple holes or the Knockout helper for rounded cuts. Each mask needs its own useId. Start with a 2-unit cut and adjust at final size. The cube uses 1.6 to protect its faces.
3. Study the paired examples. Task has an intact front card with a 1.75-unit clear gap to the L behind it. Copy mirrors the stack and fades the rear card. Project and Product share a silhouette with one extra seam on Product. If two meanings blur at 14 px, simplify or change the silhouette.
4. Reserve a fixed square slot, center the drawing and prevent shrink. Set both dimensions. Give icon-only buttons an accessible name on the button. Leave adjacent decorative SVGs hidden. For a meaningful standalone glyph, override aria-hidden to false and supply role="img" and a label.

```tsx
import { EntityIcon, ProjectIcon } from "./entity-icon";

export function Links() {
  return (
    <nav>
      <a href="/projects"><ProjectIcon width={16} height={16} />Projects</a>
      <a href="/tasks"><EntityIcon type="task" width={14} height={14} />Tasks</a>
    </nav>
  );
}
```

For progress, [status-icon.tsx](assets/status-icon.tsx) fills a ring clockwise and uses terminal discs. [priority-icon.tsx](assets/priority-icon.tsx) lights ascending bars and switches to an urgent square. Supply product colors via currentColor and set --icon-surface to a contrasting token for the inner check, cross and exclamation. Label the priority in surrounding text. Status accepts a label when shown alone.

## Check the result

- Render the family side by side at **14, 16 and 20 px** on light, dark and selected surfaces. Check at 100% zoom. Inspect gaps, thin seams, relative weight, baseline and clipping. Compare Task with Copy and Project with Product.
- Mount two copies, hide the first and confirm all cutouts survive. Check mask references after rerenders. Keep IDs unique across separate roots.
- Try a real dense row and menu with long text. Hover, select and disable it. The icon slot and label should stay still. Check the accessible name once and verify states in grayscale.

Reference: Alabasta 1.0, foundation commit 444cda9, DESIGN.md, src/components/ui/glyphs.tsx and src/components/entities. The bundled React examples retain the artwork and replace app-specific data, avatar and token dependencies.
