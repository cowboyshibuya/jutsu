import assert from "node:assert/strict";

// Playwright. Use an isolated context and a route with tabs, Home, and a foldable
// group containing two SVG links. Start expanded, with no menus or dialogs open.
export async function checkSidebar(page) {
  const sidebar = page.locator("#workspace-sidebar");
  const toggle = page.locator('[data-breadcrumbs] [aria-controls="workspace-sidebar"]');
  const section = sidebar.locator("nav button[aria-controls][aria-expanded]").first();
  const panel = page.locator('[id="' + (await section.getAttribute("aria-controls")) + '"]');
  const links = panel.getByRole("link");
  const box = async (el) => {
    const rect = await el.boundingBox();
    assert.ok(rect, "Expected visible " + el);
    return rect;
  };
  const center = async (el) => {
    const r = await box(el);
    return r.y + r.height / 2;
  };
  const press = (key) => page.keyboard.press(key);
  const expanded = (el) => el.getAttribute("aria-expanded");
  const settle = () => page.waitForTimeout(260);
  const width = (width) => page.setViewportSize({ width, height: 640 });

  await width(1024);
  await settle();
  const rail = await box(sidebar);
  assert.equal(rail.width, 232);
  assert.equal(
    await center(sidebar.locator("[data-workspace-bar]")),
    await center(page.locator("[data-tab-bar] > :first-child")),
  );
  assert.ok(Math.abs((await center(toggle)) - (await center(sidebar.getByRole("link").first()))) <= 0.5);

  const first = links.first();
  const row = await box(first);
  const glyph = first.locator("svg").first();
  const label = first.locator("span").nth(1);
  const before = [row, await box(glyph), await box(label)];
  assert.deepEqual([row.x - rail.x, row.width, row.height], [16, 200, 28]);
  assert.equal((await box(links.nth(1))).y - row.y, 29);
  assert.equal((await box(section.locator("span"))).x, row.x + 8);
  assert.deepEqual([before[1].width, before[1].x - row.x, before[2].x - row.x], [14, 9, 32]);
  const tone = () => first.evaluate((el) => getComputedStyle(el).backgroundColor);
  const resting = await tone();
  // An implicit grid column will grow to its longest word, bypassing ellipsis.
  const fits = await label.evaluate((node) => {
    const probe = document.createTextNode("LongWorkspaceName".repeat(12));
    node.append(probe);
    try {
      return (
        node.scrollWidth > node.clientWidth &&
        getComputedStyle(node).textOverflow === "ellipsis" &&
        node.closest("a").getBoundingClientRect().width === 200
      );
    } finally {
      probe.remove();
    }
  });
  assert.ok(fits, "A long label expanded the sidebar row");
  await first.hover();
  await settle();
  assert.notEqual(await tone(), resting);
  assert.deepEqual([await box(first), await box(glyph), await box(label)], before, "Hover moved content");

  await section.click();
  await settle();
  assert.equal((await box(panel)).height, 0);
  assert.ok(await panel.evaluate((el) => el.inert));
  await page.reload();
  await section.waitFor();
  assert.equal(await expanded(section), "false");
  await section.click();
  await settle();
  assert.equal(await expanded(section), "true");
  assert.equal(
    await panel.evaluate((el) => el.firstElementChild && getComputedStyle(el.firstElementChild).overflow),
    "visible",
  );

  const glyphRail = toggle.locator("svg rect").last();
  await page.mouse.move(0, 0);
  await settle();
  const full = await box(glyphRail);
  await toggle.hover();
  await settle();
  assert.ok((await box(glyphRail)).width < full.width);
  await toggle.click();
  await settle();
  assert.equal(await expanded(toggle), "false");
  assert.ok(await sidebar.evaluate((el) => el.inert));
  assert.equal((await box(page.locator("main"))).x, 8);
  await page.reload();
  await toggle.waitFor();
  assert.equal(await expanded(toggle), "false");
  await press("Control+b");
  await settle();
  assert.equal(await expanded(toggle), "true");

  await width(767);
  await settle();
  const main = page.locator("main");
  const mobile = await box(main);
  await press("Control+b");
  await settle();
  assert.equal(await expanded(toggle), "true");
  assert.deepEqual(await box(main), mobile);
  assert.ok(await main.evaluate((el) => !!el.closest("[inert]")));
  assert.ok(await sidebar.evaluate((el) => el.contains(document.activeElement)));
  await press("Escape");
  assert.equal(await expanded(toggle), "false");
  assert.ok(await toggle.evaluate((el) => el === document.activeElement));
  await toggle.click();
  await width(768);
  await settle();
  assert.equal(await expanded(toggle), "true");
  assert.equal(await page.locator("[data-scrim]").count(), 0);
  assert.equal((await box(main)).x, 232);
}
