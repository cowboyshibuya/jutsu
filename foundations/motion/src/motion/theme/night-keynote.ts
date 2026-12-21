import type { MotionTheme } from "./theme";
import { crimsonKeynote } from "./crimson-keynote";

/**
 * Night keynote: midnight navy with a blue haze from the top and a violet glow low in a corner,
 * the same thin white line art and centred type as crimson keynote. Lines glow indigo. It suits
 * products whose own interface is dark navy glass: their components sit on it without a bridge.
 * Layout, type and motion are crimson keynote's; only colour changes.
 */
export const nightKeynote: MotionTheme = {
  ...crimsonKeynote,
  name: "night-keynote",
  background: {
    base: "#01030b",
    stops: ["#1b2c6b", "#0b1640", "#040a1f", "#01030b"],
    centre: { x: 540, y: 380, radius: 1400 },
    wash: { x: 1000, y: 1760, radius: 1000, color: "rgba(124,58,237,0.34)" },
    breath: { x: 540, y: 620, radius: 640, rgb: "96,130,255", base: 0.09, swing: 0.03, speed: 1.3 },
    vignette: "rgba(0,1,8,0.6)",
    grain: 0.05,
  },
  ink: {
    line: "#ffffff",
    glow: "rgba(255,255,255,0.9)",
    muted: "rgba(255,255,255,0.6)",
    faint: "rgba(255,255,255,0.4)",
    trail: "#a5b4fc",
  },
  accent: { on: "#3b82f6", success: "#86efac", check: "#fcd34d", problem: "#fda4af" },
  glass: {
    top: "rgba(24,30,58,0.74)",
    bottom: "rgba(9,12,28,0.86)",
    rim: ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.05)", "rgba(147,197,253,0.45)"],
    bottomGlow: ["rgba(96,130,255,0.5)", "rgba(79,70,229,0.16)", "rgba(79,70,229,0)"],
    highlight: "rgba(255,255,255,0.08)",
    shadow: "rgba(0,0,10,0.7)",
    radius: 64,
    pill: "rgba(255,255,255,0.08)",
  },
  wheel: {
    segmentTop: "rgba(8,12,32,0.6)",
    segmentBottom: "rgba(20,30,70,0.35)",
    segmentLine: "rgba(255,255,255,0.10)",
    panelTop: "rgba(255,255,255,0.10)",
    panelBottom: "rgba(147,160,255,0.14)",
    rim: "rgba(236,240,255,0.95)",
    rimGlow: "rgba(147,170,255,1)",
    disk: ["rgba(96,130,255,0.22)", "rgba(4,8,24,0.5)"],
  },
  list: {
    fill: ["rgba(10,14,34,0.65)", "rgba(10,14,34,0.15)"],
    border: "rgba(255,255,255,0.35)",
    divider: "rgba(255,255,255,0.18)",
    header: "rgba(255,255,255,0.28)",
  },
};
