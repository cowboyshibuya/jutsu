import assert from "node:assert/strict";

// Playwright. Open the first step of example.tsx, or a host with the same field ids, in a fresh
// context with normal motion. The host's create request must succeed for the name given here.
export async function checkOnboarding(page, { company = "Northwind Studio", project = "Atlas" } = {}) {
  const preview = page.locator("[data-setup-preview]");
  const primary = page.locator("main button[type=submit]");
  const title = () => page.getByRole("heading", { level: 1 }).innerText();
  const settle = () => page.waitForTimeout(400);
  const box = async (locator) => {
    const rect = await locator.boundingBox();
    assert.ok(rect, "Expected visible " + locator);
    return rect;
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await settle();
  // The picture is for the eyes, and the window's edge cuts it.
  assert.ok(await preview.evaluate((node) => node.inert && node.getAttribute("aria-hidden") === "true"), "The preview can be reached");
  const edge = await box(preview);
  assert.deepEqual([edge.x + edge.width, edge.y + edge.height], [1440, 900], "The preview stops short of the window's edge");
  assert.ok(await page.locator("#workspace").evaluate((node) => node === document.activeElement), "The first field has no focus");
  assert.ok(await primary.isDisabled(), "An empty step can be sent");

  // Typing fills the picture without moving the form or replaying its entrance.
  const form = await box(page.locator("form"));
  await page.evaluate(() => {
    window.arrivals = 0;
    document.querySelector("main").addEventListener("animationstart", () => window.arrivals++);
  });
  await page.locator("#workspace").pressSequentially(company);
  await settle();
  assert.ok((await preview.innerText()).includes(company), "The preview does not take the name");
  assert.equal(await page.evaluate(() => window.arrivals), 0, "Typing replays the entrance");
  assert.deepEqual(await box(page.locator("form")), form, "Typing moves the form");
  const suggested = await page.inputValue("#slug");
  assert.equal(suggested, company.toLowerCase().replaceAll(" ", "-"));

  // One's own address stays, and emptying it follows the name again.
  await page.fill("#slug", "mine");
  await page.locator("#workspace").press("End");
  await page.locator("#workspace").pressSequentially("s");
  assert.equal(await page.inputValue("#slug"), "mine");
  await page.locator("#workspace").press("Backspace");
  await page.fill("#slug", "");
  assert.equal(await page.inputValue("#slug"), suggested);

  // Return moves on, Back keeps every answer.
  const first = await title();
  await page.locator("#workspace").press("Enter");
  await page.locator("#project").waitFor();
  await page.fill("#project", project);
  await settle();
  assert.ok((await preview.innerText()).includes(`${await page.inputValue("#key")}-1`), "The preview does not number the tasks");
  await page.getByRole("button", { name: "Back" }).click();
  assert.equal(await title(), first);
  assert.equal(await page.inputValue("#workspace"), company);
  await page.locator("#workspace").press("Enter");
  assert.equal(await page.inputValue("#project"), project);

  // A narrow screen keeps the form alone, with nothing off the side.
  for (const width of [1023, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await settle();
    assert.ok(!(await preview.isVisible()), `The preview shows at ${width}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `The page scrolls sideways at ${width}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // The last step can be left empty, and its button says so.
  await primary.click();
  await page.locator("#emails").waitFor();
  const skip = await primary.innerText();
  await page.fill("#emails", "sam@example.com, ines@example.com");
  await settle();
  assert.notEqual(await primary.innerText(), skip);
  assert.ok((await preview.innerText()).includes("ines@example.com"));
}
