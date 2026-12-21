import type { CSSProperties, ReactNode } from "react";
import { useMotionTheme } from "../theme/theme";

/**
 * The glass card: dark tinted glass, a large radius, a glow rising from its bottom edge, a header
 * with a small dropdown pill on the right. Children are laid out inside the card's box
 * (`card.w` × `card.h`), so real product components and drawn lines share one coordinate space.
 */
export function GlassCard({ head, pill, children, style }: { head?: string; pill?: string; children?: ReactNode; style?: CSSProperties }) {
  const theme = useMotionTheme();
  const { x, y, w, h } = theme.layout.card;
  const g = theme.glass;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: g.radius,
        background: [
          `radial-gradient(circle ${w * 0.75}px at 50% ${h + 40}px, ${g.bottomGlow[0]} 0%, ${g.bottomGlow[1]} 40%, ${g.bottomGlow[2]} 100%)`,
          `radial-gradient(circle ${w * 0.7}px at 20% 0px, ${g.highlight}, transparent)`,
          `linear-gradient(to bottom, ${g.top}, ${g.bottom})`,
        ].join(", "),
        boxShadow: `0 40px 90px ${g.shadow}`,
        overflow: "hidden",
        ...style,
      }}
    >
      {/* The rim: brighter at the top, faint midway, warm at the foot. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: g.radius,
          padding: 2,
          background: `linear-gradient(to bottom, ${g.rim[0]}, ${g.rim[1]} 50%, ${g.rim[2]})`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        }}
      />
      {head ? (
        <div style={{ position: "absolute", left: 56, top: 56, fontSize: 28, fontWeight: 500, color: "rgba(255,255,255,0.82)" }}>{head}</div>
      ) : null}
      {pill ? (
        <div
          style={{
            position: "absolute",
            right: 52,
            top: 48,
            height: 56,
            padding: "0 22px 0 26px",
            borderRadius: 28,
            background: g.pill,
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 26,
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
          }}
        >
          {pill}
          <svg width={16} height={10} viewBox="0 0 16 10">
            <path d="M1 2 L8 8 L15 2" stroke="rgba(255,255,255,0.7)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
      {children}
    </div>
  );
}

/**
 * A glowing line drawn to `upto` (0–1) of its points, with a dot at its head. Points are in the
 * coordinates of the SVG it sits in; wrap several in one <svg>.
 */
export function GlowLine({ points, upto, color, width = 6, dot = true }: {
  points: [number, number][];
  upto: number;
  color?: string;
  width?: number;
  dot?: boolean;
}) {
  const theme = useMotionTheme();
  if (upto <= 0) return null;
  const stroke = color ?? theme.ink.trail;
  const n = (points.length - 1) * Math.min(1, upto);
  const k = Math.floor(n);
  const f = n - k;
  const drawn = points.slice(0, k + 1);
  let end = points[k];
  if (k < points.length - 1) {
    end = [points[k][0] + (points[k + 1][0] - points[k][0]) * f, points[k][1] + (points[k + 1][1] - points[k][1]) * f];
    drawn.push(end);
  }
  const d = drawn.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const id = `glow-${stroke.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <g>
      <defs>
        <filter id={id} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation={13} result="wide" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={6} result="near" />
          <feMerge>
            <feMergeNode in="wide" />
            <feMergeNode in="near" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} stroke={stroke} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${id})`} />
      {dot ? (
        <g filter={`url(#${id})`}>
          <circle cx={end[0]} cy={end[1]} r={16} fill={stroke} />
          <circle cx={end[0]} cy={end[1]} r={8} fill={theme.ink.line} />
        </g>
      ) : null}
    </g>
  );
}
