import { useMotionTheme } from "../theme/theme";

/**
 * An iOS-style toggle, 104 × 60, for videos with no product switch of their own. `on` runs 0 → 1
 * over the click (drive it from the word that switches it); the track takes the theme's on colour
 * and glows by `glow`. A product video should pass its real switch to PerspectiveList instead.
 */
export function Toggle({ on, glow = 1 }: { on: number; glow?: number }) {
  const theme = useMotionTheme();
  const w = 104;
  const h = 60;
  const knob = h / 2 - 5;
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        width: w,
        height: h,
        borderRadius: h / 2,
        flexShrink: 0,
        background: on > 0.5 ? theme.accent.on : `rgba(255,255,255,${0.16 + 0.1 * on})`,
        opacity: on > 0.5 ? 0.5 + 0.5 * on : 1,
        boxShadow: on > 0 ? `0 0 ${30 * glow}px color-mix(in srgb, ${theme.accent.on} ${Math.round(80 * on)}%, transparent)` : undefined,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 5,
          left: 5 + on * (w - h),
          width: knob * 2,
          height: knob * 2,
          borderRadius: knob,
          background: "linear-gradient(to bottom, #ffffff, #dcdce4)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
        }}
      />
    </span>
  );
}
