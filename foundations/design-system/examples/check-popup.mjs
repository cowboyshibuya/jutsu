import assert from "node:assert/strict";

// Playwright Chromium, default motion. Pass [clientX, clientY] for context menus.
export async function checkPopup(page, el, pointer) {
  await el.waitFor();
  await page.waitForTimeout(210);
  const p = await el.evaluate((node) => {
    const s = getComputedStyle(node),
      r = node.getBoundingClientRect();
    return {
      side: node.dataset.side,
      rtl: s.direction === "rtl",
      origin: s.transformOrigin.split(" ").map(parseFloat),
      duration: s.transitionDuration,
      anchor: s.getPropertyValue("--transform-origin"),
      x: r.x,
      y: r.y,
      w: r.width,
      h: r.height,
      dx: CSSNumericValue.parse(s.getPropertyValue("--pop-x")).to("px").value,
      dy: CSSNumericValue.parse(s.getPropertyValue("--pop-y")).to("px").value,
      scale: parseFloat(s.getPropertyValue("--pop-scale")),
    };
  });
  assert.ok(p.anchor, "Base UI must supply the actual anchor");
  assert.equal(p.duration, "0.18s");
  assert.equal(p.scale, 0.96);
  const side = ({
    "inline-start": p.rtl ? "right" : "left",
    "inline-end": p.rtl ? "left" : "right",
  })[p.side] ?? p.side;
  const shifts = { top: [0, 4], bottom: [0, -4], left: [4, 0], right: [-4, 0] };
  assert.deepEqual([p.dx, p.dy], shifts[side], "Shift must use the resolved side");
  const { width, height } = page.viewportSize();
  assert.ok(p.x >= 7 && p.y >= 7 && p.x + p.w <= width - 7 && p.y + p.h <= height - 7, JSON.stringify(p));
  const [x, y] = p.origin;
  if (pointer) {
    const [px, py] = pointer;
    assert.ok(Math.abs(p.x + x - px) < 2 && Math.abs(p.y + y - py) < 2, JSON.stringify(p));
  } else if (side === "top") assert.ok(y >= p.h);
  else if (side === "bottom") assert.ok(y <= 0);
  else if (side === "left") assert.ok(x >= p.w);
  else if (side === "right") assert.ok(x <= 0);
  else assert.fail("Unknown placement " + p.side);
  return p;
}
