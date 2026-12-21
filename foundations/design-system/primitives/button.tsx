import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle, X } from "lucide-react";
import type { ComponentProps, ComponentType, ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * Button — the one pressable control, after the Interfere system: flat faces, 13px/500 labels,
 * radius by height (6px up to 28px, 8px from 32px), or a pill.
 *
 * Variants: primary (the inverted solid), secondary (white with the resting shadow), tertiary
 * (a component fill), brand (blue), danger, danger-subtle, warning, transparent. `ghost`,
 * `outline` and `danger-ghost` are the older names for transparent, secondary and danger-subtle.
 * Sizes: xs 24 · sm 28 · md 32 · lg 40, and their square icon sizes.
 */
const transparent = "bg-transparent text-ink-muted hover:bg-hover hover:text-ink active:bg-pressed";
const secondary = "bg-button-neutral text-ink shadow-card hover:bg-button-neutral-hover active:bg-pressed";
const dangerSubtle = "bg-transparent text-danger-ink hover:bg-danger-soft-hover active:bg-danger-soft-hover";

export const buttonVariants = cva(
  [
    "group relative isolate inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap",
    "text-label font-medium outline-none press",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
    "disabled:pointer-events-none data-[disabled]:pointer-events-none",
    // A busy button keeps its own face; only a truly disabled one turns inert.
    "not-aria-busy:disabled:bg-subtle not-aria-busy:disabled:text-ink-inert not-aria-busy:disabled:shadow-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary-fill text-primary-ink hover:bg-primary-fill-hover active:bg-primary-fill-pressed",
        secondary,
        outline: secondary,
        tertiary: "bg-subtle text-ink-muted hover:bg-pressed hover:text-ink active:bg-selected-hover",
        brand: "bg-brand text-brand-ink hover:bg-brand-hover active:bg-brand-hover",
        danger: "bg-danger text-brand-ink hover:bg-danger-hover active:bg-danger-hover",
        "danger-subtle": dangerSubtle,
        "danger-ghost": dangerSubtle,
        warning: "bg-warning-fill text-brand-ink hover:bg-warning-hover",
        transparent,
        ghost: transparent,
      },
      size: {
        xs: "h-control-sm gap-1 rounded-control px-2 [&_svg]:size-3.5",
        sm: "h-control-md gap-1.5 rounded-control px-2.5 [&_svg]:size-3.5",
        md: "h-control gap-1.5 rounded-control-lg px-3 [&_svg]:size-4",
        lg: "h-control-lg gap-1.5 rounded-control-lg px-4 [&_svg]:size-4",
        "icon-xs": "size-control-sm rounded-control [&_svg]:size-3.5",
        "icon-sm": "size-control-md rounded-control [&_svg]:size-3.5",
        icon: "size-control rounded-control-lg [&_svg]:size-4",
        "icon-lg": "size-control-lg rounded-control-lg [&_svg]:size-4",
      },
      shape: {
        rounded: "",
        pill: "rounded-full",
      },
    },
    compoundVariants: [
      // A transparent button stays transparent when disabled; only its text fades.
      { variant: ["transparent", "ghost", "danger-subtle", "danger-ghost"], className: "not-aria-busy:disabled:bg-transparent" },
    ],
    defaultVariants: { variant: "secondary", size: "md", shape: "rounded" },
  },
);

type IconComponent = ComponentType<{ className?: string }>;

type IconSize = "icon-xs" | "icon-sm" | "icon" | "icon-lg";
type Name = { "aria-label": string } | { "aria-labelledby": string };
type ButtonSize = { size?: Exclude<VariantProps<typeof buttonVariants>["size"], IconSize> }
  | ({ size: IconSize } & Name);
export type ButtonProps = ButtonSize & ComponentProps<typeof BaseButton> &
  VariantProps<typeof buttonVariants> & {
    /** Keeps the width, blocks activation and exposes aria-busy. */
    loading?: boolean;
    /** An optional progress label, shown beside the spinner. */
    loadingLabel?: ReactNode;
    leadingIcon?: IconComponent;
    trailingIcon?: IconComponent;
    className?: string;
    children?: ReactNode;
  };

export function Button({
  className,
  variant,
  size,
  shape,
  loading = false,
  loadingLabel,
  leadingIcon: Leading,
  trailingIcon: Trailing,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      className={cn(buttonVariants({ variant, size, shape }), className)}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      {...props}
    >
      <span className="inline-grid min-w-0 place-items-center gap-[inherit]">
        <span aria-hidden={loading && loadingLabel ? true : undefined} className={cn("col-start-1 row-start-1 inline-flex min-w-0 max-w-full items-center gap-[inherit]", loading && "opacity-0")}>
          {Leading ? <Leading aria-hidden /> : null}
          {children}
          {Trailing ? <Trailing aria-hidden /> : null}
        </span>
        {loadingLabel || loading ? (
          <span aria-hidden={!loading || !loadingLabel} className={cn("col-start-1 row-start-1 inline-flex min-w-0 max-w-full items-center gap-[inherit]", !loading && "invisible")}>
            <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
            {loadingLabel}
          </span>
        ) : null}
      </span>
    </BaseButton>
  );
}

/** The loading mark: an infinity stroke that chases itself. */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("size-6", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M 12 12 C 14 8.5 19 8.5 19 12 C 19 15.5 14 15.5 12 12 C 10 8.5 5 8.5 5 12 C 5 15.5 10 15.5 12 12 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength="100"
        style={{ strokeDasharray: "15 85", animation: "spinner-move 1s linear infinite, spinner-dash 2s ease-in-out infinite" }}
      />
    </svg>
  );
}

/** Close, dismiss and clear: an icon-only ghost button with a name. */
export function CloseButton({ className, "aria-label": label = "Close", ...props }: ComponentProps<typeof BaseButton>) {
  return (
    <BaseButton aria-label={label} className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), className)} {...props}>
      <X aria-hidden />
    </BaseButton>
  );
}
