# Product design system

Editable React 19 and Tailwind 4 source. Take individual components and their imports, or copy this directory into a private workspace package. Each project owns its imports, tokens and changes.

1. For a package, rename @example/design-system in package.json to the product scope, register it in the workspace and declare it in the app. Use a bundler that handles TSX source from workspace packages. Check client boundaries in server-rendered apps.
2. Set a unique storageScope in [lib/scope.ts](lib/scope.ts). Adapt [identity.css](styles/identity.css) for typography, palette, spacing and shape. To start from the compact reference, clear those overrides and load Inter Variable and Geist Mono Variable locally. Keep decisions in the product’s DESIGN.md.
3. Import the theme once, after Tailwind. Replace any previous UI foundation token imports after comparing the values. Use the same product scope throughout.

```css
@import "tailwindcss";
@import "@alabasta/design-system/theme.css";
```

```tsx
import { Button } from "@alabasta/design-system/primitives/button";
import { Input } from "@alabasta/design-system/primitives/input";
import { Badge } from "@alabasta/design-system/primitives/badge";

export function ProjectActions({ saving }: { saving: boolean }) {
  return (
    <>
      <Badge>Draft</Badge>
      <Input aria-label="Project name" name="name" required />
      <Button type="submit" variant="primary" loading={saving} loadingLabel="Saving">
        Save changes
      </Button>
    </>
  );
}
```

Use secondary for ordinary actions, tertiary for lighter emphasis and transparent for quiet controls. Reserve brand for deliberate emphasis. Use danger-subtle to enter a destructive flow and danger for the confirmation. Warning calls attention to a risky action. Name icon-only buttons with aria-label. Compact xs, sm, md and lg are 24, 28, 32 and 40 px.

## Reuse by need

- [UI blocks](../ui/blocks/) include PageHeader, Metric and EmptyState. Point their utility import to the local cn helper. The package exports it under /cn.
- [Sidebar](../../skills/interface/sidebar/SKILL.md) includes a [working composition](../../skills/interface/sidebar/assets/sidebar.tsx) and [Playwright checks](../../skills/interface/sidebar/assets/check-sidebar.mjs). Set onSearch to enable the search button and Cmd/Ctrl+K. Set inspectorKind to document for a separately remembered fold. Only enable shortcutsInFields when plain inputs should share shell shortcuts.
- [Custom icons](../../skills/interface/custom-icons/SKILL.md) includes artwork and mappings. Copy only what the product needs. Keep semantic names in the product.
- [Examples](examples/) are optional source snippets. Board and Inspector use the same hash router and local task model. Pass useRoute() and the loaded tasks to both, plus commit to Inspector. Import board.css after the theme and include the examples in Tailwind source scanning. Replace the local demo provider and hash router in a real app. Commands accepts actions inside the shell and closes the mobile drawer before navigation.
- For products sharing a style, such as Tomcabs and Sybil, keep shared tokens and artwork in one family package. Re-export through each product’s own design system. Keep storage, domain mappings and product exceptions local.

## Interaction checks

Use [interface-motion](../../skills/interface/interface-motion/SKILL.md) for timing and origin rules. This package already includes the motion CSS. Follow [shell-interactions](../../skills/interface/shell-interactions/SKILL.md). The reference uses these values.

- Keep dropdown and context menu positioning on Base UI's positioner. The popup reads its resolved origin after collision handling. The entrance takes 180 ms and the exit takes 120 ms. Keep focus restoration and nested Escape handling intact.
- Reuse the shell, row and toggle together. Preserve the 232 px desktop sidebar, fixed icon slots and aligned workspace and page headers. Cmd/Ctrl+B toggles navigation. Cmd/Ctrl+I toggles an available inspector. Below 48rem the sidebar overlays the page without changing desktop preferences.
- Use PageArrival once per outlet. Change path, scope or layout for genuine navigation. Sorting or typing should preserve the current view. Use BlurSwap for changing labels and SidebarSwap for Settings. Check reduced motion after changing any effect.

Run the host typecheck and build. Include [contracts.tsx](examples/contracts.tsx) in typechecking to exercise button props. In Playwright Chromium, call checkPopup(page, menuLocator) after opening a dropdown or pass the right-click coordinates as the third argument for a context menu. The [helper](examples/check-popup.mjs) assumes the reference timing, standard motion and a fixed viewport. Test narrow and wide, light and dark, keyboard and reduced motion separately.

Adapted from Alabasta 1.0. Preserve the behavior that made the original work while choosing the product’s own appearance.
