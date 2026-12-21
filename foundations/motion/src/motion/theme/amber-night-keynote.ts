import type { MotionTheme } from "./theme";
import { nightKeynote } from "./night-keynote";

/**
 * Amber night keynote: night keynote's navy with amber as its one warm
 * light. The haze from the top stays blue, the glow low in the frame and the glass card's foot turn
 * amber, and glowing lines are amber: a navy screen with an amber halo.
 * Text lives at the bottom: the headline and its line sit low (y 1360 and 1426, above the 1500 px
 * the platform covers), so the frame's middle belongs to the product. Type sizes and motion are
 * night keynote's.
 */
export const amberNightKeynote: MotionTheme = {
  ...nightKeynote,
  name: "amber-night-keynote",
  background: {
    ...nightKeynote.background,
    stops: ["#1c2b63", "#0b1538", "#050a1d", "#01030b"],
    wash: { x: 980, y: 1780, radius: 1000, color: "rgba(245,158,11,0.24)" },
    breath: { x: 540, y: 640, radius: 640, rgb: "120,150,255", base: 0.08, swing: 0.03, speed: 1.3 },
    grain: 0.035,
  },
  ink: { ...nightKeynote.ink, trail: "#fbbf24" },
  type: {
    ...nightKeynote.type,
    headline: { ...nightKeynote.type.headline, y: 1360 },
    line: { ...nightKeynote.type.line, y: 1426 },
  },
  glass: {
    ...nightKeynote.glass,
    rim: ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.05)", "rgba(252,211,77,0.45)"],
    bottomGlow: ["rgba(245,158,11,0.42)", "rgba(217,119,6,0.14)", "rgba(217,119,6,0)"],
  },
};
