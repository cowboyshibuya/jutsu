import type { ProbedBox } from "./layout-probe";

/** The empty space between two boxes along each axis; negative means they overlap on it. */
const spaceX = (a: ProbedBox, b: ProbedBox) => Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
const spaceY = (a: ProbedBox, b: ProbedBox) => Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));

export function inspectLayout(boxes: ProbedBox[], composition: { height: number; width: number }) {
  const FRAME =
    composition.height > composition.width
      ? { left: 40, right: 940, top: 180, bottom: 1500 }
      : {
          left: composition.width * 0.05,
          right: composition.width * 0.95,
          top: composition.height * 0.05,
          bottom: composition.height * 0.95,
        };
  boxes = boxes.filter((box) => box.opacity >= 0.05 && box.w > 0 && box.h > 0);
  const problems: string[] = boxes.length
    ? []
    : ["No visible data-qa boxes. Check LayoutProbe and frame selection."];
  for (const box of boxes) {
    if (!Number.isFinite(box.gap) || box.gap < 0) problems.push(`${box.name} has an invalid gap`);
    const out = [
      box.x < FRAME.left && `left edge at x ${box.x}`,
      box.x + box.w > FRAME.right && `right edge at x ${box.x + box.w}`,
      box.y < FRAME.top && `top at y ${box.y}`,
      box.y + box.h > FRAME.bottom && `bottom at y ${box.y + box.h}`,
    ].filter(Boolean);
    if (out.length) problems.push(`${box.name} leaves the readable frame: ${out.join(", ")}`);
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      if (a.parents.includes(b.id) || b.parents.includes(a.id)) continue;
      const need = Math.max(a.gap, b.gap);
      const sx = spaceX(a, b);
      const sy = spaceY(a, b);
      if (sx < 0 && sy < 0) problems.push(`${a.name} overlaps ${b.name} by ${-sy} px`);
      else if (Math.max(sx, sy) < need)
        problems.push(`${a.name} and ${b.name} are ${Math.max(sx, sy)} px apart, need ${need}`);
    }
  }
  return { boxes, problems };
}
