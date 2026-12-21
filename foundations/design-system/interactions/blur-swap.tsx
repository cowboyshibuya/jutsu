import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { blurSwap } from "../lib/motion";
import { cn } from "../lib/utils";

/**
 * BlurSwap — text that changes in place. Give each state its own `swapKey`: the old content
 * blurs out upward while the new one sharpens in from below, and the box eases to its new width.
 * Reduced motion keeps only the crossfade.
 */
export function BlurSwap({
  swapKey,
  children,
  className,
}: {
  swapKey: string;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const hidden = (direction: 1 | -1) =>
    reduce
      ? { opacity: 0 }
      : { opacity: 0, filter: `blur(${blurSwap.blur}px)`, y: blurSwap.shift * direction };
  const transition = { duration: blurSwap.duration, ease: blurSwap.ease };
  return (
    <motion.span
      layout={!reduce}
      transition={transition}
      className={cn("relative inline-grid overflow-hidden", className)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={swapKey}
          initial={hidden(1)}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          exit={hidden(-1)}
          transition={transition}
          className="col-start-1 row-start-1 inline-flex items-center gap-1 whitespace-nowrap"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
