import { Button } from "../primitives/button";
import { Tooltip } from "../primitives/tooltip";
import { cn } from "../lib/utils";

export const NAVIGATION_SIDEBAR_ID = "workspace-sidebar";
export const PROPERTIES_SIDEBAR_ID = "entity-properties";
export const PEEK_PROPERTIES_SIDEBAR_ID = "peek-properties";

/** The rounded window and folding rail, mirrored for the properties sidebar. */
export function SidebarToggle({
  side,
  open,
  onToggle,
  controls,
  className,
  showHint = true,
  panel = side === "left" ? "sidebar" : "properties",
}: {
  side: "left" | "right";
  /** What it folds; a left-hand properties column names itself. */
  showHint?: boolean;
  panel?: "sidebar" | "properties";
  open: boolean;
  onToggle: () => void;
  controls: string;
  className?: string;
}) {
  const label = `${open ? "Hide" : "Show"} ${panel}`;
  const key = panel === "sidebar" ? "B" : "I";
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <Tooltip disabled={!showHint} label={label} shortcut={[mac ? "⌘" : "Ctrl", key]}>
      <Button
        type="button"
        variant="transparent"
        size="icon"
        aria-label={label}
        aria-expanded={open}
        aria-keyshortcuts={`Meta+${key} Control+${key}`}
        aria-controls={controls}
        onClick={onToggle}
        className={cn("group/sidebar-toggle size-8", className)}
      >
        <PanelGlyph side={side} open={open} />
      </Button>
    </Tooltip>
  );
}

/**
 * The window with its folding rail. Inside a `group/sidebar-toggle` the rail grows or shrinks on
 * hover, previewing what a click does.
 */
export function PanelGlyph({
  side,
  open,
  className,
}: {
  side: "left" | "right";
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className={cn(side === "right" && "-scale-x-100", className)}
    >
      <rect x="2.25" y="3.25" width="15.5" height="13.5" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <rect
        x="5"
        y="6"
        width="3"
        height="8"
        rx="1.5"
        fill="currentColor"
        className={cn(
          "origin-left [transform-box:fill-box] opacity-70 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out-quart",
          open
            ? "group-hover/sidebar-toggle:scale-x-60"
            : "scale-x-60 group-hover/sidebar-toggle:scale-x-100",
        )}
      />
    </svg>
  );
}
