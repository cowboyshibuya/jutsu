---
name: interface-motion
description: Implement or review Alabasta-style interface animations, including Jutsu first-visit hero and timeline sequences, page entrances, staggered empty states, origin-aware dropdowns, context menus, nested menus, popovers, text swaps and Settings transitions. Use when a layer jumps, grows from the wrong corner, disappears abruptly or replays on edits. Skip video production and static layout work.
---

# Interface motion

Inspect the product’s motion tokens, router outlet, overlay primitives and reduced-motion policy. Reuse those owners and keep the product’s typography, colors and shape. [Watch the reference](assets/preview.mp4) at real time and quarter speed. The dot marks the right-click.

For a standalone implementation take [motion.css](assets/motion.css). It uses standard CSS. Import it once where it reaches portals. For a Jutsu design system, use its existing page-in, settle and pop utilities instead. Keep a single set of tokens in the host. The reference curve is `cubic-bezier(0.23, 1, 0.32, 1)`.

## First-visit hero and timeline

[Run the Jutsu example](assets/sequence.html) and use Replay sequence to inspect the timing. Copy [sequence.css](assets/sequence.css) and [sequence.js](assets/sequence.js) beside the example or into your project. These are the files the Jutsu site uses. They need no animation library.

Load the CSS and the classic script in the landing page head before paint. Give the script a project-specific `data-key`. It enables `.jutsu-sequence` once per tab session and skips hash links, reduced motion and unavailable storage. On a client router, scope that class to the first landing mount and remove it on exit. For shorter documentation arrivals, place the class on the article and use just the word and description parts. Keep the shell stationary.

Mark elements with `data-arrive`. Each entrance moves from 10 px blur, zero opacity and 20% downward offset to sharp, fully visible text at rest. Leave spaces between word spans and keep actions together.

| Part | Start | Duration |
| --- | --- | --- |
| `word` | 48 ms × zero-based `--order` | 500 ms |
| `description` | 220 ms | 550 ms |
| `actions` | 340 ms | 500 ms |
| `panel` | 380 ms | 550 ms |
| `line` into the first marker | 620 ms | 280 ms linear |
| `marker` and outgoing `line` | 900 ms + 280 ms × row index | 320 ms and 280 ms |
| `content` | 80 ms after marker starts | 500 ms |

Set `--order` on each row starting at zero. Give the initial line its own `--order: -1`. The outgoing line fills the row height so wrapping keeps markers connected. Omit it on the last row. Override `--sequence-step` on the sequence container to retime the connectors and downstream reveals together. Use a single 220 ms `jutsu-arrive` on newly opened controls or 280 ms on replaced examples within a no-preference media query.

Check a fresh visit, a return visit, wrapped mobile text, keyboard navigation and reduced motion. Do not replay the full sequence when a filter, tab or copied state changes.

## Pages

Put [PageArrival](assets/page-arrival.tsx) around the changing outlet. Leave the shell, sidebar and persistent bars stationary. The content starts transparent, 4 px below rest with 2 px blur and arrives in 280 ms. Let navigation happen immediately.

```tsx
<PageArrival path={pathname} scope={activeProductId} layout={layout}>
  {children}
</PageArrival>
```

- Replay on a new path, product scope or layout. Exclude query text, sorting, filters, selected rows, loading and data refreshes. If the router stores a page in the query, derive the logical page identity explicitly.
- Alabasta keys its outlet. The portable React wrapper restarts the class without remounting its children. Keep state resets explicit when the underlying record changes. Avoid keying an editor to restart a visual effect.
- For a quiet empty or missing page, give its mark, title and action the **settle** class with --settle-index set to 0, 1 and 2. Each rises 6 px through 3 px blur in 480 ms, starting 70 ms apart. Choose one entrance per element. Skip row-by-row animation in dense lists.

## Floating layers

[Anchored menu](assets/anchored-menu.tsx) shows a dropdown, a right-click target and a nested menu sharing one panel. It uses React and @base-ui/react. Apply the host’s raised surface, shadow, padding, focus and highlighted-row styles. Keep an accessible actions button for touch and keyboard use.

1. Keep the trigger still while measuring. Portal the layer outside clipping ancestors. The positioner owns placement and collisions. Put **pop** on the inner popup. Keep the positioner’s transform untouched.
2. Read the final data-side and --transform-origin supplied by the positioning system. For another library, bridge its resolved origin variable and enter/exit attributes. An aligned menu grows from its trigger, a context menu from the pointer, and a submenu from its parent row. Origins may sit inside or just outside the popup. Never clamp them to a preset corner.
3. Use 8 px collision padding, 4 px offset and 6 px for submenus. Set alignOffset to zero explicitly for Base UI context menus. Constrain tall menus to the available height and scroll inside.
4. Fade from opacity 0 and scale 0.96, starting 4 px toward the anchor. Below starts at y −4, above at y +4, right at x −4 and left at x +4. Enter in 180 ms and return in 120 ms. Use the same rule for popovers, selects, pickers and tooltips.
5. Keep the layer mounted through its ending state. Let the primitive handle dismissal, pointer travel and focus return. A plain mount can use @starting-style for entry. An exit needs a presence lifecycle. Avoid adding a second scale or fade through a motion wrapper.

## In-place changes

Use the existing implementations in foundations/design-system/interactions when available. They share lib/motion.ts and use motion/react.

- **BlurSwap** for a changing label such as Copy → Copied. Crossfade over 220 ms. The old text rises 3 px into 4 px blur, the new text sharpens from below and the width follows. Keep the button mounted.
- **SidebarSwap** for entering Settings. Move outgoing navigation left and bring the new content from the right, with 12 px travel and 8 px blur over 300 ms. Reverse on back. Keep the outgoing layer inert and the workspace header fixed.

## Verify before shipping

- Type a draft, sort and refetch. No replay or lost focus. Navigate and change scope and layout separately. Each should trigger one arrival.
- Open near each edge, right-click low and far right, and force a submenu to flip left. After settling, add the popup’s viewport position to its computed transform origin. For a context menu that point should match the pointer within 2 px. Inspect the first frame and exit too.
- Move diagonally into the submenu. Test arrows, Escape one layer at a time, restored trigger focus, rapid reopen and a short viewport. Check both writing directions when supported.
- With reduced motion, remove travel, scaling, blur, width animation and stagger. Keep a fade only if the product allows it. Honor a global instant-motion policy.

Source: Alabasta 1.0, foundation 444cda9. See DESIGN.md, src/styles/app.css, src/styles/product/tokens.css, src/lib/motion.ts and the shell and UI components. These portable examples preserve the documented fades. Alabasta’s global reduced-motion rule also zeroes CSS durations.
