import { Img, staticFile } from "remotion";
import { P, eIO, eOut5, lerp } from "../hooks/time";
import { useMotionTheme } from "../theme/theme";

/**
 * Document reveal (video-shotcraft `document-typewriter-reveal`): a real document page, floating in
 * the dark with an accent backlight, writes itself block by block, two at a time, behind a single
 * caret, while the camera pulls back from a tilted close-up of its header to the whole page. Shows
 * "the document fills itself": road sheets, reports, invoices.
 *
 * `src` is a real render of the document (a PDF page at 4× through `pdftoppm -r 288`), never a
 * redrawing of it. `blocks` are in the page's own points; the mask is the paper's colour.
 */
export type RevealBlock = { x: number; y: number; w: number; h: number };

const PAIR_GAP = 0.15;
const WIPE = 0.3;

export function DocumentReveal({ t, start, src, page, blocks, width, top, paper = "#fff" }: {
  t: number;
  start: number;
  src: string;
  page: { w: number; h: number };
  blocks: RevealBlock[];
  width: number;
  top: number;
  paper?: string;
}) {
  const accent = useMotionTheme().ink.trail;
  const local = t - start;
  const pull = eIO(P(local, 0.1, 2.3));
  const zoom = lerp(1.5, 1, pull) * lerp(1, 1.025, P(local, 2.3, 5));
  const rotY = lerp(-16, 0, pull);
  const rotX = lerp(8, 2, pull);
  const scale = width / page.w;
  const height = page.h * scale;
  const slide = eOut5(P(local, 0, 0.6));
  const cueOf = (i: number) => 0.45 + Math.floor(i / 2) * PAIR_GAP * 2 + (i % 2) * PAIR_GAP;
  const writing = blocks.findIndex((_, i) => local >= cueOf(i) && local < cueOf(i) + WIPE);

  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1600, opacity: slide }}>
      <div style={{
        position: "absolute", left: 540 - width / 2, top: top + (1 - slide) * 60, width, height,
        transformOrigin: "50% 50%",
        transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${zoom})`,
      }}>
        <div style={{ position: "absolute", inset: -40, borderRadius: 60, background: `radial-gradient(closest-side, ${accent}52, transparent)`, filter: "blur(30px)" }} />
        <div data-qa={local > 2.4 ? "document" : undefined} style={{
          position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background: paper,
          boxShadow: "0 0 0 1.5px rgba(255,255,255,0.5), 0 50px 90px rgba(0,0,12,0.7)",
        }}>
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", display: "block" }} />
          {blocks.map((block, i) => {
            const p = P(local, cueOf(i), cueOf(i) + WIPE);
            const reveal = p <= 0 ? 0 : p >= 1 ? 1 : eIO(p);
            if (reveal >= 1) return null;
            const left = (block.x + block.w * reveal) * scale;
            return (
              <div key={i}>
                <div style={{ position: "absolute", left: left - 1, top: block.y * scale - 1, width: (block.w * (1 - reveal) + 8) * scale, height: block.h * scale + 2, background: paper }} />
                {i === writing ? (
                  <div style={{ position: "absolute", left: left - 1.5, top: block.y * scale + 2, width: 3, height: Math.min(block.h * scale - 4, 40), background: accent, boxShadow: `0 0 8px ${accent}` }} />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
