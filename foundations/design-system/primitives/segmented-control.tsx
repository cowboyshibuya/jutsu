import { motion, useReducedMotion } from "motion/react";
import { type ComponentType, useId } from "react";
import { pop } from "../lib/motion";
import { Tooltip } from "./tooltip";
import { cn } from "../lib/utils";

export type SegmentOption<V extends string> = { value: V; label: string; icon?: ComponentType<{ className?: string }> };

/**
 * SegmentedControl — a few exclusive choices side by side (layout, theme), Interfere's: the same
 * 28px track as the tabs, the current choice a white face on the resting shadow that slides
 * between choices as the tabs' indicator does. `iconsOnly`
 * keeps just the icons, with the label as a tooltip.
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  label,
  iconsOnly = false,
  className,
}: {
  options: SegmentOption<V>[];
  value: V;
  onChange: (value: V) => void;
  label: string;
  iconsOnly?: boolean;
  className?: string;
}) {
  // One white face slides to the chosen segment, at the tab bar's pace (200ms, the interaction ease).
  const face = useId();
  const still = useReducedMotion();
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex h-control-md max-w-full items-center rounded-control bg-subtle p-0.5", className)}>
      {options.map(({ value: option, label: optionLabel, icon: Icon }) => {
        const button = (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            tabIndex={value === option ? 0 : -1}
            onKeyDown={(event) => {
              const index = options.findIndex(item => item.value === option);
              const step = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 :
                ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
              if (!step) return;
              event.preventDefault();
              const next = (index + step + options.length) % options.length;
              event.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
              onChange(options[next].value);
            }}
            aria-label={optionLabel}
            onClick={() => onChange(option)}
            className={cn(
              "relative flex h-full items-center justify-center rounded-chip text-label font-medium text-ink-muted outline-none transition-colors duration-200 ease-out-quart hover:text-ink focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-3.5",
              iconsOnly ? "aspect-square" : "px-2.5",
              value === option && "text-ink",
            )}
          >
            {value === option ? (
              <motion.span
                aria-hidden
                layoutId={face}
                transition={{ duration: still ? 0 : 0.2, ease: pop.ease }}
                className="absolute inset-0 rounded-chip bg-button-neutral shadow-card"
              />
            ) : null}
            <span className="relative flex items-center gap-1.5">
              {Icon ? <Icon /> : null}
              {iconsOnly ? null : optionLabel}
            </span>
          </button>
        );
        return iconsOnly ? (
          <Tooltip key={option} label={optionLabel}>
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}
