import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/utils";
import { Kbd } from "./kbd";

/** Wrap the app once so adjacent tooltips open instantly after the first. */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <BaseTooltip.Provider delay={400} timeout={500}>
      {children}
    </BaseTooltip.Provider>
  );
}

export type TooltipHint = { label: ReactNode; shortcut?: string[] };

/** A dark chip with an optional shortcut. The trigger element is the child. */
export function Tooltip({
  label,
  shortcut,
  side = "top",
  disabled = false,
  children,
}: TooltipHint & {
  disabled?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  children: ReactElement;
}) {
  return (
    <BaseTooltip.Root disabled={disabled}>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} className="z-50">
          <BaseTooltip.Popup
            role="tooltip"
            className={cn(
              "flex min-h-7 max-w-xs select-none items-center gap-1.5 rounded-input bg-tooltip px-2.5 py-1.5 text-meta font-medium text-tooltip-ink inset-ring inset-ring-tooltip-edge pop",
              "data-[instant]:transition-none",
              disabled && "hidden",
            )}
          >
            {label}
            {shortcut?.length ? (
              <span className="flex items-center gap-0.5">
                {shortcut.map((key, index) => (
                  <Kbd key={`${key}-${index}`} className="h-4 min-w-4 bg-tooltip-edge px-1 text-tooltip-ink">
                    {key}
                  </Kbd>
                ))}
              </span>
            ) : null}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
