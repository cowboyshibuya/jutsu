import type { MotionTheme } from "./theme";

/**
 * Crimson keynote: deep monochrome crimson, thin white line art with a soft glow, centred Geist.
 * Accents are rationed: blue for a toggle that is on, green for success, amber for "check this",
 * rose for a problem. Values ported from the approved canvas prototype.
 */
export const crimsonKeynote: MotionTheme = {
  name: "crimson-keynote",
  frame: { width: 1080, height: 1920, fps: 30 },
  covered: { top: 180, bottom: 1500, right: 140 },
  background: {
    base: "#16030a",
    stops: ["#8e1820", "#5a0e14", "#2a050b", "#14020a"],
    centre: { x: 560, y: 660, radius: 1250 },
    wash: { x: 1050, y: 80, radius: 900, color: "rgba(190,40,40,0.35)" },
    breath: { x: 540, y: 620, radius: 640, rgb: "255,70,80", base: 0.1, swing: 0.03, speed: 1.3 },
    vignette: "rgba(10,0,3,0.6)",
    grain: 0.05,
  },
  ink: {
    line: "#ffffff",
    glow: "rgba(255,255,255,0.9)",
    muted: "rgba(255,255,255,0.6)",
    faint: "rgba(255,255,255,0.4)",
    trail: "#ffe4e8",
  },
  accent: { on: "#3b82f6", success: "#86efac", check: "#fcd34d", problem: "#fda4af" },
  glass: {
    top: "rgba(48,6,14,0.72)",
    bottom: "rgba(24,3,8,0.82)",
    rim: ["rgba(255,255,255,0.22)", "rgba(255,255,255,0.06)", "rgba(255,170,180,0.55)"],
    bottomGlow: ["rgba(255,110,130,0.55)", "rgba(255,70,90,0.18)", "rgba(255,60,80,0)"],
    highlight: "rgba(255,255,255,0.08)",
    shadow: "rgba(20,0,5,0.7)",
    radius: 64,
    pill: "rgba(255,255,255,0.08)",
  },
  wheel: {
    segmentTop: "rgba(30,4,10,0.55)",
    segmentBottom: "rgba(70,8,18,0.35)",
    segmentLine: "rgba(255,255,255,0.10)",
    panelTop: "rgba(255,255,255,0.10)",
    panelBottom: "rgba(255,160,170,0.12)",
    rim: "rgba(255,240,242,0.95)",
    rimGlow: "rgba(255,200,210,1)",
    disk: ["rgba(255,90,110,0.22)", "rgba(60,4,12,0.5)"],
  },
  list: {
    fill: ["rgba(30,4,10,0.65)", "rgba(30,4,10,0.15)"],
    border: "rgba(255,255,255,0.35)",
    divider: "rgba(255,255,255,0.18)",
    header: "rgba(255,255,255,0.28)",
  },
  font: { sans: "Geist", mono: "Geist Mono" },
  type: {
    headline: { size: 76, weight: 600, tracking: -2.4, y: 1074 },
    line: { size: 40, y: 1140 },
    formula: { size: 32 },
    figure: { size: 150, weight: 300 },
  },
  layout: {
    brandY: 146,
    stepY: 206,
    footnoteY: 240,
    hero: { x: 540, y: 620 },
    dial: { x: 540, y: 660, r: 330 },
    wheel: { x: 540, y: 1190, r0: 420, r1: 800, step: 0.52 },
    card: { x: 160, y: 272, w: 760, h: 720 },
    list: { top: 1190, focal: 1150, depth: 1380, tilt: 0.92, width: 900, fadeFrom: 1500, fadeTo: 1760 },
  },
};
