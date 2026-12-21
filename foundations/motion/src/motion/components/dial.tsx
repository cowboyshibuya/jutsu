import type { ReactNode } from "react";
import { useMotionTheme } from "../theme/theme";
import { clamp } from "../hooks/time";

const TAU = Math.PI * 2;

/**
 * The dial: a thin white stopwatch whose lower half fades out behind the headline.
 *
 * - Week mode: `ticks={56} major={8} labels={["L","M","M","J","V","S","D"]}`.
 * - Stopwatch mode: `ticks={60} major={5}`, plus a `Sweep` ring for "1 h".
 * - Gauge mode: `ticks={60} major={5}` with `GaugeArcs` (solid paid, dotted empty).
 *
 * Hands, arcs and centre text are children, drawn in the dial's frame coordinates.
 */
export function Dial({ ticks, major, labels, lit, labelLit, alpha = 1, children }: {
  ticks: number;
  major: number;
  labels?: string[];
  /** Glow of the tick at fraction u (0–1) of the turn. */
  lit?: (u: number) => number;
  /** Brightness of label i, 0–1. */
  labelLit?: (i: number) => number;
  alpha?: number;
  children?: ReactNode;
}) {
  const theme = useMotionTheme();
  const { x, y, r } = theme.layout.dial;
  const marks = [];
  for (let i = 0; i < ticks; i += 1) {
    const a = -Math.PI / 2 + (i / ticks) * TAU;
    const isMajor = i % major === 0;
    const sy = Math.sin(a);
    // The lower part fades out behind the headline.
    const fade = clamp(1 - (sy - 0.25) / 0.55);
    if (fade <= 0) continue;
    const glow = lit ? lit(i / ticks) : 0;
    const len = isMajor ? 34 : 16;
    marks.push(
      <line
        key={i}
        x1={x + Math.cos(a) * (r - len)}
        y1={y + sy * (r - len)}
        x2={x + Math.cos(a) * r}
        y2={y + sy * r}
        stroke={theme.ink.line}
        strokeWidth={isMajor ? 5 : 3}
        strokeLinecap="round"
        opacity={fade * (isMajor ? 1 : 0.75)}
        filter={glow > 0 ? "url(#dial-glow)" : undefined}
      />,
    );
  }
  return (
    <svg width={theme.frame.width} height={theme.frame.height} style={{ position: "absolute", inset: 0, opacity: alpha, overflow: "visible" }}>
      <DialDefs />
      <linearGradient id="dial-ring" x1={0} x2={0} y1={y - r} y2={y + r * 0.8} gradientUnits="userSpaceOnUse">
        <stop offset={0} stopColor="rgba(255,255,255,0.95)" />
        <stop offset={0.62} stopColor="rgba(255,255,255,0.5)" />
        <stop offset={0.85} stopColor="rgba(255,255,255,0)" />
      </linearGradient>
      {/* Everything the dial draws fades below its centre, so no arc or ring crosses the headline. */}
      <linearGradient id="dial-fade" x1={0} x2={0} y1={y + r * 0.25} y2={y + r * 0.8} gradientUnits="userSpaceOnUse">
        <stop offset={0} stopColor="#fff" />
        <stop offset={1} stopColor="#000" />
      </linearGradient>
      <mask id="dial-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={theme.frame.width} height={theme.frame.height}>
        <rect x={0} y={0} width={theme.frame.width} height={theme.frame.height} fill="url(#dial-fade)" />
      </mask>
      <g mask="url(#dial-mask)">
      {marks}
      <circle cx={x} cy={y} r={r + 26} fill="none" stroke="url(#dial-ring)" strokeWidth={4} />
      {labels?.map((label, i) => {
        const a = -Math.PI / 2 + (i / labels.length) * TAU;
        const sy = Math.sin(a);
        const fade = clamp(1 - (sy - 0.2) / 0.5);
        if (fade <= 0) return null;
        const rl = r - 72;
        const glow = labelLit ? labelLit(i) : 0;
        return (
          <text
            key={`${label}-${i}`}
            x={x + Math.cos(a) * rl}
            y={y + sy * rl}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={34}
            fontWeight={600}
            fill={theme.ink.line}
            opacity={fade * (0.55 + 0.45 * glow)}
            filter={glow > 0.3 ? "url(#dial-glow)" : undefined}
          >
            {label}
          </text>
        );
      })}
      {children}
      </g>
    </svg>
  );
}

/**
 * Glow filters shared by every dial part. Their region is the whole frame: a filter sized to its
 * element drops a perfectly straight horizontal or vertical line, whose box has no height or width.
 */
