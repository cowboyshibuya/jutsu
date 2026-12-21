import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useTime } from "../hooks/time";

/**
 * The landscape backdrop: a slow-drifting mesh of the brand's night blue and amber, seen through
 * ribbed (fluted) glass, with grain on top. Three layers, as the reference spots have them:
 * colour that moves, glass that refracts it, grain that makes it a surface instead of a gradient.
 * Every value is a function of the frame; the drift never loops within a video.
 */
export function FlutedBackdrop({ children, dim = 0 }: { children?: React.ReactNode; /** 0–1, darkens the colour under a busy scene. */ dim?: number }) {
  const t = useTime();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const drift = (speed: number, range: number, phase: number) => Math.sin(t * speed + phase) * range;
  const blobs = [
    { x: 0.28 + drift(0.11, 0.05, 0), y: 0.3 + drift(0.09, 0.06, 1), r: 0.55, c: "rgba(51,78,190,0.85)" },
    { x: 0.74 + drift(0.08, 0.06, 2), y: 0.62 + drift(0.1, 0.05, 3), r: 0.5, c: "rgba(28,43,120,0.9)" },
    { x: 0.62 + drift(0.07, 0.07, 4), y: 0.18 + drift(0.12, 0.04, 5), r: 0.34, c: "rgba(245,158,11,0.42)" },
    { x: 0.16 + drift(0.1, 0.04, 6), y: 0.82 + drift(0.08, 0.05, 7), r: 0.4, c: "rgba(99,102,241,0.45)" },
  ];
  return (
    <AbsoluteFill style={{ background: "#060c24", overflow: "hidden" }}>
      {blobs.map((blob, i) => (
        <AbsoluteFill
          key={i}
          style={{ background: `radial-gradient(circle ${blob.r * width}px at ${blob.x * width}px ${blob.y * height}px, ${blob.c}, transparent 70%)` }}
        />
      ))}
      {/* Fluted glass: vertical ribs, each a highlight and a shadow, blurring what is behind. */}
      <AbsoluteFill
        style={{
          backdropFilter: "blur(26px)",
          background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.075) 0px, rgba(255,255,255,0.0) 7px, rgba(0,0,20,0.11) 13px, rgba(255,255,255,0.03) 18px)",
        }}
      />
      <AbsoluteFill style={{ background: `rgba(3,6,20,${0.12 + 0.5 * dim})` }} />
      {children}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(1,3,11,0.55) 100%)", pointerEvents: "none" }} />
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: 0.045, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <filter id="fluted-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 7} />
        </filter>
        <rect width="100%" height="100%" filter="url(#fluted-grain)" />
      </svg>
    </AbsoluteFill>
  );
}
