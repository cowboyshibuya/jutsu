import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * Text fields. One geometry for every single-line control (Input, FieldTrigger, search):
 * 32px, an 8px radius, 10px inset, 13px text on the `field` face (Interfere's input group).
 * Mobile text stays 16px so Safari does not zoom the page.
 */
export const fieldClass =
  "field flex h-control w-full min-w-0 items-center rounded-input px-2.5 text-base text-ink placeholder:text-ink-disabled md:text-label";

export function Input({
  className,
  invalid,
  leading,
  appearance = "field",
  "aria-invalid": ariaInvalid = invalid || undefined,
  ...props
}: ComponentProps<"input"> & { invalid?: boolean; leading?: ReactNode; appearance?: "field" | "search" }) {
  // Search inside a menu: no edge and no ring, it reads as the menu's first line.
  const geometry = appearance === "search"
    ? "flex h-7 w-full min-w-0 items-center bg-transparent px-2 text-base text-ink disabled:opacity-50 md:text-label"
    : fieldClass;
  if (leading) {
    return (
      <div aria-invalid={ariaInvalid} data-disabled={props.disabled || undefined} className={cn(geometry, "gap-1.5", className)}>
        <span aria-hidden className="shrink-0 text-ink-muted [&_svg]:size-3.5">{leading}</span>
        <input aria-invalid={ariaInvalid} className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-disabled" {...props} />
      </div>
    );
  }
  return <input aria-invalid={ariaInvalid} className={cn(geometry, className)} {...props} />;
}

/** Multiline: grows with its content up to 45% of the screen, then scrolls. */
export function Textarea({ className, invalid, ...props }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "field field-sizing-content min-h-20 max-h-[45vh] w-full resize-none rounded-input px-2 py-1.5 text-base text-ink placeholder:text-ink-disabled md:text-label",
        className,
      )}
      {...props}
    />
  );
}

/** A field-shaped button that opens something (a select, a date, a picker). The caller owns the popup. */
export function FieldTrigger({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn(fieldClass, "gap-2 text-left", className)} {...props} />;
}

/** Title field for creation dialogs and detail pages: no chrome, the caret is the focus. */
export function TitleInput({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={1}
      className={cn(
        "field-sizing-content w-full resize-none border-none bg-transparent py-1 text-title font-semibold tracking-tight text-ink-heading outline-none placeholder:text-ink-disabled",
        className,
      )}
      {...props}
    />
  );
}
