import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/** 14px, 4px radius: a white face on its edge at rest, flat brand blue with a drawn mark when checked or mixed. */
export function Checkbox({ className, ...props }: ComponentProps<typeof BaseCheckbox.Root>) {
  return (
    <BaseCheckbox.Root
      className={cn(
        "checkbox-control inline-flex size-3.5 shrink-0 items-center justify-center rounded-chip bg-field-fill text-brand-ink shadow-card outline-none press",
        "transition-[background-color,box-shadow] duration-150 data-[checked]:bg-brand data-[checked]:shadow-none data-[indeterminate]:bg-brand data-[indeterminate]:shadow-none data-[checked]:hover:bg-brand-hover data-[indeterminate]:hover:bg-brand-hover",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-surface data-[disabled]:bg-subtle data-[disabled]:shadow-none data-[disabled]:data-[checked]:opacity-60",
        className,
      )}
      {...props}
    >
      <svg aria-hidden viewBox="0 0 12 12" fill="none" className="relative size-2.5">
        <path className="checkbox-mark checkbox-check" d="M2.1 6.2 4.75 8.7 9.9 3.35" pathLength="1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path className="checkbox-mark checkbox-dash" d="M2.25 6h7.5" pathLength="1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </BaseCheckbox.Root>
  );
}
