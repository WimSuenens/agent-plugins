// Slice 436 step 2: Home of look G, as design/direction.md orders it ("Home, in this order", "Run diagram", "Motion").
// Shell, tokens, contrast and keyboard are checked for every page in look.test.mjs and shell.test.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { BASE, realBuild, serve, launch, PAGE_HELPERS } from "./lib.mjs";

let srv, browser;
before(async () => { srv = await serve(realBuild()); browser = await launch(); });
after(async () => { await browser?.close(); await srv?.close(); });

async function open(route, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  await page.goto(srv.origin + route);
  await page.evaluate(PAGE_HELPERS);
  await page.evaluate(() => document.fonts?.ready);
  return { ctx, page };
}

const TEXT = {
  en: {
    route: `${BASE}/`, primary: ["Getting started", `${BASE}/getting-started/`], note: "Four steps to a first command", caption: "How a factory run goes",
    stages: [["You", "Answer a few questions about the destination."], ["Agents", "The factory works."], ["You", "It comes back to you only for the one-way doors: the decisions that can’t be undone."], ["Agents", "Your idea is taken all the way to merged pull requests."]],
    reference: [["Open the reference", `${BASE}/reference/`], ["Skills", `${BASE}/skills/`], ["Agents", `${BASE}/agents/`]],
  },
  nl: {
    route: `${BASE}/nl/`, primary: ["Aan de slag", `${BASE}/nl/getting-started/`], note: "Vier stappen naar een eerste commando", caption: "Zo loopt een run van de fabriek",
    stages: [["Jij", "Beantwoord een paar vragen over de bestemming."], ["Agenten", "De fabriek gaat aan het werk."], ["Jij", "Ze komt alleen bij je terug voor de beslissingen die niet terug te draaien zijn."], ["Agenten", "Je idee wordt helemaal uitgewerkt tot samengevoegde pull requests."]],
    reference: [["Naslag", `${BASE}/nl/reference/`], ["Vaardigheden", `${BASE}/nl/skills/`], ["Agenten", `${BASE}/nl/agents/`]],
  },
};

for (const [lang, t] of Object.entries(TEXT)) {
  test(`${lang}: command, title, lede, primary link, run diagram, plugins and reference, in this order`, async () => {
    const { ctx, page } = await open(t.route);
    const m = await page.evaluate(() => {
      const text = (e) => e.textContent.trim().replace(/\s+/g, " ");
      const order = ["main figure[data-command]", "h1", "[data-lede]", "[data-start]", "figure[data-run]", "#what", "[data-tiles]", "#reference", "[data-reference-pages]"].map((s) => document.querySelector(s));
      const a = document.querySelector("a[data-primary]");
      return {
        ordered: order.every((e, i) => i === 0 || !!(order[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)),
        command: document.querySelector("main figure[data-command] pre").textContent,
        primary: [text(a), a.getAttribute("href")], note: text(document.querySelector("[data-start] p")),
        caption: text(document.querySelector("[data-run-title]")), run: document.querySelector("figure[data-run] code").textContent,
        stages: [...document.querySelectorAll("figure[data-run] li")].map((li) => [...li.querySelectorAll("p")].map(text)),
        tiles: [...document.querySelectorAll("[data-tiles] li")].map(text),
        reference: [...document.querySelectorAll("#reference ~ p a, [data-reference-pages] a")].map((x) => [text(x), x.getAttribute("href")]),
        door: [...document.querySelectorAll('svg[data-drawing="door"]')].map((s) => [s.getAttribute("viewBox"), s.getAttribute("aria-hidden"), s.checkVisibility()]),
      };
    });
    await ctx.close();
    assert.deepEqual(m, {
      ordered: true, command: "/plugin marketplace add WimSuenens/agent-plugins", primary: t.primary, note: t.note, caption: t.caption,
      run: '/factory:run "your idea in a sentence"', stages: t.stages, tiles: ["factory", "wayfinding", "design", "toolkit"], reference: t.reference,
      door: [["0 0 72 96", "true", true]],
    });
  });

  test(`${lang}: on a phone the primary link is on the first screen and Copy takes the command`, async () => {
    const { ctx, page } = await open(t.route, { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    assert.ok(await page.evaluate(() => document.querySelector("a[data-primary]").getBoundingClientRect().bottom <= innerHeight));
    await page.click("figure[data-command] button[data-copy]");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "/plugin marketplace add WimSuenens/agent-plugins");
    await ctx.close();
  });
}

test("the run diagram has four columns where it has room, and stacks where it has not; the plugins go 2 by 2 below 50rem", async () => {
  for (const [width, columns, tiles] of [[1440, 4, 4], [1280, 4, 4], [900, 1, 4], [390, 1, 2], [320, 1, 2]]) {
    const { ctx, page } = await open(`${BASE}/nl/`, { viewport: { width, height: 900 } });
    const m = await page.evaluate(() => {
      const distinct = (s) => new Set([...document.querySelectorAll(s)].map((e) => Math.round(e.getBoundingClientRect().left))).size;
      const fits = [...document.querySelectorAll("[data-tiles] li, figure[data-run] li, figure[data-run] p")].every((e) => e.scrollWidth <= e.clientWidth + 1);
      return [distinct("figure[data-run] li"), distinct("[data-tiles] li"), fits];
    });
    await ctx.close();
    assert.deepEqual(m, [columns, tiles, true], `${width}px`);
  }
});

const animations = (page) => page.evaluate(() => document.getAnimations().map((a) => ({
  name: a.animationName, delay: a.effect.getTiming().delay, duration: a.effect.getTiming().duration, count: a.effect.getTiming().iterations, easing: a.effect.getKeyframes()[0].easing,
})));

test("motion: four blocks appear in turn and never half visible, the cursor blinks, the line draws and the door pulses", async () => {
  const { ctx, page } = await open(`${BASE}/`);
  const all = await animations(page);
  const of = (name) => all.filter((a) => a.name === name);
  assert.deepEqual(of("fade-in").map((a) => a.delay).sort((a, b) => a - b), [0, 250, 450, 650]);
  assert.deepEqual([...new Set(of("fade-in").map((a) => a.easing))], ["steps(1, start)"]);
  assert.deepEqual(of("blink").map((a) => [a.duration, a.count]), [[1100, 4]]);
  assert.deepEqual(of("draw-right").map((a) => a.delay).sort((a, b) => a - b), [300, 700, 2000, 2400]);
  assert.deepEqual(of("knock").map((a) => [a.delay, a.duration, a.count]), [[1100, 400, 2]]);
  await ctx.close();
});

test("motion: with reduced motion nothing moves and everything is visible", async () => {
  const { ctx, page } = await open(`${BASE}/`, { reducedMotion: "reduce" });
  assert.deepEqual(await animations(page), []);
  assert.deepEqual(await page.evaluate(() => ["figure[data-command]", "h1", "[data-lede]", "[data-start]"].map((s) => getComputedStyle(document.querySelector(s)).opacity)), ["1", "1", "1", "1"]);
  await ctx.close();
});
