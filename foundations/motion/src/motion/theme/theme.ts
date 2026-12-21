import { createContext, useContext } from "react";

/**
 * Everything a motion component draws with. Components read the theme, never a literal colour,
 * so a brand is a new theme file rather than a fork. Layout values are for a 1080×1920 frame.
 */
export type MotionTheme = {
  name: string;
  frame: { width: number; height: number; fps: number };
  /** Areas the platform's own interface covers; nothing important may sit there. */
  covered: { bottom: number; right: number; top: number };
  background: {
    base: string;
    /** Radial gradient stops, centre outwards. */
    stops: [string, string, string, string];
    centre: { x: number; y: number; radius: number };
    /** A lighter wash in one corner. */
    wash: { x: number; y: number; radius: number; color: string };
    /** The light behind the hero that breathes: alpha = base + swing × sin(t × speed). */
    breath: { x: number; y: number; radius: number; rgb: string; base: number; swing: number; speed: number };
    vignette: string;
    grain: number;
  };
  ink: {
    /** Line art, text and glow. */
    line: string;
    glow: string;
    muted: string;
    faint: string;
    /** The default colour of a glowing line. */
    trail: string;
  };
  /** The only accents, each with one meaning. */
  accent: { on: string; success: string; check: string; problem: string };
  glass: {
    top: string;
    bottom: string;
    rim: [string, string, string];
    bottomGlow: [string, string, string];
    highlight: string;
    shadow: string;
    radius: number;
    pill: string;
  };
  wheel: {
    segmentTop: string;
    segmentBottom: string;
    segmentLine: string;
    panelTop: string;
    panelBottom: string;
    rim: string;
    rimGlow: string;
    disk: [string, string];
  };
  list: { fill: [string, string]; border: string; divider: string; header: string };
  font: { sans: string; mono: string };
  type: {
    headline: { size: number; weight: number; tracking: number; y: number };
    line: { size: number; y: number };
    formula: { size: number };
    figure: { size: number; weight: number };
  };
  layout: {
    brandY: number;
    stepY: number;
    footnoteY: number;
    hero: { x: number; y: number };
    dial: { x: number; y: number; r: number };
    wheel: { x: number; y: number; r0: number; r1: number; step: number };
    card: { x: number; y: number; w: number; h: number };
    list: { top: number; focal: number; depth: number; tilt: number; width: number; fadeFrom: number; fadeTo: number };
  };
};

const ThemeContext = createContext<MotionTheme | null>(null);
export const MotionThemeProvider = ThemeContext.Provider;

export function useMotionTheme(): MotionTheme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("Wrap the composition in <MotionThemeProvider value={theme}>.");
  return theme;
}
