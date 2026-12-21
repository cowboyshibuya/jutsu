import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";
import { floatingContent, type OverlayPlacement } from "./overlay";

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export function PopoverContent({
  className,
  align = "start",
  side,
  sideOffset = 4,
  anchor,
  ...props
}: ComponentProps<typeof BasePopover.Popup> & OverlayPlacement & {
  /** Positions against this element instead of the trigger (a popover opened from a menu). */
  anchor?: ComponentProps<typeof BasePopover.Positioner>["anchor"];
}) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner anchor={anchor} align={align} side={side} sideOffset={sideOffset} collisionPadding={8} className="z-50">
        <BasePopover.Popup className={cn(floatingContent, className)} {...props} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
