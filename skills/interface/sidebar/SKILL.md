---
name: sidebar
description: Build, reuse or audit an Alabasta-style navigation sidebar. Use for sidebar alignment, spacing, hover and active states, foldable groups, the folding-rail toggle, Cmd/Ctrl+B, properties shortcuts, Settings navigation and mobile drawers. Skip unrelated menu styling and general page layout.
---

# Sidebar

Start with the product’s navigation, router, shortcuts, tokens and saved preferences. [Watch the reference](assets/preview.mp4). Preserve the product’s identity and links. Adapt its existing sidebar before introducing a second shell.

## Reuse the implementation

[WorkspaceShell](assets/sidebar.tsx) composes the React 19 and Tailwind 4 [design system](../../../foundations/design-system/README.md). It needs that package or equivalent host components. Replace @example/design-system with the project package and set the product prefix in lib/scope.ts. Keep the example in a directory Tailwind scans. Mount one shell above the route outlet. Keep query changes in locationKey and the logical page in path.

- [AppShell](../../../foundations/design-system/layouts/app-shell.tsx) owns panel geometry, the workspace header, focus return and Settings transitions. Pass real workspace controls through its workspace slot when a switcher already exists.
- [NavRow and NavSection](../../../foundations/design-system/layouts/nav-row.tsx) own link states, section folding and truncation. Use stable IDs scoped to the workspace. Leave id unset for always-open sections. Keep the action outside the fold button.
- [SidebarToggle](../../../foundations/design-system/layouts/sidebar-toggle.tsx) draws the folding rail. [Shell state](../../../foundations/design-system/layouts/shell-state.tsx) owns shortcuts, persistence and the narrow-screen breakpoint. Keep both controls on that same state.
- Optional [SortableNav](assets/sortable-nav.tsx) uses @dnd-kit/core 6 and @dnd-kit/sortable 10. Activate after 5 px with a mouse or a 200 ms touch hold with 6 px tolerance. Lift the row vertically and suppress the click after dropping. Keep keyboard activation for links and offer accessible move actions when ordering matters. The host owns permissions and persistence.

## Align the frame

Measure at the default 16 px root size. Preserve the relationships if product density changes.

| Part | Compact reference |
| --- | --- |
| Sidebar | 232 px width, 16 px horizontal padding, 8 px top, 12 px bottom. Leave a 200 px row. |
| Workspace | 32 px header, 4 px between controls. Align its center with the 32 px tabs. Allow 6 px below the tabs. |
| First link | Leave 14 px below the workspace header. With tabs, Home and the breadcrumb toggle center at about y = 68 px. |
| Page | Rounded panel with 8 px outer inset. Breadcrumb bar 44 px tall, 10 px side padding, 32 px toggle. Keep the panel edge visible over sticky children. |
| Sections | 24 px between groups, 16 px in Settings. Header 28 px, label inset 8 px, action inset 4 px. Use a 1 px gap between rows. |
| Link | 28 px tall, 6 px radius, 8 px horizontal padding, 12 px medium text on a 16 px line. Center a 14 px glyph in a fixed 16 px slot. Leave 8 px to the label. |

At rest the row starts at x = 16, the section label and icon slot at 24, the icon at 25 and the link text at 48. Reserve the same slot for product marks. Let only the text shrink and truncate. Keep the header stationary and scroll the navigation independently.

## Interaction rules

- Hover changes only surface and ink over 150 ms. Active rows use selected ink and fill, including the glyph. Give active hover its own tone. Keep weight, baseline, padding and trailing controls still. Mark the current link with aria-current and draw keyboard focus inside the row.
- Show a section chevron on hover and keyboard focus. Rotate it 90° while open. Keep it visible when folded. Animate the grid track and opacity for 200 ms, make hidden links inert immediately, and release clipping after opening so dragged rows can lift. Restore saved folds without animating.
- Keep the toggle in the breadcrumb bar. On hover the open rail shrinks to 60% and the closed rail grows to 100% over 150 ms. Mirror for properties. Match Show/Hide, aria-expanded, aria-controls and the platform shortcut hint to the actual panel.
- Desktop collapse moves the width from 232 to zero and the left page inset to 8 px together over 200 ms on cubic-bezier(0.23, 1, 0.32, 1). Leave no empty strip. Reduced motion skips travel.
- Below 48rem the sidebar overlays the page with a scrim and an inside close toggle. Focus that toggle, make the rest of the shell inert and keep page geometry fixed. Close on ordinary navigation, scrim or Escape. Return focus to the visible toggle. Resizing must preserve the separate desktop preference.
- In Settings keep the workspace header fixed. Swap only the navigation over 300 ms with the outgoing layer inert. Back returns to the last valid workspace URL. Preserve native links, modified clicks and middle-click unless the product provides its own tab system.

## Keyboard and verification

Cmd or Ctrl + B toggles navigation. I with the same modifier toggles available properties. Documents start folded and remember their preference separately. K opens search only when onSearch is supplied. Foreground menus and dialogs take priority. Ignore composition, repeats, handled events and extra modifiers. Alabasta allows shortcuts in text fields. Use shortcutsInFields for that behavior in plain inputs. The portable default protects typing and rich-text editors retain formatting shortcuts.

Run [checkSidebar(page)](assets/check-sidebar.mjs) in Playwright on an isolated route with a tab, Home and an expanded group containing two SVG links. Use a fresh browser context with normal motion. Check the actual host too.

1. Hover selected and unselected rows with a long label. Check both themes and keyboard focus. Compare the icon and label rectangles before and after.
2. Reload folded, reopen, resize through 767 and 768 px, and repeat with reduced motion. Check that the closed panel never takes focus.
3. Open a drawer context menu. Escape closes the menu first and the drawer second. From the drawer, open search and press Enter on a result. The destination must accept the next tap. Avoid letting Enter click the restored toggle.

Source: Alabasta 1.0, foundation 444cda9, DESIGN.md and src/components/shell. Application routes, workspace membership, tab persistence and data mutations stay in the host.