function DialDefs() {
  const theme = useMotionTheme();
  const region = { filterUnits: "userSpaceOnUse" as const, x: 0, y: 0, width: theme.frame.width, height: theme.frame.height };
  return (
    <defs>
      <filter id="dial-glow" {...region}>
        <feGaussianBlur stdDeviation={7} result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="dial-glow-wide" {...region}>
        <feGaussianBlur stdDeviation={12} result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** A hand from the centre at `angle` radians (−π/2 points up). */
export function Hand({ angle, length, width, alpha = 1 }: { angle: number; length: number; width: number; alpha?: number }) {
  const theme = useMotionTheme();
  const { x, y } = theme.layout.dial;
  return (
    <line
      x1={x}
      y1={y}
      x2={x + Math.cos(angle) * length}
      y2={y + Math.sin(angle) * length}
      stroke={theme.ink.line}
      strokeWidth={width}
      strokeLinecap="round"
      opacity={alpha}
      filter="url(#dial-glow)"
    />
  );
}

/** The centre cap the hands turn on. */
export function CentreCap() {
  const theme = useMotionTheme();
  const { x, y } = theme.layout.dial;
  return <circle cx={x} cy={y} r={9} fill={theme.ink.line} />;
}

/** A figure inside the dial, below the centre: "7", "7 / 7", "1 h". */
export function DialFigure({ text, alpha = 1, size }: { text: string; alpha?: number; size?: number }) {
  const theme = useMotionTheme();
  const { x, y } = theme.layout.dial;
  return (
    <text
      x={x}
      y={y + 130}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={size ?? theme.type.figure.size}
      fontWeight={theme.type.figure.weight}
      fill={theme.ink.line}
      opacity={alpha}
      filter="url(#dial-glow-wide)"
    >
      {text}
    </text>
  );
}

const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A ${r} ${r} 0 ${large} 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}`;
};

/** A thick glowing ring swept from the top to fraction `sweep` of the turn ("1 h"). */
export function Sweep({ sweep, offset = 60, alpha = 1 }: { sweep: number; offset?: number; alpha?: number }) {
  const theme = useMotionTheme();
  const { x, y, r } = theme.layout.dial;
  if (sweep <= 0) return null;
  const a0 = -Math.PI / 2;
  const a1 = a0 + Math.min(sweep, 0.9999) * TAU;
  return <path d={arcPath(x, y, r + offset, a0, a1)} stroke={theme.ink.line} strokeWidth={10} fill="none" strokeLinecap="round" opacity={alpha} filter="url(#dial-glow-wide)" />;
}

/**
 * Gauge arcs swept to `sweep`: `paid` stretches solid and glowing, the rest dotted.
 * Each segment is [from, to, paid] in fractions of the turn.
 */
export function GaugeArcs({ segments, sweep }: { segments: [number, number, boolean][]; sweep: number }) {
  const theme = useMotionTheme();
  const { x, y, r } = theme.layout.dial;
  const R = r + 50;
  return (
    <g>
      {segments.map(([from, to, paid]) => {
        const e = Math.min(to, sweep);
        if (e <= from) return null;
        const a0 = -Math.PI / 2 + from * TAU + 0.02;
        const a1 = Math.max(a0 + 0.001, -Math.PI / 2 + e * TAU - 0.02);
        return paid ? (
          <path key={from} d={arcPath(x, y, R, a0, a1)} stroke={theme.ink.line} strokeWidth={10} fill="none" strokeLinecap="round" filter="url(#dial-glow-wide)" />
        ) : (
          <path key={from} d={arcPath(x, y, R, a0, a1)} stroke="rgba(255,255,255,0.55)" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="2 16" />
        );
      })}
    </g>
  );
}

/** A legend key inside the dial: a solid or dotted dash and its label. */
export function GaugeKey({ dy, label, dotted, alpha, rise }: { dy: number; label: string; dotted?: boolean; alpha: number; rise: number }) {
  const theme = useMotionTheme();
  const { x, y } = theme.layout.dial;
  const yy = y + dy + rise;
  return (
    <g opacity={alpha}>
      <line
        x1={x - 120}
        y1={yy}
        x2={x - 70}
        y2={yy}
        stroke={dotted ? "rgba(255,255,255,0.7)" : theme.ink.line}
        strokeWidth={dotted ? 8 : 10}
        strokeLinecap="round"
        strokeDasharray={dotted ? "2 14" : undefined}
        filter={dotted ? undefined : "url(#dial-glow)"}
      />
      <text x={x - 46} y={yy + 2} dominantBaseline="central" fontSize={36} fontWeight={600} fill={dotted ? "rgba(255,255,255,0.8)" : theme.ink.line}>
        {label}
      </text>
    </g>
  );
}
