import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { ReactNode, Ref } from "react";
import { shellSwap } from "../lib/motion";

/**
 * SidebarSwap — the sidebar's contents trading places (the workspace navigation and Settings'):
 * the old blur out and drift away as the new sharpen in from the other side. `forward` is the
 * way in (into Settings): the new contents come from the right and the old leave to the left;
 * the way back mirrors it. Reduced motion keeps the cross-fade.
 */
export function SidebarSwap({
  swapKey,
  forward,
  children,
}: {
  swapKey: string;
  forward: boolean;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <AnimatePresence initial={false} mode="popLayout" custom={forward}>
        <SwapLayer key={swapKey} forward={forward}>
          {children}
        </SwapLayer>
      </AnimatePresence>
    </div>
  );
}

/** One side of the swap. Leaving, it is inert, so its links are neither reachable nor announced twice. */
function SwapLayer({
  forward,
  children,
  ref,
}: {
  forward: boolean;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  const still = useReducedMotion();
  const present = useIsPresent();
  const blur = still ? "blur(0px)" : `blur(${shellSwap.blur}px)`;
  const shift = still ? 0 : shellSwap.shift;
  return (
    <motion.div
      ref={ref}
      inert={!present}
      className="flex min-h-0 flex-1 flex-col"
      custom={forward}
      variants={{
        enter: (way: boolean) => ({ opacity: 0, x: way ? shift : -shift, filter: blur }),
        shown: { opacity: 1, x: 0, filter: "blur(0px)" },
        leave: (way: boolean) => ({ opacity: 0, x: way ? -shift : shift, filter: blur }),
      }}
      initial="enter"
      animate="shown"
      exit="leave"
      transition={{ duration: shellSwap.duration, ease: shellSwap.ease }}
    >
      {children}
    </motion.div>
  );
}
