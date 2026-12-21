import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/** A key: Interfere's 20px cap (16px inside tooltips), a 4px radius, 12px medium, on the component fill. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-chip bg-subtle px-1.5 font-sans text-meta leading-none font-medium tabular-nums text-ink-muted", className)}
      {...props}
    />
  );
}
