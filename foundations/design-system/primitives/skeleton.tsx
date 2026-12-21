import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden className={cn("motion-safe:animate-pulse rounded-field bg-subtle", className)} {...props} />;
}
