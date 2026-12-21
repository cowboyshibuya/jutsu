/**
 * The floating-layer motion for layers animated from JS (motion/react). It mirrors
 * --motion-pop-in, --motion-pop-out, --pop-scale and --ease-interaction in
 * styles/tokens.css, which the CSS `pop` utility uses: change them together.
 */
export const pop = {
  in: 0.18,
  out: 0.12,
  scale: 0.96,
  ease: [0.23, 1, 0.32, 1] as [number, number, number, number],
};

/**
 * The sidebar trading places with Settings' navigation (and back): the old contents blur out and
 * drift away as the new ones sharpen in from the other side, a bolder blurSwap.
 */
export const shellSwap = {
  duration: 0.3,
  blur: 8,
  shift: 12,
  ease: pop.ease,
};

/**
 * Text that changes in place (a date's format, "Copied"): the old value blurs and drifts up as
 * the new one sharpens in from below, and the width follows. Reduced motion keeps the fade.
 */
export const blurSwap = {
  duration: 0.22,
  blur: 4,
  shift: 3,
  ease: pop.ease,
};
