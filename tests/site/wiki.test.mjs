// Slice 188, sections B, C and F on the real build: navigation tree (AC-5 to AC-9), see-also (AC-13), draft notice (AC-21),
// code blocks (AC-23), AC-24 parts. Slice 436 moved the shell to Starlight; the shell hooks, skip link, phone menu and
// breakpoints are in shell.test.mjs and the order inside main in oracle.checkPage.
// The per-page agreement with the page tree (labels, links, nesting, current, breadcrumb, contents, see-also, switcher) is
// checked for every page in pages.test.mjs through oracle.checkPage; this file adds the behaviour in a browser.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { BASE, ROUTES, realBuild, htmlFiles, routeOf, serve, launch, readPage, parseColor, blend, ratio, bgFromLayers, PAGE_HELPERS } from "./lib.mjs";
import { loadEntries, oracle, pageOfRoute } from "./oracle.mjs";

let dist, srv, browser, o;
before(async () => { dist = realBuild(); srv = await serve(dist); browser = await launch(); o = oracle(await loadEntries()); });
after(async () => { await browser?.close(); await srv?.close(); });

const routes = () => htmlFiles(dist).map((f) => routeOf(f));
async function open(route, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  const page = await ctx.newPage();
  await page.goto(srv.origin + route);
  await page.evaluate(PAGE_HELPERS);
  return { ctx, page };
}

test("the routes the browser tests walk are the pages of the build (computed), and every page of the page tree is among them (225, 471, 494, 509)", () => {
  assert.deepEqual(routes().sort(), [...ROUTES].sort());
});

// ---------- AC-9 ----------
test("AC-9 each nav has its own name in the page's language: the Dutch names differ from the English ones, hooks are the six stable data-nav values", async () => {
  const ctx = await browser.newContext();
  try {
    const en = await readPage(ctx, srv.origin, `${BASE}/getting-started/`);
    const nl = await readPage(ctx, srv.origin, `${BASE}/nl/getting-started/`);
    const names = (d) => Object.fromEntries(d.navs.map((n) => [n.hook, n.name]));
    const [a, b] = [names(en), names(nl)];
    assert.deepEqual(Object.keys(a).sort(), ["breadcrumb", "contents", "language", "pages", "see-also", "site"]);
    assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort());
    for (const k of Object.keys(a)) assert.notEqual(a[k].toLowerCase(), b[k].toLowerCase(), `${k}: the Dutch name must be Dutch`);
    // The names that 156 fixed stay; the contents list is "On this page" (436: by label or labelledby)
    assert.equal(a.language, "Language");
    assert.equal(a.contents, "On this page");
    assert.equal(a.breadcrumb, "Breadcrumb");
  } finally { await ctx.close(); }
});

// ---------- AC-6: marked by more than colour (AC-24) ----------
test("AC-6 / AC-24 the current tree entry differs from the others by more than colour", async () => {
  for (const route of routes()) {
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => {
      const st = (a) => {
        const cs = getComputedStyle(a), b = getComputedStyle(a, "::before"), af = getComputedStyle(a, "::after");
        const li = getComputedStyle(a.closest("li") ?? a.parentElement);
        return [cs.fontWeight, cs.textDecorationLine, cs.textDecorationStyle, cs.fontStyle, cs.borderTopWidth, cs.borderBottomWidth, cs.borderLeftWidth, cs.boxShadow, cs.outlineStyle, b.content, af.content, li.borderLeftWidth].join("|");
      };
      const cur = document.querySelector('nav[data-nav=pages] a[aria-current=page]');
      const others = [...document.querySelectorAll('nav[data-nav=pages] a:not([aria-current])')];
      return { cur: st(cur), others: others.map(st), links: others.length };
    });
    await ctx.close();
    assert.ok(m.links >= 1);
    assert.ok(m.others.some((x) => x !== m.cur), `${route}: current entry is distinguished by weight, rule, underline or marker, not by colour alone`);
  }
});

