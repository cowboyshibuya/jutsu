import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn } from "../lib/utils";

const sizes = {
  // tokens-ignore: initials inside 16px and 20px avatars sit below the 12px text floor by design
  xs: "size-4 text-[8px]",
  // tokens-ignore: see above
  sm: "size-5 text-[10px]",
  md: "size-6 text-meta",
  lg: "size-8 text-label",
  xl: "size-14 text-title",
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() || "?";
}

/** A person, an agent or the product. Everyone is round; the product wears the brand gradient. */
export function Avatar({
  name,
  src,
  kind = "user",
  size = "md",
  className,
}: {
  name: string;
  src?: string | null;
  kind?: "user" | "agent" | "brand";
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <BaseAvatar.Root
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-book",
        kind === "brand" ? "bg-brand-gradient font-semibold text-brand-ink" : "bg-subtle text-ink-muted",
        sizes[size],
        className,
      )}
    >
      {src ? <BaseAvatar.Image src={src} alt="" className="size-full object-cover" /> : null}
      <BaseAvatar.Fallback>{initials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}

/** A workspace or product mark: its logo, or its first letter on its colour. */
export function EntityMark({
  name,
  color,
  src,
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  src?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      // The fill is the entity's own colour, chosen by its owner: data, not a design value.
      style={src ? undefined : { backgroundColor: color }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md font-bold text-brand-ink",
        !color && !src && "bg-ink-muted",
        // tokens-ignore: a 10px initial inside a compact mark, below the text floor by design
        (size === "xs" || size === "sm") && "text-[10px]",
        size === "xs" && "size-4 rounded-sm",
        size === "sm" && "size-5",
        size === "md" && "size-6 text-meta",
        size === "lg" && "size-10 rounded-field text-section",
        size === "xl" && "size-14 rounded-card text-title",
        className,
      )}
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : name.slice(0, 1).toUpperCase()}
    </span>
  );
}
