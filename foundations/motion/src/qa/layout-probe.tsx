import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

/**
 * The layout check's eyes. Rendered only when a composition receives `qa: true`
 * (`bun run layout <id>`): once the frame has painted, it measures every element marked
 * `data-qa="<name>"` and prints the boxes for `scripts/layout.ts` to judge.
 *
 * Mark the boxes a viewer reads as separate things: each card, each headline line, the brand, the
 * call to action's parts. `data-qa-gap="<px>"` raises the space a box needs around it (40 px
 * by default). A box inside another marked box is its content and is not compared with it.
 */
export type ProbedBox = {
  id: number;
  parents: number[];
  name: string;
  gap: number;
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
};

function effectiveOpacity(element: Element) {
  let opacity = 1;
  for (let node: Element | null = element; node; node = node.parentElement)
    opacity *= Number(getComputedStyle(node).opacity);
  return opacity;
}

export function LayoutProbe() {
  const [handle] = useState(() => delayRender("Measuring the layout"));
  useEffect(() => {
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        const elements = Array.from(document.querySelectorAll("[data-qa]"));
        const boxes: ProbedBox[] = elements.map((element, id) => {
          const rect = element.getBoundingClientRect();
          return {
            id,
            parents: elements.flatMap((other, index) =>
              other !== element && other.contains(element) ? [index] : [],
            ),
            name: element.getAttribute("data-qa") ?? "",
            gap: Number(element.getAttribute("data-qa-gap") ?? 40),
            x: Math.round(rect.left),
            y: Math.round(rect.top),
            w: Math.round(rect.width),
            h: Math.round(rect.height),
            opacity: Math.round(effectiveOpacity(element) * 100) / 100,
          };
        });
        console.log(`QA_LAYOUT ${JSON.stringify(boxes)}`);
        continueRender(handle);
      }),
    );
  }, [handle]);
  return null;
}
