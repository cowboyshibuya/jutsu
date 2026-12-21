import { Img, staticFile } from "remotion";
import { P, eIO, eOut, eOut5, lerp } from "../hooks/time";
import { useMotionTheme } from "../theme/theme";

/**
 * Brand lockup and call to action (video-shotcraft `logo-shrink-wordmark-lockup`): an open accent
 * ring collapses from 5.4× into a small disc with a 6 % brake, heals into the logo, slides left as
 * the name's letters slide in, then the call to action from VIDEO.md rises under it. The plan's
 * footnote sits alone at the bottom of the readable frame. The last scene of every video.
 */
export const LOCKUP = { brake: 0.8, pill: 1.9 };

export function BrandLockup({ t, start, free, cta }: {
  t: number;
  /** The closing cue. */
  start: number;
  /** The offer cue. */
  free: number;
  cta: { name: string; headline: string; offer: string; logo: string; url: string; footnote: string };
}) {
  const accent = useMotionTheme().ink.trail;
  const local = t - start;
  const collapse = eIO(P(local, 0.02, 0.85));
  const brake = Math.sin(Math.PI * P(local, LOCKUP.brake - 0.06, LOCKUP.brake + 0.26)) * 0.06;
  const scale = lerp(5.4, 1, collapse) * (1 + brake);
  const heal = P(local, 0.25, 0.8);
  const logoIn = P(local, 0.65, 0.85);
  const ICON = 132;
  const WORD_W = 330;
  const GAP = 26;
  const shift = eIO(P(local, 1.0, 1.4)) * -((WORD_W + GAP) / 2);
  const cx = 540;
  const cy = 600;
  const pill = eOut5(P(local, LOCKUP.pill - 0.4, LOCKUP.pill + 0.15));
  const price = eOut5(P(t, free - 0.2, free + 0.3));
  const settled = local > 1.9;

  return (
    <>
      <div data-qa={settled ? "lockup" : undefined} style={{ position: "absolute", left: cx - (WORD_W + GAP + ICON) / 2, top: cy - ICON / 2, width: WORD_W + GAP + ICON, height: ICON }}>
        <div style={{ position: "absolute", left: (WORD_W + GAP) / 2 + shift, top: 0, width: ICON, height: ICON }}>
          <svg width={ICON} height={ICON} viewBox="-70 -70 140 140" style={{ position: "absolute", inset: 0, overflow: "visible", transform: `scale(${scale}) rotate(${(1 - collapse) * 160}deg)`, opacity: 1 - logoIn }}>
            <circle r={60} fill="none" stroke={accent} strokeWidth={5} strokeDasharray={`${lerp(300, 377, heal)} 377`} style={{ filter: `drop-shadow(0 0 ${12 * (1 - heal)}px ${accent})` }} />
            <circle r={60} fill="#fff" opacity={heal * 0.95} />
          </svg>
          <Img src={staticFile(cta.logo)} style={{ position: "absolute", inset: 0, width: ICON, height: ICON, opacity: logoIn, transform: `scale(${1 + brake})`, filter: "drop-shadow(0 0 26px rgba(255,255,255,0.35))" }} />
        </div>
        <div style={{ position: "absolute", left: ICON + GAP, top: 0, height: ICON, display: "flex", alignItems: "center", fontSize: 92, fontWeight: 560, letterSpacing: -3, color: "#fff" }}>
          {cta.name.split("").map((letter, i) => {
            const p = eOut(P(local, 1.35 + i * 0.045, 1.65 + i * 0.045));
            return <span key={i} style={{ opacity: p, transform: `translateX(${12 * (1 - p)}px)`, display: "inline-block" }}>{letter}</span>;
          })}
        </div>
      </div>
      <div style={{ position: "absolute", top: 820 + 16 * (1 - pill), left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: pill }}>
        <div data-qa={settled ? "cta-headline" : undefined} style={{ fontSize: 58, fontWeight: 650, letterSpacing: -2, color: "#fff" }}>{cta.headline}</div>
        <div data-qa={settled ? "cta-url" : undefined} style={{ marginTop: 40, borderRadius: 46, padding: "16px 46px", fontSize: 42, fontWeight: 650, color: "#0b1538", background: "#fff", boxShadow: "0 0 40px rgba(255,255,255,0.35)" }}>{cta.url}</div>
        <div data-qa={price > 0.9 ? "cta-free" : undefined} style={{ marginTop: 44, color: accent, fontSize: 40, fontWeight: 650, opacity: price / Math.max(pill, 0.001), transform: `translateY(${10 * (1 - price)}px)` }}>{cta.offer}</div>
      </div>
      {/* The plan's footnote, alone at the bottom of the readable frame. */}
      <div style={{ position: "absolute", top: 1400, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: price }}>
        <div data-qa={price > 0.9 ? "cta-footnote" : undefined} style={{ maxWidth: 760, textAlign: "center", color: "rgba(255,255,255,0.55)", fontSize: 23, lineHeight: 1.4 }}>{cta.footnote}</div>
      </div>
    </>
  );
}
