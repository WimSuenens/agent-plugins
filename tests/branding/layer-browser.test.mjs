// The feedback layer in a real browser: the dialog that opens from any decision tag. Skipped when Playwright
// (apps/site/node_modules) or its Chromium is not installed. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { addLayer } from "../../plugins/branding/scripts/feedback.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const brandText = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const example = fs.readFileSync(path.join(here, "../../plugins/branding/skills/showcase/references/example-presentation.html"), "utf8");

let chromium = null;
try {
  chromium = createRequire(path.join(here, "../../apps/site/package.json"))("playwright").chromium;
  const probe = await chromium.launch();
  await probe.close();
} catch {
  chromium = null;
}
const skip = chromium ? false : "Playwright with Chromium is not installed (apps/site)";

const tag = (id) => `.brf-wrap:has(> [data-d="${id}"]) .brf-tag`;

test("one dialog opens from any tag, steps through the decisions, closes outside, and keeps what was typed", { skip }, async () => {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "layer-"));
  const html = addLayer(example, parseBrand(brandText).brand, { language: "en" });
  assert.deepEqual(html.problems, []);
  fs.writeFileSync(path.join(dir, "presentation.html"), html.html);
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(dir, "presentation.html")).href);
    assert.equal(await page.locator(".brf-tag").first().isVisible(), false, "opens clean");
    await page.click(".brf-toggle");
    const dialog = page.locator("dialog.brf-dialog");
    const title = () => page.locator(".brf-dialog-title").textContent();
    const total = await page.evaluate(() => new Set([...document.querySelectorAll("[data-d]")].map((e) => e.dataset.d)).size);

    await page.locator(tag("D4")).first().click();
    assert.equal(await dialog.evaluate((d) => d.open), true);
    assert.equal(await title(), `D4 · 4 / ${total}`);
    const proposal = dialog.locator("textarea").first();
    assert.equal(await proposal.evaluate((a) => a === document.activeElement), true, "focus is in the proposal field");
    await proposal.fill("Not for: racers who buy by weight.");
    assert.equal(await page.locator('[data-d="D4"]').nth(1).textContent(), "Not for: racers who buy by weight.", "shown in both places");
    await page.evaluate(() => { window.keys = 0; document.addEventListener("keydown", () => { window.keys++; }); });
    await proposal.press("ArrowRight");
    await proposal.press("Home");
    assert.equal(await page.evaluate(() => window.keys), 0, "keys typed in the dialog never reach the slides");

    await page.click(".brf-dialog-head button:has-text('Next')");
    assert.match(await title(), /^D5 · 5 /);
    await dialog.locator("textarea").nth(1).fill("About five.");
    await page.click(".brf-dialog-head button:has-text('Previous')");
    assert.match(await title(), /^D4 · /);
    assert.equal(await dialog.locator("textarea").first().inputValue(), "Not for: racers who buy by weight.");
    for (let i = 0; i < 4; i++) await page.click(".brf-dialog-head button:has-text('Previous')");
    assert.match(await title(), new RegExp(` · ${total} / ${total}$`), "previous from the first wraps to the last");

    await page.mouse.click(5, 5);
    assert.equal(await dialog.evaluate((d) => d.open), false, "a click outside closes it");
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains("brf-tag")), true, "focus goes back to a tag");
    await page.locator(tag("D4")).first().click();
    const box = await dialog.locator("textarea").first().boundingBox();
    await page.mouse.move(box.x + 10, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(5, 5);
    await page.mouse.up();
    assert.equal(await dialog.evaluate((d) => d.open), true, "a drag from inside to outside keeps it open");
    await page.keyboard.press("Escape");
    assert.equal(await dialog.evaluate((d) => d.open), false, "Escape closes it");
    assert.equal(await page.locator(tag("D4")).first().evaluate((t) => t.classList.contains("brf-filled")), true, "the tag of a filled decision is dark");

    await page.reload();
    await page.click(".brf-toggle");
    await page.locator(tag("D5")).first().click();
    assert.equal(await dialog.locator("textarea").nth(1).inputValue(), "About five.", "it survives a reload");
    await page.keyboard.press("Escape");

    await page.click(".brf-sheet");
    await page.fill(".brf-panel input[type=text]", "Tester");
    const [download] = await Promise.all([page.waitForEvent("download"), page.click(".brf-panel button:has-text('Download feedback')")]);
    const file = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
    assert.equal(file.format, "branding-feedback");
    assert.equal(file.formatVersion, 1);
    assert.deepEqual(file.decisions.map((d) => d.id), ["D4", "D5"]);
    assert.equal(file.decisions[0].proposal, "Not for: racers who buy by weight.");

    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".brf-tag").first().isVisible(), false, "tags are not printed");
    await page.emulateMedia({ media: "screen" });
    await page.setViewportSize({ width: 390, height: 800 });
    await page.locator(tag("D4")).first().click();
    const rect = await dialog.boundingBox();
    assert.ok(rect.x >= 0 && rect.x + rect.width <= 390, "fits a 390 px screen");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
