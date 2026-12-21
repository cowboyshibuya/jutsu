import { AbsoluteFill } from "remotion";
import { useMotionTheme } from "../theme/theme";

/**
 * A debug overlay of the areas the platform's interface covers: the top bar, the caption and
 * buttons at the bottom, the action column on the right. Render stills with it to check that no
 * important text sits underneath. Never in a final render.
 */
export function SafeZones() {
  const { covered, frame } = useMotionTheme();
  const zone = { position: "absolute" as const, background: "rgba(0,180,255,0.28)", outline: "2px dashed rgba(0,220,255,0.9)" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...zone, left: 0, top: 0, width: frame.width, height: covered.top }} />
      <div style={{ ...zone, left: 0, top: covered.bottom, width: frame.width, height: frame.height - covered.bottom }} />
      <div style={{ ...zone, left: frame.width - covered.right, top: covered.top, width: covered.right, height: covered.bottom - covered.top }} />
    </AbsoluteFill>
  );
}
