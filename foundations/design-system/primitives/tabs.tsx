import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

export const Tabs = BaseTabs.Root;
export const TabsPanel = BaseTabs.Panel;

/**
 * Peer views of the same content (Interfere's tabs). `pill`: a 28px track in the component fill
 * with a white indicator on the resting shadow that slides between triggers, inset 2px so its
 * edge and shadow show on every side (the track scrolls, so it clips what reaches its edge);
 * `chip` is its older name. `underline`: a quiet underline inside a page. Workspace tabs carry their own surface.
 */
export function TabsList({
  variant = "pill",
  className,
  children,
  ...props
}: ComponentProps<typeof BaseTabs.List> & { variant?: "pill" | "underline" | "chip" | "workspace" }) {
  return (
    <BaseTabs.List
      data-variant={variant}
      className={cn(
        "group/tabs relative flex max-w-full select-none items-center overflow-x-auto",
        (variant === "pill" || variant === "chip") && "w-fit rounded-control bg-subtle p-0.5",
        variant === "underline" && "gap-1 border-b border-line-divider",
        // The scroll box clips on both axes: a little room inside it (given back outside) keeps the selected tab's shadow whole.
        variant === "workspace" && "-m-1 min-w-0 gap-1 p-1 [scrollbar-width:none]",
        className,
      )}
      {...props}
    >
      {children}
      {variant !== "workspace" && (
        <BaseTabs.Indicator
          className={cn(
            "absolute left-(--active-tab-left) w-(--active-tab-width) transition-[left,width] duration-200 ease-out-quart",
            variant === "pill" || variant === "chip"
              ? "top-0.5 z-0 h-control-sm rounded-chip bg-button-neutral shadow-card"
              : "-bottom-px h-0.5 bg-ink",
          )}
        />
      )}
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...props }: ComponentProps<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={cn(
        "relative z-10 inline-flex h-control-md shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-label font-medium text-ink-muted outline-none",
        "group-data-[variant=pill]/tabs:h-control-sm group-data-[variant=pill]/tabs:rounded-chip group-data-[variant=chip]/tabs:h-control-sm group-data-[variant=chip]/tabs:rounded-chip",
        "hover:text-ink data-[active]:text-ink focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-3.5",
        "group-data-[variant=underline]/tabs:rounded-none",
        className,
      )}
      {...props}
    />
  );
}
