import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { P, clamp, eIO, eOut, eOutBack, lerp } from "../hooks/time";
import { useMotionTheme } from "../theme/theme";

/**
 * Converge (video-shotcraft `bezier-source-converge-merge`): sources appear one by one, each with a
 * curve to a hub; on the merge cue they slide down their own curve, shrinking slowly then all at
 * once, and the hub pulses as the last one is swallowed. The curves then wipe back to the sources.
 * Shows "several things become one": scattered tools into a workspace, several reports into one.
 *
 * Nodes are opaque discs drawn above the curves, each curve starts at its node's centre and the
 * label sits above the node, so a line never shows inside a node or crosses its label.
 */
export type ConvergeSource = { Icon: LucideIcon; label: string; x: number; /** Second it appears. */ at: number };

const NODE_D = 124;
type Pt = [number, number];

/** A curve from the node down into the hub, with an arc-length table so nodes travel at even pace. */
function sourcePath(x: number, nodeY: number, hub: { x: number; y: number }) {
  const b: Pt = [x, nodeY];
  const midY = lerp(nodeY, hub.y, 0.5);
  const c1: Pt = [x, midY];
  const c2: Pt = [hub.x, midY];
  const d: Pt = [hub.x, hub.y];
  const cubic = (u: number): Pt => {
    const v = 1 - u;
    return [
      v * v * v * b[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * d[0],
      v * v * v * b[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * d[1],
    ];
  };
  const pts = Array.from({ length: 121 }, (_, i) => cubic(i / 120));
  const lens = [0];
  for (let i = 1; i < pts.length; i += 1) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = lens[lens.length - 1];
  const at = (frac: number): Pt => {
    const target = clamp(frac) * len;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < target) i += 1;
    const u = (target - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
    return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)];
  };
  return { d: `M ${b[0]} ${b[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${d[0]} ${d[1]}`, len, at };
}

export function Converge({ t, sources, merge, hub, nodeY = 470, hubAt = { x: 540, y: 960 } }: {
  t: number;
  sources: ConvergeSource[];
  /** Second the sources start travelling: the word that names the hub. */
  merge: number;
  /** The hub's content, on an opaque disc 220 px wide: usually the logo. */
  hub: ReactNode;
  nodeY?: number;
  hubAt?: { x: number; y: number };
}) {
  const theme = useMotionTheme();
  const glow = theme.ink.trail;
  const paths = sources.map((source) => sourcePath(source.x, nodeY, hubAt));
  const convA = merge - 0.05;
  const convB = convA + 1.15;
  const conv = eIO(P(t, convA, convB));
  const erase = 1 - (1 - P(t, convB + 0.12, convB + 0.52)) ** 2;
  const hubIn = eOut(P(t, sources[0].at - 0.1, sources[0].at + 0.5));
  const pulse = t < convB - 0.1 ? 1
    : t < convB + 0.17 ? lerp(1, 1.12, eOutBack(P(t, convB - 0.1, convB + 0.17)))
    : lerp(1.12, 1, 1 - (1 - P(t, convB + 0.17, convB + 0.44)) ** 2);
  const swallowed = P(t, convB - 0.35, convB);

  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <filter id="converge-packet" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
        </defs>
        {paths.map((path, i) => {
          const draw = 1 - (1 - P(t, sources[i].at - 0.05, sources[i].at + 0.5)) ** 2;
          if (draw <= 0) return null;
          // Drawn from the node down; wiped back up toward the node once the merge is done.
          const offset = erase > 0 ? erase * path.len : path.len * (1 - draw);
          const lap = (P(t, sources[i].at, convB) * 2 + i * 0.13) % 1;
          const packet = path.at(lap);
          const packetAlpha = (1 - Math.abs(lap - 0.5) * 0.6) * draw * (t < convB ? 1 : 0);
          return (
            <g key={sources[i].label}>
              <path d={path.d} fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth={2} strokeDasharray={path.len} strokeDashoffset={-offset * (erase > 0 ? 1 : -1)} />
              {packetAlpha > 0.01 ? (
                <g opacity={packetAlpha}>
                  <circle cx={packet[0]} cy={packet[1]} r={9} fill={glow} filter="url(#converge-packet)" />
                  <circle cx={packet[0]} cy={packet[1]} r={4.5} fill="#fff7e0" />
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>

      {sources.map((source, i) => {
        const path = paths[i];
        const appear = eOut(P(t, source.at + 0.05, source.at + 0.5));
        if (appear <= 0) return null;
        const [x, y] = path.at(conv);
        // Slow to a third of its size over three quarters of the trip, then swallowed.
        const size = conv < 0.75 ? lerp(NODE_D, NODE_D * 0.34, conv / 0.75) : lerp(NODE_D * 0.34, 0, (conv - 0.75) / 0.25);
        if (size < 0.5) return null;
        const k = size / NODE_D;
        const { Icon } = source;
        return (
          <div key={source.label} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 - (1 - appear) * 30, width: size, height: size, opacity: appear }}>
            <div data-qa={conv === 0 ? `source:${source.label}` : undefined} style={{
              width: "100%", height: "100%", borderRadius: "50%", display: "grid", placeItems: "center",
              // Opaque: the curve beneath must not show through.
              background: "radial-gradient(circle at 50% 30%, #2a3a72, #121c44 75%)",
              border: "1.5px solid rgba(255,255,255,0.28)", boxShadow: "0 18px 40px rgba(0,0,10,0.55), inset 0 1px 1px rgba(255,255,255,0.25)",
              color: "#eef2ff",
            }}>
              <Icon size={52 * k} strokeWidth={1.6} />
            </div>
            <div style={{ position: "absolute", bottom: size + 16 * k, left: -100, right: -100, textAlign: "center", fontSize: 28 * k, fontWeight: 500, color: "rgba(255,255,255,0.8)", opacity: 1 - conv * 2 }}>
              {source.label}
            </div>
          </div>
        );
      })}

      <div data-qa="converge-hub" style={{ position: "absolute", left: hubAt.x - 110, top: hubAt.y - 110, width: 220, height: 220, opacity: hubIn, transform: `scale(${lerp(0.7, 1, hubIn) * pulse})` }}>
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 50% 35%, #1b2a5c, #0a1230 70%)",
          border: "1.5px solid rgba(255,255,255,0.3)", boxShadow: `0 0 ${40 + 50 * swallowed}px rgba(245,158,11,${0.25 + 0.35 * swallowed}), 0 24px 60px rgba(0,0,10,0.6)`,
          display: "grid", placeItems: "center",
        }}>
          {hub}
        </div>
      </div>
    </>
  );
}
