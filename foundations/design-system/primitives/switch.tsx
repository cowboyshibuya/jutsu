import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/** Interfere's switch: a 24×16 track with a 12px knob and 2px inset; a component fill off, brand on. */
export function Switch({ className, ...props }: ComponentProps<typeof BaseSwitch.Root>) {
  return (
    <BaseSwitch.Root
      className={cn(
        "relative inline-flex h-4 w-6 shrink-0 rounded-full bg-subtle outline-none transition-colors duration-150",
        "hover:bg-pressed data-[checked]:bg-brand data-[checked]:hover:bg-brand-hover data-[disabled]:opacity-50",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="absolute start-0.5 top-0.5 size-3 rounded-full bg-knob shadow-card transition-transform duration-150 ease-out-quart data-[checked]:translate-x-2 rtl:data-[checked]:-translate-x-2 motion-reduce:transition-none" />
    </BaseSwitch.Root>
  );
}
