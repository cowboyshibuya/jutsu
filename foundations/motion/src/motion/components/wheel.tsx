import type { ReactNode } from "react";
import { useMotionTheme } from "../theme/theme";
import { clamp, lerp } from "../hooks/time";

export type WheelItem = {
  /** The small uppercase label at the segment's top. */
  top: ReactNode;
  /** The segment's value. */
  value: string;
  /** Painted when the wheel's tones are on: amber to check, rose for a problem. */
  tone?: "check" | "problem";
  /** Extra content under the value, drawn in the segment's rotated frame at (0, 78). */
  sub?: (near: number) => ReactNode;
};

/**
 * The wheel: a segmented ring rising from below. The selected segment is a fixed glass panel with
 * a glowing border and a downward notch; the ring turns beneath it so item `under` (fractional,
 * animate it with overshoot) sits in the panel. `alert` turns the panel amber. Content for the
 * inner disk goes in `children` (frame coordinates).
 */
export function Wheel({ items, under, alert = 0, toneOn = false, alpha = 1, children }: {
  items: WheelItem[];
  under: number;
  alert?: number;
  toneOn?: boolean;
  alpha?: number;
  children?: ReactNode;
}) {
  const theme = useMotionTheme();
  const { x, y, r0, r1, step } = theme.layout.wheel;
  const w = theme.wheel;
  const top = -Math.PI / 2;
  const ring = (a0: number, a1: number, outer: number, inner: number) =>
    `M ${x + Math.cos(a0) * outer} ${y + Math.sin(a0) * outer} A ${outer} ${outer} 0 0 1 ${x + Math.cos(a1) * outer} ${y + Math.sin(a1) * outer} L ${x + Math.cos(a1) * inner} ${y + Math.sin(a1) * inner} A ${inner} ${inner} 0 0 0 ${x + Math.cos(a0) * inner} ${y + Math.sin(a0) * inner} Z`;
  const toneColor = (tone?: WheelItem["tone"]) =>
    tone && toneOn ? (tone === "check" ? theme.accent.check : theme.accent.problem) : theme.ink.line;
  const alertColor = theme.accent.check;
  const a0 = top - step / 2 - 0.01;
  const a1 = top + step / 2 + 0.01;
  const ny = y - r1 - 22;
  return (
    <svg width={theme.frame.width} height={theme.frame.height} style={{ position: "absolute", inset: 0, opacity: alpha, overflow: "visible" }}>
      <defs>
        <filter id="wheel-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={15} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="wheel-glow-wide" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={20} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="wheel-disk" cx={x} cy={y - r0 * 0.4} r={r0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={w.disk[0]} />
          <stop offset={1} stopColor={w.disk[1]} />
        </radialGradient>
        <linearGradient id="wheel-seg" x1={0} x2={0} y1={y - r1} y2={y - r0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={w.segmentTop} />
          <stop offset={1} stopColor={w.segmentBottom} />
        </linearGradient>
        <linearGradient id="wheel-panel" x1={0} x2={0} y1={y - r1} y2={y - r0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={w.panelTop} />
          <stop offset={1} stopColor={w.panelBottom} />
        </linearGradient>
        <clipPath id="wheel-disk-top">
          <rect x={x - r0} y={y - r0} width={2 * r0} height={260} />
        </clipPath>
      </defs>

      {/* Inner disk: a glowing rim and a soft fill near its top. */}
      <circle cx={x} cy={y} r={r0 - 6} fill="url(#wheel-disk)" opacity={0.9} clipPath="url(#wheel-disk-top)" />
      <path
        d={`M ${x + Math.cos(Math.PI * 1.15) * r0} ${y + Math.sin(Math.PI * 1.15) * r0} A ${r0} ${r0} 0 0 1 ${x + Math.cos(Math.PI * 1.85) * r0} ${y + Math.sin(Math.PI * 1.85) * r0}`}
        stroke={w.rim}
        strokeWidth={5}
        fill="none"
        filter="url(#wheel-glow-wide)"
      />

      {items.map((item, i) => {
        const c = top + (i - under) * step;
        if (Math.abs(c - top) > 1.25) return null;
        const s0 = c - step / 2 + 0.008;
        const s1 = c + step / 2 - 0.008;
        const near = clamp(1 - Math.abs(i - under));
        const rm = (r0 + r1) / 2 + 20;
        const color = toneColor(item.tone);
        return (
          <g key={i}>
            <path d={ring(s0, s1, r1, r0 + 14)} fill="url(#wheel-seg)" stroke={w.segmentLine} strokeWidth={1.5} />
            <g transform={`translate(${x + Math.cos(c) * rm} ${y + Math.sin(c) * rm}) rotate(${((c + Math.PI / 2) * 180) / Math.PI})`}>
              <text y={-58} textAnchor="middle" dominantBaseline="central" fontSize={24} fontWeight={600} letterSpacing={4} fill={color} opacity={0.35 + 0.5 * near}>
                {item.top}
              </text>
              <text
                y={12}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={lerp(54, 76, near)}
                fontWeight={600}
                letterSpacing={-2}
                fill={color}
                opacity={0.22 + 0.78 * near}
                filter={near > 0.5 ? "url(#wheel-glow)" : undefined}
              >
                {item.value}
              </text>
              {item.sub && near > 0.5 ? <g transform="translate(0 78)">{item.sub(near)}</g> : null}
            </g>
          </g>
        );
      })}

      {/* The fixed selection panel and its notch. */}
      <path
        d={ring(a0, a1, r1 + 22, r0 + 4)}
        fill="url(#wheel-panel)"
        stroke={alert > 0 ? alertColor : w.rim}
        strokeOpacity={alert > 0 ? 0.6 + 0.4 * alert : 1}
        strokeWidth={4}
        filter="url(#wheel-glow)"
      />
      <path d={`M ${x - 26} ${ny - 2} L ${x + 26} ${ny - 2} L ${x} ${ny + 34} Z`} fill={alert > 0 ? alertColor : theme.ink.line} filter="url(#wheel-glow)" />
      {children}
    </svg>
  );
}

/**
 * The seconds at which a wheel position passes a segment boundary, for tick sounds. Sample the
 * same function that drives `under`.
 */
export function wheelCrossings(position: (t: number) => number, from: number, to: number, rate = 120) {
  const out: number[] = [];
  let previous: number | null = null;
  for (let t = from; t < to; t += 1 / rate) {
    const u = position(t);
    if (previous !== null && Math.round(u) !== Math.round(previous)) out.push(t);
    previous = u;
  }
  return out;
}
