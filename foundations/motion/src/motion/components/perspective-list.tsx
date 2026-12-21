import type { ReactNode } from "react";
import { useMotionTheme } from "../theme/theme";
import { clamp, lerp } from "../hooks/time";
import { Toggle } from "./toggle";

export const LIST_ROW = 104;
export const LIST_HEAD = 120;

export type ListRow = {
  label: string;
  /** 0 off, 1 on; animate it on the word that switches it. */
  on: number;
  /** Glow of the toggle, 0–1. */
  glow: number;
  /** The row the voice is on: full white with a glow; others dim. */
  focus: boolean;
  /** Dim rows that are not in focus. */
  dim: boolean;
};

/**
 * The checklist: a panel tilted back in 3D under the headline, an italic bold header, one row per
 * item with a toggle on the right. It scrolls so the item in focus sits at the top, and fades
 * toward the bottom of the frame. `toggle` renders the switch; pass the product's own switch to
 * show the real component.
 */
export function PerspectiveList({ title, rows, focus, alpha = 1, rise = 0, zoom = 1, toggle }: {
  title: ReactNode;
  rows: ListRow[];
  /** Fractional index of the row in focus; −1 shows the header at the top. */
  focus: number;
  alpha?: number;
  /** Extra downward offset in px, for the entrance. */
  rise?: number;
  zoom?: number;
  toggle?: (on: number, glow: number) => ReactNode;
}) {
  const theme = useMotionTheme();
  const L = theme.layout.list;
  if (alpha <= 0) return null;
  const f = Math.min(focus, rows.length - 3);
  const scroll = (f + 1) * LIST_ROW + (LIST_HEAD - LIST_ROW) * clamp(f + 1);
  const height = LIST_HEAD + LIST_ROW * rows.length + 40;
  const drawToggle = toggle ?? ((on: number, glow: number) => <Toggle on={on} glow={glow} />);
  // The camera looks along the top edge: a plane `depth` px away, tilted by `tilt` radians, seen
  // through a lens of `focal` px. In CSS that is a perspective of `focal` with its origin on the
  // top edge, the plane pushed back by depth − focal and rotated about that edge.
  const tiltDeg = (L.tilt * 180) / Math.PI;
  const fadeTop = scroll > 0 ? 30 * Math.cos(L.tilt) : 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: alpha,
        perspective: L.focal / zoom,
        perspectiveOrigin: `540px ${L.top}px`,
        transform: `translateY(${rise}px)`,
        WebkitMaskImage: `linear-gradient(to bottom, transparent ${L.top}px, #000 ${L.top + fadeTop}px, #000 ${L.fadeFrom}px, transparent ${L.fadeTo}px)`,
        maskImage: `linear-gradient(to bottom, transparent ${L.top}px, #000 ${L.top + fadeTop}px, #000 ${L.fadeFrom}px, transparent ${L.fadeTo}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 540 - L.width / 2,
          top: L.top,
          width: L.width,
          height: 820,
          overflow: "hidden",
          transformOrigin: "50% 0",
          transform: `translateZ(${-(L.depth - L.focal)}px) rotateX(${tiltDeg}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -scroll,
            width: L.width,
            height,
            borderRadius: 48,
            background: `linear-gradient(to bottom, ${theme.list.fill[0]}, ${theme.list.fill[1]} 900px)`,
            border: `3px solid ${theme.list.border}`,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              height: LIST_HEAD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              fontSize: 40,
              fontWeight: 700,
              fontStyle: "italic",
              color: theme.ink.line,
              borderBottom: `2px solid ${theme.list.header}`,
            }}
          >
            <svg width={36} height={36} viewBox="0 0 24 24">
              <path d="M20 6 9 17l-5-5" stroke={theme.ink.line} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {title}
          </div>
          {rows.map((row, i) => (
            <div
              key={row.label}
              style={{
                height: LIST_ROW,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 56px",
                borderBottom: i < rows.length - 1 ? `2px solid ${theme.list.divider}` : undefined,
                boxSizing: "border-box",
                opacity: row.dim && !row.focus ? 0.62 : 1,
              }}
            >
              <span
                style={{
                  fontSize: 44,
                  fontWeight: 700,
                  fontStyle: "italic",
                  color: theme.ink.line,
                  textShadow: row.focus ? `0 0 18px ${theme.ink.glow}` : undefined,
                }}
              >
                {row.label}
              </span>
              {drawToggle(row.on, row.glow)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The list's focus over time: steps to each row as its beat starts, eased. */
export function listFocus(t: number, steps: number[], easeStep: (p: number) => number, release?: { at: number; to: number }) {
  let f = -1;
  for (const [i, s] of steps.entries()) {
    const p = easeStep(clamp((t - s) / 0.7));
    if (p > 0) f = lerp(f, i, p);
  }
  if (release) f = lerp(f, release.to, easeStep(clamp((t - release.at) / 0.7)));
  return f;
}
