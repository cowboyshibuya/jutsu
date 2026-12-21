---
name: shell-interactions
description: Review how the app shell, menus and dialogs interact. Use for nested focus, keyboard dismissal, pointer travel, overlays in drawers and clipping at viewport edges.
---

# Shell interactions

Start at the product's DESIGN.md and the installed design-system package. Find the existing AppShell, NavRow, SidebarToggle, MenuContent, PageArrival and motion tokens. Extend the owner of the behavior. In a shared ecosystem check the identity package before touching a re-export. Preserve local product decisions. See the [source examples](../../../foundations/design-system/README.md) in a Jutsu checkout.

For entrance timing, transform origins and swaps, use [interface-motion](../interface-motion/SKILL.md).

## Inspect first

1. Reproduce the exact route, viewport, input method, motion preference and theme. Capture the trigger and popup rectangles during opening and after settling. Check which ancestor scrolls or clips.
2. Identify what should move. During a menu entrance the anchor stays fixed. During desktop collapse the panel expands. Opening a mobile drawer leaves the page geometry unchanged. A row gains tone on hover while its icon, baseline and width stay fixed.
3. Identify the interaction already responsible for the transition. A page inside an animated outlet must not replay arrival on each child or in-place data update.

## Menus

- Reuse the same MenuContent, surface and pop utility for dropdowns and right-click menus. Keep the Base UI portal, positioner and popup separate. The positioner handles collisions. Animate the popup. Keep it mounted through the ending state.
- Read the resolved side and `--transform-origin` after layout. An aligned dropdown grows from its trigger edge. A context menu grows from the pointer. On a constrained screen the origin can fall inside the popup. Never force it back to a corner. A submenu may flip horizontally.
- The reference entrance fades from scale 0.96 and travels 4 px from the anchor. Use 180 ms in, 120 ms out and the shared interaction curve. Keep 8 px collision padding, 4 px dropdown spacing and 6 px submenu spacing. Use opacity only with reduced motion.
- Verify arrow navigation, Escape one layer at a time, focus return, right-click near the bottom corner and pointer travel into the submenu. Test a long menu in a short viewport. A menu inside a drawer must close before the drawer does.

## Navigation

Use the [sidebar skill](../sidebar/SKILL.md) for sizing, folding, persistence, shortcuts and drawer focus. Check dismissal order across layers here.

## Page and text

Use the page path, product scope and layout as arrival identity. Keep filters, selection and sorting out. Reuse PageArrival once at the outlet. The reference rises 4 px from 2 px blur over 280 ms. Keep inputs mounted. BlurSwap is for text changing in place, with 3 px travel and 4 px blur over 220 ms. Reduced motion keeps a fade.

## Drawer and command palette

On a narrow viewport open the drawer, launch Commands from inside it, search for a different project and press Enter. The drawer must stay closed and the new task action must accept a tap immediately. Cancel the Enter event when the command takes focus away from the palette so the browser cannot also activate the restored toggle.

## Never ship

Block a change if a menu scales from the wrong edge, pointer travel closes its parent, an invisible panel receives focus, a transition drops draft input, or changing the viewport rewrites the desktop preference. Add the failing sequence to the owning package's tests. Run the host checks. For the reference motion tokens use the [Playwright popup check](../../../foundations/design-system/examples/check-popup.mjs).

Report the reproduced behavior, owner, tested widths and inputs, any unverified states and **Block** or **Approve**.
