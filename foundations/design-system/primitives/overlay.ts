import { cn } from "../lib/utils";

/**
 * One surface for every floating layer — menus, popovers, selects, pickers (Interfere's menu):
 * opaque, a 10px radius, the extra-large shadow whose half-pixel edge is the outline, a 4px inset,
 * a quick scale-in from its origin. Overlays are never glass over dense content.
 */
export const overlaySurface = cn(
  "z-50 overflow-hidden rounded-menu bg-raised p-1 text-ink shadow-popover outline-none pop",
);

/** Every row inside an overlay: 28px, a 6px radius, 13px labels at 450; the highlight is the hover fill. */
export const menuItem = cn(
  "relative flex h-row cursor-default select-none items-center gap-2 rounded-field ps-2 pe-1.5 text-label font-book text-ink outline-none transition-colors duration-100",
  "data-[highlighted]:bg-hover data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&_svg]:size-3.5 [&_svg]:shrink-0",
);

export const menuSeparator = "-mx-1 my-1 h-px bg-line-divider";
export const menuLabel = "px-2 pb-0.5 pt-1.5 text-meta font-medium uppercase tracking-wide text-ink-disabled";

export const floatingContent = cn(overlaySurface, "w-72 max-w-(--available-width) max-h-(--available-height) overflow-y-auto p-3");

export type OverlayPlacement = {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
};
