import type { ReactNode } from "react";
import { useMotionTheme } from "../theme/theme";
import { P, eIO, enter, useTime } from "../hooks/time";

/**
 * One headline block: a centred title and the line under it. The line can change on later word
 * cues, cross-fading; a line containing "÷" or "−" between terms is a formula and is set in mono.
 * `a` and `b` are the block's start and end in seconds; a start at 0 is visible on frame 0.
 */
export type HeadlineBlock = {
  a: number;
  b: number;
  title: string;
  /** [start second, text]; a start below 0 shows the line with the title. */
  lines: [number, string][];
};

const isFormula = (text: string) => /÷/.test(text);

let measureContext: CanvasRenderingContext2D | null = null;
/**
 * The font size at which `text` fits `maxWidth`: the given size, or smaller. Measured with the
 * loaded font, so a long line never runs into the platform's covered right-hand column.
 */
function fitSize(text: string, size: number, weight: number, family: string, tracking: number, maxWidth: number) {
  measureContext ??= document.createElement("canvas").getContext("2d");
  if (!measureContext) return size;
  measureContext.font = `${weight} ${size}px "${family}"`;
  const width = measureContext.measureText(text).width + tracking * text.length;
  return width > maxWidth ? Math.floor(size * (maxWidth / width)) : size;
}

export function Headline({ blocks }: { blocks: HeadlineBlock[] }) {
  const theme = useMotionTheme();
  const t = useTime();
  const { headline, line, formula } = theme.type;
  // Centred on the frame, a line stays clear of the covered right-hand column.
  const maxWidth = theme.frame.width - 2 * theme.covered.right - 20;
  return (
    <svg width={theme.frame.width} height={theme.frame.height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="headline-glow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation={10} result="b" />
          <feColorMatrix in="b" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.25 0" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {blocks.map((block) => {
        if (t < block.a - 0.01 || t > block.b + 0.32) return null;
        const out = 1 - eIO(P(t, block.b, block.b + 0.3));
        const e1 = block.a <= 0 ? { a: 1, dy: 0 } : enter(t, block.a, 0.6, 26);
        return (
          <g key={`${block.a}-${block.title}`} data-qa="headline">
            <text
              x={540}
              y={headline.y + e1.dy - 14 * (1 - out)}
              textAnchor="middle"
              fontSize={fitSize(block.title, headline.size, headline.weight, theme.font.sans, headline.tracking, maxWidth)}
              fontWeight={headline.weight}
              letterSpacing={headline.tracking}
              fill={theme.ink.line}
              opacity={e1.a * out}
              filter="url(#headline-glow)"
            >
              {block.title}
            </text>
            {block.lines.map(([start, text], index) => {
              const next = block.lines[index + 1];
              const e = start < 0 ? { a: 1, dy: 0 } : enter(t, start, 0.5, 18);
              const o2 = next ? 1 - eIO(P(t, next[0] - 0.25, next[0])) : 1;
              const mono = isFormula(text);
              return (
                <text
                  key={`${start}-${text}`}
                  x={540}
                  y={line.y + e.dy}
                  textAnchor="middle"
                  fontFamily={mono ? theme.font.mono : theme.font.sans}
                  fontSize={mono ? formula.size : fitSize(text, line.size, 500, theme.font.sans, 0, maxWidth)}
                  fontWeight={500}
                  fill={mono ? theme.ink.muted : "rgba(255,255,255,0.86)"}
                  opacity={e.a * out * o2}
                >
                  {text}
                </text>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * A hero object's window: it enters scaling 1.06 → 1 and leaves scaling to 0.94, fading, around
 * the hero centre. Children are positioned in frame coordinates.
 */
export function Hero({ alpha, scale, children }: { alpha: number; scale: number; children: ReactNode }) {
  const theme = useMotionTheme();
  if (alpha <= 0.001) return null;
  const { x, y } = theme.layout.hero;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: alpha,
        transform: `scale(${scale})`,
        transformOrigin: `${x}px ${y}px`,
      }}
    >
      {children}
    </div>
  );
}
