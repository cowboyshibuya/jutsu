import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useMotionTheme } from "../theme/theme";
import { useTime } from "../hooks/time";

/**
 * The frame every video stands on: the theme's background, the light behind the hero that
 * breathes, the brand at the top, then the content, then vignette and grain over everything.
 * The breath is the only ambient motion; nothing loops.
 */
export function Stage({ brand, children }: { brand?: ReactNode; children: ReactNode }) {
  const theme = useMotionTheme();
  const t = useTime();
  const frame = useCurrentFrame();
  const { background: bg, frame: size } = theme;
  const breath = bg.breath.base + bg.breath.swing * Math.sin(t * bg.breath.speed);
  const c = bg.centre;
  const w = bg.wash;
  const b = bg.breath;
  return (
    <AbsoluteFill style={{ backgroundColor: bg.base, fontFamily: theme.font.sans, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${c.radius}px at ${c.x}px ${c.y}px, ${bg.stops[0]} 0%, ${bg.stops[1]} 35%, ${bg.stops[2]} 75%, ${bg.stops[3]} 100%)`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle ${w.radius}px at ${w.x}px ${w.y}px, ${w.color}, transparent)` }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${b.radius}px at ${b.x}px ${b.y}px, rgba(${b.rgb},${breath}), rgba(${b.rgb},0))`,
          mixBlendMode: "plus-lighter",
        }}
      />
      {brand}
      {children}
      <AbsoluteFill style={{ background: `radial-gradient(circle 1300px at 540px 900px, transparent 40%, ${bg.vignette} 100%)` }} />
      <Grain frame={frame} opacity={bg.grain} width={size.width} height={size.height} />
    </AbsoluteFill>
  );
}

/** Film grain: one fixed noise texture, shifted every frame by a fixed step, as in the prototype. */
function Grain({ frame, opacity, width, height }: { frame: number; opacity: number; width: number; height: number }) {
  const dx = -((frame * 37) % 200);
  const dy = -((frame * 53) % 300);
  return (
    <svg
      width={width * 1.4}
      height={height * 1.4}
      style={{ position: "absolute", left: dx, top: dy, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}
    >
      <filter id="motion-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#motion-grain)" />
    </svg>
  );
}

/** The brand at the top centre: a mark and a name, then the step counter ("01 / 07") under it. */
export function Brand({ mark, name, step }: { mark: ReactNode; name: string; step?: { label: string; alpha: number } }) {
  const theme = useMotionTheme();
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: theme.layout.brandY - 26,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 14,
        }}
      >
        <span data-qa="brand" style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
          {mark}
          <span style={{ fontSize: 30, fontWeight: 500, letterSpacing: -0.5, color: theme.ink.line }}>{name}</span>
        </span>
      </div>
      {step && step.alpha > 0 ? (
        <div
          style={{
            position: "absolute",
            top: theme.layout.stepY - 22,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: theme.font.mono,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 3,
            color: theme.ink.muted,
            opacity: step.alpha,
          }}
        >
          {step.label}
        </div>
      ) : null}
    </>
  );
}

/** A quiet line under the brand: "Exemples illustratifs", "Données de démonstration". */
export function Footnote({ text, alpha }: { text: string; alpha: number }) {
  const theme = useMotionTheme();
  if (alpha <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: theme.layout.footnoteY - 18,
        left: 0,
        right: 0,
        textAlign: "center",
        fontSize: 20,
        color: theme.ink.faint,
        opacity: alpha,
      }}
    >
      <span data-qa="footnote">{text}</span>
    </div>
  );
}
