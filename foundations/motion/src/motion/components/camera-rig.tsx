import type { ReactNode } from "react";
import { useVideoConfig } from "remotion";
import { SPRINGS, lerp, springAt } from "../hooks/time";

/**
 * The camera. Scenes lay their surfaces out once on a large world plane, and the camera moves over
 * it: `x`/`y` is the world point at the centre of the frame, `scale` the zoom. Each keyframe
 * springs (GENTLE, no overshoot) from wherever the camera is when it starts, so moves chain
 * smoothly. Surfaces inside never move to fake a camera move; the camera never animates content.
 */
export type CameraKey = { t: number; x: number; y: number; scale: number };

export function cameraAt(t: number, keys: CameraKey[]) {
  let { x, y, scale } = keys[0];
  for (const key of keys.slice(1)) {
    if (t < key.t) break;
    const p = springAt(t - key.t, SPRINGS.GENTLE);
    x = lerp(x, key.x, p);
    y = lerp(y, key.y, p);
    scale = lerp(scale, key.scale, p);
  }
  return { x, y, scale };
}

export function CameraRig({ t, keys, children }: { t: number; keys: CameraKey[]; children: ReactNode }) {
  const { width, height } = useVideoConfig();
  const { x, y, scale } = cameraAt(t, keys);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${width / 2}px, ${height / 2}px) scale(${scale}) translate(${-x}px, ${-y}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
