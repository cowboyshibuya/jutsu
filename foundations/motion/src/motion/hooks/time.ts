import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Time in seconds and the easing vocabulary. Every motion is a pure function of the frame, so a
 * render is identical every time: no timers, no CSS transitions, no state.
 */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of `t` through [a, b], clamped to 0–1. */
export const P = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const eOut = (x: number) => 1 - (1 - x) ** 3;
/** The strong ease-out every entrance uses. */
export const eOut5 = (x: number) => 1 - (1 - x) ** 5;
export const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
/** Overshoot, for a wheel or dial landing on a value. */
export const eBack = (x: number, s = 1.3) => {
  const c3 = s + 1;
  return 1 + c3 * (x - 1) ** 3 + s * (x - 1) ** 2;
};

/** The current time in seconds. */
export function useTime() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}

/** An entrance: opacity and a rise of `dist` px over `dur` seconds from `start`. */
export function enter(t: number, start: number, dur = 0.55, dist = 26) {
  const p = start <= 0 ? 1 : eOut5(P(t, start, start + dur));
  return { a: p, dy: (1 - p) * dist };
}

/**
 * Visibility of something on screen from `a` to `b`, cross-fading in over `fi` and out over `fo`
 * seconds. Anything starting at 0 is fully visible on the first frame; anything ending at or after
 * `end` never fades out.
 */
export function win(t: number, a: number, b: number, end: number, fi = 0.45, fo = 0.35) {
  const i = a <= 0 ? 1 : eOut(P(t, a, a + fi));
  const o = b >= end ? 1 : 1 - eIO(P(t, b - fo, b));
  return Math.min(i, o);
}

/** A hero object's entrance and exit: scale 1.06 → 1 in, 1 → 0.94 out, with the window's alpha. */
export function heroTransform(t: number, a: number, b: number, end: number, fi = 0.5, fo = 0.4) {
  const alpha = win(t, a, b, end, fi, fo);
  const pin = a <= 0 ? 1 : eOut5(P(t, a, a + 0.7));
  const pout = b >= end ? 0 : eIO(P(t, b - fo, b));
  return { alpha, scale: lerp(1.06, 1, pin) * lerp(1, 0.94, pout) };
}

/** Points along a curve, for glowing lines. */
export const smooth = (fn: (u: number) => [number, number], n = 120) =>
  Array.from({ length: n + 1 }, (_, i) => fn(i / n));

/** A seeded random generator, so noise and jitter are identical on every render. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * A damped spring from 0 to 1, `seconds` after it starts (mass 1). The named configs are the only
 * ones videos use: SNAPPY for cards and pills, GENTLE for camera moves, DROP for cards falling onto
 * a stack with a visible bounce.
 */
export const SPRINGS = {
  SNAPPY: { damping: 24, stiffness: 260 },
  GENTLE: { damping: 30, stiffness: 140 },
  DROP: { damping: 13, stiffness: 150 },
} as const;

export function springAt(seconds: number, { damping, stiffness }: { damping: number; stiffness: number }) {
  if (seconds <= 0) return 0;
  const w0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * w0);
  if (zeta >= 1) {
    // Critically or over-damped: no bounce.
    return 1 - Math.exp(-w0 * seconds) * (1 + w0 * seconds);
  }
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w0 * seconds) * (Math.cos(wd * seconds) + ((zeta * w0) / wd) * Math.sin(wd * seconds));
}

/** Ease-out with overshoot past 1 before settling, for a landing that should feel caught. */
export const eOutBack = (x: number, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