// ---------- AC-7: keyboard, no script ----------
for (const route of ["/getting-started/", "/nl/getting-started/", "/reference/", "/nl/reference/", "/skills/", "/agents/", "/nl/skills/", "/nl/agents/"].map((r) => BASE + r)) {
  test(`AC-7 ${route}: with scripts off every tree entry is reachable by Tab in reading order, shows a focus indicator, Enter follows it, no trap`, async () => {
    const { ctx, page } = await open(route, { javaScriptEnabled: false });
    const want = await page.evaluate(() => [...document.querySelectorAll("nav[data-nav=pages] a")].map((a) => a.getAttribute("href")));
    // One round of Tab: it ends when the focus leaves the page or comes back to an element it has had. Elements that are in the
    // markup but not shown (a closed "On this page", a hidden button) are not Tab stops, so nothing is counted in advance.
    const limit = await page.evaluate(() => document.querySelectorAll("a[href], button, summary, select, [tabindex]").length);
    const seen = [], outlines = [];
    let end = null;
    for (let i = 0; i < limit + 2 && !end; i++) {
      await page.keyboard.press("Tab");
      const f = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return { end: "left" };
        if (e.dataset.qaStop !== undefined) return { end: e.dataset.qaStop === "0" ? "wrapped" : "trap" };
        e.dataset.qaStop = String(document.querySelectorAll("[data-qa-stop]").length);
        const cs = getComputedStyle(e);
        return { inTree: e.tagName === "A" && !!e.closest("nav[data-nav=pages]"), href: e.getAttribute("href"), ow: parseFloat(cs.outlineWidth), os: cs.outlineStyle };
      });
      end = f.end ?? null;
      if (f.inTree) { seen.push(f.href); outlines.push(f.os !== "none" && f.ow > 0); }
    }
    assert.ok(end === "left" || end === "wrapped", `no trap: Tab goes round the whole page (${end})`);
    assert.deepEqual(seen, want, "every tree entry, once, in tree (reading) order");
    assert.ok(outlines.every(Boolean), "visible focus indicator on every entry");
    const target = want.find((h) => h !== route) ?? want[0];
    await page.focus(`nav[data-nav=pages] a[href="${target}"]`);
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => u.pathname === target);
    await ctx.close();
  });
}

// ---------- AC-13: Home and Getting started show see-also in both languages ----------
test("AC-13 Home and Getting started each show at least one see-also link in each language, all inside the page's language", async () => {
  const ctx = await browser.newContext();
  try {
    for (const route of routes().filter((r) => ["", "getting-started"].includes(pageOfRoute(r).slug))) {
      const d = await readPage(ctx, srv.origin, route);
      assert.ok(d.seeAlsoItems.length >= 1, `${route}: see-also`);
      for (const i of d.seeAlsoItems) assert.ok(i.a.href.startsWith(`${BASE}/nl/`) === (d.lang === "nl"), `${route}: ${i.a.href} stays in the language`);
    }
  } finally { await ctx.close(); }
});

// ---------- AC-21: the notice ----------
test("AC-21 the draft notice is a plain paragraph in Dutch, distinguished by a rule or border, not an alert", async () => {
  for (const route of routes().filter((r) => pageOfRoute(r).lang === "nl" && o.isDraft(pageOfRoute(r).slug))) {
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => {
      const n = document.querySelector("[data-draft-notice]"), cs = getComputedStyle(n);
      const lang = n.closest("[lang]")?.getAttribute("lang");
      return { tag: n.tagName, role: n.getAttribute("role"), text: n.textContent.trim(), lang, border: ["Top", "Bottom", "Left", "Right"].some((s) => cs[`border${s}Style`] !== "none" && parseFloat(cs[`border${s}Width`]) > 0), words: n.textContent.trim().split(/\s+/).length };
    });
    await ctx.close();
    assert.equal(m.tag, "P"); assert.notEqual(m.role, "alert"); assert.equal(m.lang, "nl");
    assert.ok(m.words >= 4 && m.words <= 40, "one short notice");
    assert.ok(/concept|vertaling|controle/i.test(m.text), `a Dutch draft notice: ${m.text}`);
    assert.ok(m.border, `${route}: distinguished by a rule or border`);
  }
});

// ---------- AC-23 on the real Getting started pages ----------
for (const route of [`${BASE}/getting-started/`, `${BASE}/nl/getting-started/`]) {
  test(`AC-23 320px ${route}: no horizontal scroll, every code block inside the viewport and wrapped, text at least 4.5:1`, async () => {
    const { ctx, page } = await open(route, { viewport: { width: 320, height: 640 } });
    const m = await page.evaluate(() => {
      const pres = [...document.querySelectorAll("main pre")].map((p) => {
        const code = p.querySelector("[data-tok]") ?? p.querySelector("code") ?? p;
        return { right: p.getBoundingClientRect().right, over: p.scrollWidth - p.clientWidth, color: getComputedStyle(code).color, layers: window.__bg(code) };
      });
      return { pres, docW: document.documentElement.scrollWidth, vw: innerWidth };
    });
    await ctx.close();
    assert.ok(m.pres.length >= 4, "every step has a code block");
    assert.ok(m.docW <= m.vw, `document ${m.docW} wider than ${m.vw}`);
    for (const p of m.pres) {
      assert.ok(p.right <= m.vw + 0.5, "inside the viewport");
      assert.ok(p.over <= 0, `a code block scrolls sideways by ${p.over}px`);
      const bg = bgFromLayers(p.layers), r = ratio(blend(parseColor(p.color), bg), bg);
      assert.ok(r >= 4.5, `code text contrast ${r.toFixed(2)}`);
    }
  });
}
