import type { ReactNode } from "react";
import { P, SPRINGS, eOut, springAt } from "../hooks/time";

/**
 * Spring stack (video-shotcraft `card-stack`, entrance half): cards spring up from below the frame,
 * tilted ±9° and straightening as they settle, each landing pressing the whole stack down 5 px.
 * One card can then light up with an amber rim (a reminder, an alert). Shows "a few things that
 * need you": documents to renew, alerts, requests.
 *
 * Cards are the approved marketing surface: an opaque deep-blue sheet with a light rim, big
 * radius, deep shadow. Not see-through: the real rows inside are drawn for a dark page.
 */
export const STACK_LANDINGS = [0.62, 0.92, 1.16];

export function SpringStack({ t, start, cards, top, height, gap, left = 130, width = 820, highlight }: {
  t: number;
  start: number;
  cards: ReactNode[];
  top: number;
  height: number;
  gap: number;
  left?: number;
  width?: number;
  /** Which card lights up, and from which second. */
  highlight?: { index: number; at: number };
}) {
  if (cards.length > STACK_LANDINGS.length) throw new Error("SpringStack supports up to three cards");
  const weight = cards.reduce<number>((sum, _, i) => sum + 5 * Math.sin(Math.PI * P(t, start + STACK_LANDINGS[i], start + STACK_LANDINGS[i] + 0.3)), 0);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${weight}px)` }}>
      {cards.map((card, i) => {
        const launch = start + STACK_LANDINGS[i] - 0.66;
        const s = springAt(t - launch, SPRINGS.DROP);
        const tilt = (i % 2 ? 9 : -9) * (1 - s) + (i % 2 ? 1.2 : -1.4);
        const glow = highlight && highlight.index === i ? eOut(P(t, highlight.at, highlight.at + 0.5)) : 0;
        return (
          <div key={i} data-qa={t > launch + 1 ? `stack-card:${i + 1}` : undefined} style={{
            position: "absolute", left, width, top: top + i * (height + gap), height,
            transform: `translateY(${820 * (1 - s)}px) rotate(${tilt}deg)`,
            opacity: t < launch ? 0 : 1,
          }}>
            <Frosted glow={glow}>{card}</Frosted>
          </div>
        );
      })}
    </div>
  );
}

export function Frosted({ glow = 0, children }: { glow?: number; children: ReactNode }) {
  return (
    <div style={{
      position: "absolute", inset: 0, borderRadius: 40, overflow: "hidden",
      // Opaque: real components inside are drawn for the app's dark page (see ProductSurface).
      background: "linear-gradient(180deg, #121a38 0%, #0a1028 100%)",
      border: "1px solid rgba(255,255,255,0.2)",
      boxShadow: `0 30px 70px rgba(0,0,12,0.6)${glow > 0 ? `, 0 0 ${38 * glow}px rgba(245,158,11,${0.45 * glow}), inset 0 0 0 ${2 * glow}px rgba(251,191,36,${0.8 * glow})` : ""}`,
    }}>
      {children}
    </div>
  );
}
