import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know the token names, or it reads `text-meta` (a size) and `text-ink`
 * (a colour) as the same utility and drops one of them.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: { "bg-image": ["bg-button-gloss"] },
    theme: {
      text: ["meta", "label", "body", "section", "title", "display"],
      radius: ["control", "control-lg", "input", "card", "row", "chip", "field", "menu"],
      shadow: [
        "highlight",
        "card",
        "border",
        "large",
        "popover",
        "dialog",
        "toast",
        "button-primary",
        "button-neutral",
        "checkbox-on",
      ],
      spacing: ["control", "control-sm", "control-md", "control-lg", "row", "sidebar", "shell"],
      "font-weight": ["book"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
