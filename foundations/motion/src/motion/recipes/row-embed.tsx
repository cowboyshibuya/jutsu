import type { ReactNode } from "react";
import { P, eIO, eOut, eOutBack, lerp } from "../hooks/time";
import { useMotionTheme } from "../theme/theme";

/**
 * Row embed (video-shotcraft `row-embed`): rows fall from above, tilted back, keep their speed into
 * a dashed slot, press in with a small bounce, and a thin accent seam opens along their bottom
 * edge once. The camera drifts down and in while they land. Shows "records arrive in the list":
 * shifts, rides, payments.
 *
 * `rowHeight` is the real height of one row as rendered; `bun run layout` measures it and
 * fails if rows touch, so set it from that output rather than by eye.
 */
export type RowEmbedLayout = { left: number; width: number; top: number; rowHeight: number; gap: number };

/** Seconds after the cue each row lands: 10 then 8 frames apart, quicker each time. */
export const ROW_LANDINGS = [0.75, 1.08, 1.35, 1.58, 1.78];
const FLIGHT = 0.4;

export function RowEmbed({ t, start, rows, layout }: { t: number; start: number; rows: ReactNode[]; layout: RowEmbedLayout }) {
  if (rows.length > ROW_LANDINGS.length) throw new Error("RowEmbed supports up to five rows");
  const accent = useMotionTheme().ink.trail;
  const cam = eIO(P(t, start, start + 2.4));
  const pitch = layout.rowHeight + layout.gap;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-20 * cam}px) scale(${lerp(1, 1.03, cam)})`, transformOrigin: `540px ${layout.top + (rows.length * pitch) / 2}px` }}>
      {rows.map((row, i) => {
        const land = start + ROW_LANDINGS[i];
        const air = 1 - P(t, land - FLIGHT, land);
        const fly = air >= 1 ? 1 : (1 - air) ** 0.7;
        const flying = 1 - fly;
        const press = t < land ? lerp(1.06, 0.995, fly) : lerp(0.995, 1, eOutBack(P(t, land, land + 0.14), 2.2));
        const seam = P(t, land, land + 0.17);
        const seamFade = 1 - P(t, land + 0.17, land + 0.44);
        const slotAlpha = (1 - P(t, land, land + 0.07)) * eOut(P(t, start - 0.2, start + 0.3));
        return (
          <div key={i} data-qa={t >= land + 0.15 ? `slot:${i + 1}` : undefined} style={{ position: "absolute", left: layout.left, top: layout.top + i * pitch, width: layout.width, height: layout.rowHeight }}>
            <div style={{
              position: "absolute", inset: 0, borderRadius: 26, border: "2px dashed rgba(255,255,255,0.2)", opacity: slotAlpha,
              boxShadow: `0 ${18 * fly}px ${40 * fly}px rgba(0,0,10,${0.45 * fly})`,
            }} />
            {t >= land - FLIGHT ? (
              <div style={{
                position: "absolute", inset: 0, transformOrigin: "50% 100%",
                transform: `perspective(900px) translateY(${-160 * flying}px) rotateX(${16 * flying}deg) scale(${press})`,
                filter: flying > 0.05 ? `blur(${2.5 * flying}px)` : undefined,
                opacity: Math.min(1, fly * 3),
              }}>
                {/* The app's page under the row: its card is a few percent of white, drawn for #03050d. */}
                <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "var(--background, #03050d)", boxShadow: "0 18px 40px rgba(0,0,12,0.45)" }} />
                <div style={{ position: "relative" }}>{row}</div>
                {seam > 0 && seamFade > 0 ? (
                  <div style={{ position: "absolute", left: 24, right: 24, bottom: 0, height: 2 }}>
                    <div style={{
                      margin: "0 auto", height: 2, width: `${eOut(seam) * 100}%`, opacity: seamFade,
                      background: `linear-gradient(90deg, transparent, ${accent} 18%, ${accent} 82%, transparent)`,
                      boxShadow: `0 0 7px ${accent}`,
                    }} />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
