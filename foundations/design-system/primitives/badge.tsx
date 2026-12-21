import type { ComponentProps, CSSProperties } from "react";
import { cn } from "../lib/utils";

/**
 * Badge — Interfere's: 20px, 6px inset, a 4px radius, 12px text. `subtle` sits on the component
 * fill, `outline` on a hairline. An optional dot carries a colour (a label's), so the text stays
 * neutral and colour never carries meaning alone.
 */
export function Badge({
  color,
  variant = "subtle",
  className,
  children,
  ...props
}: ComponentProps<"span"> & { color?: string; variant?: "subtle" | "outline" }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1.5 max-w-full whitespace-nowrap rounded-chip px-1.5 text-meta text-ink-muted",
        variant === "subtle" ? "bg-subtle" : "inset-ring inset-ring-line",
        className,
      )}
      {...props}
    >
      {color ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-(--dot)" style={{ "--dot": color } as CSSProperties} /> : null}
      {children}
    </span>
  );
}
