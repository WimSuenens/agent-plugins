// Slice 456: looks D "one-way door" and A "assembly sheet" on the same markup, and the look switcher. Figures and values from
// design/direction.md. Seams: a labelled native select[data-look-select] (values g, d, a); localStorage "site-look";
// <html data-look> set before first paint; absent, unknown or blocked gives g. Look G itself is in look.test.mjs and home.test.mjs.
// Not here (a person's call): whether D and A are recognised.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { BASE, ROUTES, realBuild, serve, launch, parseColor, blend, ratio, bgFromLayers, PAGE_HELPERS } from "./lib.mjs";

let srv, browser;
before(async () => { srv = await serve(realBuild()); browser = await launch(); });
after(async () => { await browser?.close(); await srv?.close(); });

const HOME = `${BASE}/`, GS = `${BASE}/getting-started/`, HOME_NL = `${BASE}/nl/`, GS_NL = `${BASE}/nl/getting-started/`, SKILLS = `${BASE}/skills/`;
const KEY = "site-look", SELECT = "header[data-test=topbar] select[data-look-select]";
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: ${got}, expected ${want} (±${tol})`);
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
const flat = (layers) => { const c = bgFromLayers(layers); return `rgb(${[c.r, c.g, c.b].map(Math.round).join(", ")})`; };

async function context(opts = {}, init, arg) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  ctx.setDefaultTimeout(5000);
  if (init) await ctx.addInitScript(init, arg);
  return ctx;
}
async function visit(ctx, route, waitUntil = "load") {
  const page = await ctx.newPage();
  await page.goto(srv.origin + route, { waitUntil });
  await page.evaluate(PAGE_HELPERS);
  await page.evaluate(() => document.fonts?.ready);
  return page;
}
const lookOf = (page) => page.evaluate(() => document.documentElement.dataset.look ?? null);
const SEED = ([k, v]) => localStorage.setItem(k, v);
// A page with the look already chosen. It fails at once when the site does not apply the stored look.
async function open(route, look, opts = {}) {
  const ctx = await context(opts, SEED, [KEY, look]);
  const page = await visit(ctx, route);
  const got = await lookOf(page);
  if (got !== look) await ctx.close();
  assert.equal(got, look, `${route}: the stored look "${look}" is applied`);
  return { ctx, page };
}

// ---------- colours ----------
const NAMES = ["--bg", "--surface", "--code", "--fg", "--muted", "--line", "--line-strong", "--accent", "--on-accent", "--link", "--inline", "--you"];
const VALUES = {
  g: { light: "#e4eeea", dark: "#07100d" }, // bg only; the rest of G is in look.test.mjs
  d: {
    light: "#fcfcff #fcfcff #eef0fa #1c2048 #4b5078 #d9dcef #767ba3 #2e45c4 #ffffff #2e45c4 #eef0fa #ffbe3d",
    dark: "#12142b #12142b #1a1d3a #eceefc #b0b5da #33375f #767ba3 #8d9dff #12142b #a9b5ff #23274a #ffbe3d",
  },
  a: {
    light: "#f3f4f2 #ffffff #ffffff #0c0d10 #51545c #bfc1c3 #0c0d10 #1f35d6 #ffffff #1f35d6 #e6e8ee #1f35d6",
    dark: "#0d0e12 #14161c #14161c #eef0f4 #a3a7b3 #34363f #eef0f4 #2c43e0 #ffffff #9fadff #20232d #9fadff",
  },
};
const tokens = (look, theme) => Object.fromEntries(VALUES[look][theme].split(" ").map((hex, i) => [NAMES[i], rgb(hex)]));
const bgOf = (look, theme) => (look === "g" ? rgb(VALUES.g[theme]) : tokens(look, theme)["--bg"]);
const readTokens = (page) => page.evaluate((names) => {
  const probe = document.body.appendChild(document.createElement("i"));
  const out = Object.fromEntries(names.map((n) => { probe.style.color = `var(${n})`; return [n, getComputedStyle(probe).color]; }));
  probe.remove();
  return out;
}, NAMES);
const pageBg = (page) => page.evaluate(() => window.__bg(document.body)).then(flat);

// ---------- the switcher ----------
// data-look of <html> at the moment the body appears: what the first paint uses.
const AT_BODY = () => {
  new MutationObserver((_, obs) => {
    if (!document.body) return;
    window.__atBody = document.documentElement.dataset.look ?? null;
    obs.disconnect();
  }).observe(document, { childList: true, subtree: true });
};

test("switcher: every page has one labelled native select with g, d and a, g chosen, between the brand and the language pair", async () => {
  const ctx = await context();
  for (const route of ROUTES) {
    const page = await visit(ctx, route);
    assert.equal(await page.locator("select[data-look-select]").count(), 1, `${route}: one look select`);
    const m = await page.locator(SELECT).evaluate((s) => {
      const header = s.closest("header"), after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return {
        values: [...s.options].map((o) => o.value), texts: [...s.options].every((o) => o.textContent.trim()), value: s.value,
        label: [...s.labels].map((l) => l.textContent.trim()).join("") || s.getAttribute("aria-label")?.trim() || "",
        placed: after(header.querySelector("nav[data-nav=site]"), s) && after(s, header.querySelector("nav[data-lang-switcher]")),
      };
    });
    assert.ok(m.label, `${route}: the select is labelled`);
    assert.deepEqual([m.values, m.texts, m.value, m.placed], [["g", "d", "a"], true, "g", true], route);
    assert.equal(await lookOf(page), "g", route);
    assert.ok(await page.locator(SELECT).isVisible(), `${route}: shown on a wide screen`);
    await page.close();
  }
  await ctx.close();
});

for (const look of ["d", "a"]) {
  test(`choosing ${look}: at once, then after a reload, on another page and in Dutch, with no other look first; back to g`, async () => {
    const ctx = await context({ colorScheme: "light" }, AT_BODY);
    const page = await visit(ctx, GS);
    const check = async (where, want) => {
      await page.evaluate(PAGE_HELPERS);
      assert.equal(await page.evaluate(() => window.__atBody), want, `${where}: before the first paint`);
      assert.equal(await lookOf(page), want, where);
      assert.equal(await page.locator(SELECT).inputValue(), want, `${where}: the select shows it`);
      assert.equal(await pageBg(page), bgOf(want, "light"), `${where}: the page colour`);
    };
    await page.selectOption(SELECT, look);
    assert.equal(await lookOf(page), look, "at once");
    assert.equal(await pageBg(page), bgOf(look, "light"), "at once");
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KEY), look);
    await page.reload();
    await check("reload", look);
    await page.click(`nav[data-nav=pages] a[href="${SKILLS}"]`);
    await page.waitForURL(`**${SKILLS}`);
    await check("another page", look);
    await page.click("nav[data-lang-switcher] a[data-lang=nl]");
    await page.waitForURL(`**${BASE}/nl/skills/`);
    await check("Dutch", look);
    await page.selectOption(SELECT, "g");
    await page.reload();
    await check("back to g", "g");
    await ctx.close();
  });
}

test("an unknown or empty stored value gives g", async () => {
  for (const value of ["x", "", "D", "a ", "constructor"]) {
    const ctx = await context({}, SEED, [KEY, value]);
    const page = await visit(ctx, GS);
    assert.equal(await lookOf(page), "g", JSON.stringify(value));
    assert.equal(await page.locator(SELECT).inputValue(), "g", JSON.stringify(value));
    await ctx.close();
  }
});

for (const [name, init] of [
  ["no storage at all", () => Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("denied", "SecurityError"); }, configurable: true })],
  ["a storage that throws", () => { for (const m of ["getItem", "setItem"]) Storage.prototype[m] = () => { throw new DOMException("denied", "SecurityError"); }; }],
]) {
  test(`${name}: the page is g, the select still switches it, and no script error`, async () => {
    const ctx = await context({}, init);
    const errors = [];
    ctx.on("weberror", (e) => errors.push(String(e.error())));
    const page = await visit(ctx, GS);
    assert.equal(await lookOf(page), "g");
    await page.selectOption(SELECT, "d");
    assert.equal(await lookOf(page), "d");
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const look of ["g", "d", "a"]) {
  test(`phone, ${look}: the look select is behind the menu button, with the tree; side panels hidden`, async () => {
    const { ctx, page } = await open(GS, look, { viewport: { width: 390, height: 844 } });
    const select = page.locator(SELECT), tree = page.locator("nav[data-nav=pages] a").first();
    assert.deepEqual([await select.isVisible(), await tree.isVisible()], [false, false], "closed");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    assert.deepEqual([await select.isVisible(), await tree.isVisible()], [true, true], "open");
    for (const p of ["plugins", "needs"]) assert.equal(await page.locator(`[data-panel="${p}"]`).isVisible(), false, p);
    await ctx.close();
  });
}

// ---------- D and A: colour ----------
for (const look of ["d", "a"]) {
  for (const theme of ["light", "dark"]) {
    test(`${look} ${theme}: the role tokens hold the values on every page`, async () => {
      for (const route of ROUTES) {
        const { ctx, page } = await open(route, look, { colorScheme: theme });
        assert.deepEqual(await readTokens(page), tokens(look, theme), route);
        await ctx.close();
      }
    });

    test(`${look} ${theme}: token uses, code colouring and the look's own colours`, async () => {
      const want = tokens(look, theme);
      const gs = await open(GS, look, { colorScheme: theme });
      const m = await gs.page.evaluate(() => {
        const q = (s) => document.querySelector(s), cs = (s) => getComputedStyle(q(s));
        const tok = (t) => { const e = q(`figure[data-code] [data-tok="${t}"]`); return [getComputedStyle(e).color, getComputedStyle(e).fontWeight]; };
        return {
          page: window.__bg(document.body), code: window.__bg(q("figure[data-code] pre code")), text: cs("ol[data-steps] p:not([data-step], [data-your-turn])").color,
          link: cs("[data-page-body] p a[href]").color, cmd: tok("cmd"), arg: tok("arg")[0],
          caption: window.__bg(q("figure[data-code] figcaption [data-code-label]")), label: cs("[data-code-label]").color, turn: window.__bg(q("[data-your-turn]")),
        };
      });
      await gs.ctx.close();
      assert.deepEqual([flat(m.page), flat(m.code), m.text, m.link], [want["--bg"], want["--code"], want["--fg"], want["--link"]]);
      assert.equal(m.arg, want["--fg"], "arguments");
      if (look === "d") {
        assert.equal(m.cmd[0], want["--fg"], "D colours no code");
        assert.equal(flat(m.turn), rgb(theme === "light" ? "#fff3d6" : "#3a2f14"), "the wash behind the your-turn note");
      } else {
        assert.deepEqual(m.cmd, [want["--link"], "500"], "command");
        assert.deepEqual([flat(m.caption), m.label], [want["--fg"], want["--bg"]], "code header: fg fill, bg text");
      }

      const home = await open(HOME, look, { colorScheme: theme });
      const run = await home.page.evaluate(() => {
        const f = document.querySelector("figure[data-run]"), cs = getComputedStyle(f);
        const colour = (s) => [...new Set([...f.querySelectorAll(s)].map((e) => getComputedStyle(e).color))];
        return { bg: window.__bg(f), border: [cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor], command: colour("figcaption code, figcaption code span"), words: colour("li p, [data-run-title]") };
      });
      await home.ctx.close();
      if (look === "d") {
        assert.equal(flat(run.bg), rgb("#1c2048"), "navy panel in both themes");
        assert.deepEqual(run.command, [rgb("#cdd2f4")]);
        assert.deepEqual(run.words.filter((c) => ![rgb("#ffffff"), rgb("#d5d9f5"), rgb("#ffbe3d")].includes(c)), [], "run diagram text: white, pale, amber for You");
        if (theme === "dark") assert.deepEqual(run.border, ["1px", "solid", want["--line"]]);
      } else {
        assert.equal(flat(run.bg), want["--code"]);
        assert.deepEqual(run.border, ["1px", "solid", want["--line"]]);
      }
    });

    // ---------- contrast ----------
    test(`${look} ${theme}: text is at least 4.5:1, focus rings and control borders at least 3:1, on every page`, async () => {
      const fails = [];
      let pairs = 0;
      for (const route of ROUTES) {
        const { ctx, page } = await open(route, look, { colorScheme: theme, reducedMotion: "reduce" });
        const check = async (state) => {
          for (const t of await page.evaluate(() => {
            const out = new Map(), walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const el = n.parentElement, r = el.getBoundingClientRect();
              if (!n.textContent.trim() || el.closest("option") || !el.checkVisibility({ visibilityProperty: true }) || r.width <= 1 || r.height <= 1) continue;
              out.set(el, { text: n.textContent.trim().slice(0, 30), color: getComputedStyle(el).color, layers: window.__bg(el) });
            }
            return [...out.values()];
          })) {
            pairs++;
            const bg = bgFromLayers(t.layers), r = ratio(blend(parseColor(t.color), bg), bg);
            if (r < 4.5) fails.push(`${route} [${state}] "${t.text}" ${r.toFixed(2)}`);
          }
        };
        await check("normal");
        for (const sel of ["header[data-test=topbar] a", "nav[data-nav=pages] a", "nav[data-nav=breadcrumb] a", "nav[data-nav=contents] a", "a[data-primary]", "[data-reference-pages] a", 'main a[rel="next"]', "[data-page-body] a", "button[data-copy]"]) {
          const first = page.locator(sel).first();
          if (!(await first.count()) || !(await first.isVisible())) continue;
          await first.hover();
          await check(`hover ${sel}`);
        }
        await page.mouse.move(0, 0);
        const borders = await page.evaluate(() => [...document.querySelectorAll("button, select, nav[data-lang-switcher], nav[data-lang-switcher] a")].filter((e) => e.checkVisibility()).map((e) => {
          const cs = getComputedStyle(e);
          return { what: e.tagName, style: cs.borderTopStyle, w: parseFloat(cs.borderTopWidth), c: cs.borderTopColor, layers: window.__bg(e.parentElement) };
        }));
        for (const b of borders) {
          if (b.style === "none" || !(b.w > 0) || parseColor(b.c).a === 0) continue;
          const bg = bgFromLayers(b.layers), r = ratio(blend(parseColor(b.c), bg), bg);
          if (r < 3) fails.push(`${route} ${b.what} border ${r.toFixed(2)}`);
        }
        const n = await page.locator("a[href], button, select, summary").count();
        for (let i = 0; i < n; i++) {
          await page.keyboard.press("Tab");
          const f = await page.evaluate(() => {
            const e = document.activeElement, cs = getComputedStyle(e);
            return { body: e === document.body, text: `${e.tagName} ${e.textContent.trim().slice(0, 25)}`, style: cs.outlineStyle, w: parseFloat(cs.outlineWidth), c: cs.outlineColor, layers: window.__bg(e.parentElement ?? e) };
          });
          if (f.body) break;
          if (i === 0) await check("skip link focused");
          if (f.style === "none" || !(f.w > 0)) { fails.push(`${route} "${f.text}" no outline`); continue; }
          const bg = bgFromLayers(f.layers), r = ratio(blend(parseColor(f.c), bg), bg);
          if (r < 3) fails.push(`${route} "${f.text}" focus ring ${r.toFixed(2)}`);
        }
        await ctx.close();
      }
      assert.ok(pairs > 100, `only ${pairs} pairs inspected`);
      assert.deepEqual(fails, []);
    });
  }
}

// ---------- fonts ----------
const FONTS = {
  d: {
    files: /(bricolage-grotesque|atkinson-hyperlegible-next|atkinson-hyperlegible-mono)[^/]*\.woff2$/,
    head: /^Bricolage Grotesque/, body: /^Atkinson Hyperlegible Next/, code: /^Atkinson Hyperlegible Mono/,
    load: [/^Bricolage Grotesque/, /^Atkinson Hyperlegible Next/, /^Atkinson Hyperlegible Mono/],
  },
  a: { files: /(archivo|dm-mono)[^/]*\.woff2$/, head: /^Archivo/, body: /^Archivo/, code: /^DM Mono/, load: [/^Archivo/, /^DM Mono/] },
};
for (const [look, f] of Object.entries(FONTS)) {
  test(`${look}: its own families, loaded from the site, and no other look's font file is requested`, async () => {
    for (const route of [GS, HOME_NL]) {
      const ctx = await context({}, SEED, [KEY, look]);
      const asked = [];
      ctx.on("request", (r) => { if (r.resourceType() === "font") asked.push(r.url()); });
      const page = await visit(ctx, route, "networkidle");
      assert.equal(await lookOf(page), look);
      const m = await page.evaluate(() => {
        const family = (s) => [...new Set([...document.querySelectorAll(s)].map((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/["']/g, "").trim()))];
        return {
          head: family("main h1, main h2"), body: family("body, [data-page-body] [data-lede], [data-page-body] [data-lede] + p, #what + p"), code: family("main pre code"),
          faces: [...document.fonts].map((x) => ({ family: x.family.replace(/["']/g, ""), status: x.status, display: x.display, stretch: x.stretch })),
        };
      });
      await ctx.close();
      for (const part of ["head", "body", "code"]) assert.ok(m[part].length === 1 && f[part].test(m[part][0]), `${route} ${part}: ${m[part]}`);
      const loaded = m.faces.filter((x) => x.status === "loaded");
      if (route === GS) for (const want of f.load) assert.ok(loaded.some((x) => want.test(x.family)), `${want} loaded`);
      assert.ok(m.faces.every((x) => x.display === "swap"), "font-display: swap");
      if (look === "a") for (const x of loaded.filter((y) => /^Archivo/.test(y.family))) assert.ok(parseFloat(x.stretch.split(" ").at(-1)) >= 125, `Archivo has the width axis: ${x.stretch}`);
      assert.ok(asked.length > 0, "a font is requested");
      assert.deepEqual(asked.filter((u) => !u.startsWith(`${srv.origin}${BASE}/`) || !f.files.test(u)), [], `${route}: font requests`);
    }
  });
}

// ---------- same markup, same order, what D and A hide ----------
const snapshot = (page) => page.evaluate(() => {
  const hidden = (e) => {
    if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || parseFloat(getComputedStyle(e).fontSize) === 0) return true;
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a), r = a.getBoundingClientRect();
      if ((cs.position === "absolute" && r.width <= 1 && r.height <= 1) || cs.clipPath.startsWith("inset(50%")) return true;
    }
    return false;
  };
  const markup = [...document.body.querySelectorAll("*")].filter((e) => !["SCRIPT", "STYLE", "LINK"].includes(e.tagName))
    .map((e) => [e.tagName, ...["id", "href", "role", "aria-label", "aria-hidden"].map((a) => e.getAttribute(a)), [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim()].join("|"));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), texts = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const e = n.parentElement;
    if (!n.textContent.trim() || e.closest("option, script, style")) continue;
    texts.push({
      text: n.textContent.trim().slice(0, 40), shown: !hidden(e),
      ornament: !!e.closest('[aria-hidden="true"]'), panel: !!e.closest("[data-panel], [data-step]"), contents: !!e.closest("nav[data-nav=contents], details[data-toc]"),
    });
  }
  const tabs = [...document.querySelectorAll("a[href], button, select, summary, [tabindex]")]
    .filter((e) => e.tabIndex >= 0 && e.checkVisibility({ visibilityProperty: true }) && !e.parentElement.closest("details:not([open]) > :not(summary)"))
    .map((e) => ({ name: `${e.tagName} ${e.getAttribute("href") ?? ""} ${e.textContent.trim().slice(0, 30)}`, contents: !!e.closest("nav[data-nav=contents], details[data-toc]") }));
  return { markup, texts, tabs, positive: document.querySelectorAll("[tabindex]:not([tabindex='0'], [tabindex='-1'])").length };
});

for (const width of [1280, 390]) {
  test(`${width}px: D and A have G's markup and tab order, and hide nothing but what they may`, async () => {
    for (const route of ROUTES) {
      const home = route === HOME || route === HOME_NL;
      const take = async (look) => { const { ctx, page } = await open(route, look, { viewport: { width, height: 900 } }); const s = await snapshot(page); await ctx.close(); return s; };
      const g = await take("g");
      for (const look of ["d", "a"]) {
        const s = await take(look);
        assert.deepEqual(s.markup, g.markup, `${route} ${look}: markup and content`);
        assert.equal(s.positive, 0);
        const keep = (t) => !(home && t.contents);
        assert.deepEqual(s.tabs.map((t) => t.name), g.tabs.filter(keep).map((t) => t.name), `${route} ${look}: tab order`);
        const lost = g.texts.filter((t, i) => t.shown && !s.texts[i].shown && !t.ornament && !t.panel && !(home && t.contents)).map((t) => t.text);
        assert.deepEqual(lost, [], `${route} ${look}: text G shows and ${look} hides`);
      }
    }
  });
}

test("D and A hide the Needs and Plugins panels, Home's On this page, and step n/4 from sight only", async () => {
  for (const look of ["d", "a"]) {
    for (const [route, width] of [[HOME, 1280], [GS, 1280], [HOME_NL, 1000], [GS_NL, 1000]]) {
      const { ctx, page } = await open(route, look, { viewport: { width, height: 900 } });
      for (const p of ["plugins", "needs"]) {
        for (const el of await page.locator(`[data-panel="${p}"]`).all()) assert.equal(await el.isVisible(), false, `${look} ${route}: ${p} panel`);
      }
      const home = route === HOME || route === HOME_NL;
      const contents = await page.locator(width >= 1152 ? "nav[data-nav=contents]" : "details[data-toc]").first().isVisible();
      assert.equal(contents, !home, `${look} ${route} ${width}px: On this page`);
      if (!home) {
        const word = route === GS ? "step" : "stap";
        const boxes = await page.locator("[data-step]").evaluateAll((es) => es.map((e) => { const r = e.getBoundingClientRect(); return (r.width <= 1 && r.height <= 1) || getComputedStyle(e).clipPath.startsWith("inset(50%"); }));
        assert.deepEqual(boxes, [true, true, true, true], `${look} ${route}: step n/4 not on screen`);
        const cdp = await ctx.newCDPSession(page);
        const { nodes } = await cdp.send("Accessibility.getFullAXTree");
        const read = nodes.filter((n) => !n.ignored && n.role?.value === "StaticText").map((n) => String(n.name?.value ?? "").trim());
        for (let i = 1; i <= 4; i++) assert.ok(read.includes(`${word} ${i}/4`), `${look} ${route}: "${word} ${i}/4" is read`);
      }
      await ctx.close();
    }
  }
});

for (const look of ["d", "a"]) {
  test(`${look}: what is seen first comes first in the page, at 1440, 1000 and 390px`, async () => {
    for (const width of [1440, 1000, 390]) {
      for (const [route, selectors] of [
        [HOME, ["main figure[data-command]", "main h1", "[data-lede]", "[data-start]", "figure[data-run]", "#what", "[data-tiles]", "#reference", "[data-reference-pages]", 'main a[rel="next"]', "main > footer"]],
        [GS_NL, ["main h1", "[data-page-body] [data-lede]", "[data-page-body] [data-lede] + p", "ol[data-steps] > li", 'main a[rel="next"]', "main > footer"]],
      ]) {
        const { ctx, page } = await open(route, look, { viewport: { width, height: 900 }, reducedMotion: "reduce" });
        const wrong = await page.evaluate((selectors) => {
          const bad = [];
          const check = (els) => els.map((e) => e.getBoundingClientRect()).forEach((b, i, all) => {
            const a = all[i - 1];
            if (a && !(b.top >= a.bottom - 2 || (b.left >= a.right - 2 && b.bottom > a.top))) bad.push(els[i].outerHTML.slice(0, 60));
          });
          check(selectors.flatMap((s) => [...document.querySelectorAll(s)]));
          check([...document.querySelectorAll("header[data-test=topbar] :is(nav[data-nav=site], select[data-look-select], nav[data-lang-switcher], [data-theme-control], a[data-github])")].filter((e) => e.checkVisibility({ visibilityProperty: true })));
          return bad;
        }, selectors);
        await ctx.close();
        assert.deepEqual(wrong, [], `${route} ${width}px: placed before what precedes it in the page`);
      }
    }
  });

  // ---------- no sideways scroll, no broken heading ----------
  test(`${look}: at 320, 800 and 1280px no page scrolls sideways and no word of a heading breaks or overflows`, async () => {
    for (const width of [320, 800, 1280]) {
      for (const route of ROUTES) {
        const { ctx, page } = await open(route, look, { viewport: { width, height: 800 } });
        const m = await page.evaluate(() => {
          const broken = [];
          for (const h of document.querySelectorAll("main h1, main h2, main h3")) {
            const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              for (const w of n.textContent.matchAll(/[^\s-]+-?/g)) {
                const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length);
                const rects = [...r.getClientRects()].filter((x) => x.width > 0);
                if (new Set(rects.map((x) => Math.round(x.top))).size > 1 || rects.some((x) => x.right > innerWidth + 0.5)) broken.push(w[0]);
              }
            }
            if (h.scrollWidth > h.clientWidth + 1) broken.push(`overflow: ${h.textContent.trim()}`);
          }
          return { broken, wide: document.documentElement.scrollWidth - innerWidth };
        });
        await ctx.close();
        assert.ok(m.wide <= 0, `${route} ${width}px: ${m.wide}px wider than the screen`);
        assert.deepEqual(m.broken, [], `${route} ${width}px`);
      }
    }
  });
}

// ---------- defining figures of each look ----------
const box = (page, selector) => page.locator(selector).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; });
const style = (page, selector, props) => page.locator(selector).first().evaluate((e, ps) => ps.map((p) => getComputedStyle(e)[p]), props);
// The CSS-drawn marker of each step: the first pseudo-element in the step that passes `test`.
const markers = (page) => page.evaluate(() => [...document.querySelectorAll("ol[data-steps] > li")].map((li) => [li, ...li.querySelectorAll("*")]
  .flatMap((e) => ["::before", "::after"].map((p) => getComputedStyle(e, p)))
  .filter((cs) => cs.content !== "none")
  .map((cs) => ({ w: cs.width, h: cs.height, round: cs.borderTopLeftRadius, size: cs.fontSize }))));

const TYPE = {
  // width: body size, body line, h1 Home, h1 other, code
  d: { 1280: [17, 27.2, 80, 60, 14.8], 390: [17, 27.2, 44, 40, 13] },
  a: { 1280: [16, 26.4, 97.28, 69.12, 13.5], 390: [16, 26.4, 44.46, 40.56, 12.5] },
};
for (const look of ["d", "a"]) {
  test(`${look}: type sizes of body, h1, h2 and code`, async () => {
    for (const [width, [body, line, h1Home, h1, code]] of Object.entries(TYPE[look])) {
      const home = await open(HOME, look, { viewport: { width: Number(width), height: 800 } });
      const [bs, bl] = (await style(home.page, "body", ["fontSize", "lineHeight"])).map(parseFloat);
      near(bs, body, 0.1, "body size"); near(bl, line, 0.5, "body line height");
      near(parseFloat((await style(home.page, "main h1", ["fontSize"]))[0]), h1Home, 0.5, `Home h1 at ${width}`);
      if (look === "a") assert.deepEqual(await style(home.page, "main h1", ["textTransform", "fontWeight", "fontStretch"]), ["uppercase", "800", "125%"]);
      else assert.deepEqual(await style(home.page, "main h1", ["fontWeight"]), ["750"]);
      await home.ctx.close();
      const gs = await open(GS, look, { viewport: { width: Number(width), height: 800 } });
      near(parseFloat((await style(gs.page, "main h1", ["fontSize"]))[0]), h1, 0.5, `h1 at ${width}`);
      const h2 = await style(gs.page, "[data-page-body] h2", ["fontSize", "fontWeight", "textTransform"]);
      assert.deepEqual(h2, look === "d" ? ["26px", "600", "none"] : ["22px", "800", "uppercase"], `h2 at ${width}`);
      near(parseFloat((await style(gs.page, "figure[data-code] pre code", ["fontSize"]))[0]), code, 0.1, `code at ${width}`);
      await gs.ctx.close();
    }
  });
}

test("d: a 60px bar with 32px sides and a rule, 15rem and 17rem columns, 56px article padding, at most 90rem", async () => {
  const gs = await open(GS, "d");
  const bar = await box(gs.page, "header[data-test=topbar]");
  near(bar.l, 0, 1, "bar left"); near(bar.t, 0, 1, "bar top"); near(bar.h, 60, 1.5, "bar height");
  assert.deepEqual(await style(gs.page, "header[data-test=topbar]", ["borderBottomWidth"]), ["1px"]);
  near((await box(gs.page, "nav[data-nav=site]")).l, 32, 1.5, "bar side");
  const main = await box(gs.page, "main");
  near(main.l, 240, 1.5, "article column starts"); near(main.r, 1280 - 272, 1.5, "article column ends");
  near((await box(gs.page, "main h1")).l - main.l, 56, 2, "article side padding");
  await gs.ctx.close();
  const wide = await open(GS, "d", { viewport: { width: 1700, height: 900 } });
  const tree = await box(wide.page, "nav[data-nav=pages]"), contents = await box(wide.page, "nav[data-nav=contents]");
  assert.ok(tree.l >= 129 && contents.r <= 1700 - 129, `centred in 90rem: ${tree.l} to ${contents.r}`);
  await wide.ctx.close();
});

test("d Home: two columns, run diagram of full width with 48px above and 64px under, 42rem text, the line beside the button, one row of tiles", async () => {
  const { ctx, page } = await open(HOME, "d", { reducedMotion: "reduce" });
  const main = await box(page, "main"), run = await box(page, "figure[data-run]"), start = await box(page, "[data-start]");
  near(main.r, 1280, 1.5, "no third column");
  near(run.l, main.l + 56, 2, "diagram left"); near(run.r, main.r - 56, 2, "diagram right");
  near(run.t - start.b, 48, 2, "above the diagram"); near((await box(page, "#what")).t - run.b, 64, 2, "under the diagram");
  assert.ok((await box(page, "#what ~ p")).w <= 673, "text sections at most 42rem");
  const a = await box(page, "a[data-primary]"), note = await box(page, "[data-start] p");
  assert.ok(note.l >= a.r && note.t < a.b && note.b > a.t, "the supporting line sits beside the button");
  const tops = await page.locator("[data-tiles] li").evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().top)));
  assert.equal(new Set(tops).size, 1, "tiles in one row");
  assert.equal(new Set(await page.locator("figure[data-run] li").evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().left)))).size, 4, "four stages in columns");
  await ctx.close();
});

for (const [width, size, indent] of [[1280, "40px", 64], [390, "32px", null]]) {
  test(`d steps at ${width}px: a ${size} numbered circle${indent ? ", content indented 64px" : " above the heading"}`, async () => {
    const { ctx, page } = await open(GS, "d", { viewport: { width, height: 900 } });
    const m = await markers(page);
    assert.equal(m.length, 4);
    for (const step of m) assert.ok(step.some((x) => x.w === size && x.h === size && x.round !== "0px"), `circle of ${size}: ${JSON.stringify(step)}`);
    if (indent) near((await box(page, "ol[data-steps] h2")).l - (await box(page, "ol[data-steps]")).l, indent, 2, "step indent");
    await ctx.close();
  });
}

test("a: a 56px ruled bar with a 232px brand cell, no page padding, 232px and 248px columns", async () => {
  const gs = await open(GS, "a");
  const bar = await box(gs.page, "header[data-test=topbar]");
  near(bar.l, 0, 1, "bar left"); near(bar.t, 0, 1, "bar top"); near(bar.r, 1280, 1, "bar right"); near(bar.h, 56, 1.5, "bar height");
  near((await box(gs.page, "nav[data-nav=site]")).w, 232, 1.5, "brand cell");
  const main = await box(gs.page, "main");
  near(main.l, 232, 1.5, "body starts"); near(main.r, 1280 - 248, 1.5, "body ends");
  await gs.ctx.close();
  const home = await open(HOME, "a");
  near((await box(home.page, "main")).r, 1280, 1.5, "Home has two columns");
  await home.ctx.close();
});

test("a Home: one word per title line, lede and an accent block 3 to 2 that is clickable as a whole, tiles edge to edge; stacked below 72rem", async () => {
  const { ctx, page } = await open(HOME, "a", { viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  // the words of the title, each on its own line
  const [words, lines] = await page.locator("main h1").evaluate((h) => {
    const r = document.createRange(); r.selectNodeContents(h);
    return [h.textContent.trim().split(/\s+/).length, new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size];
  });
  assert.equal(lines, words, "one word per line");
  const main = await box(page, "main"), lede = await box(page, "[data-lede]"), start = await box(page, "[data-start]");
  assert.ok(lede.r <= start.l + 1 && lede.t < start.b && start.t < lede.b, "side by side");
  near(start.w / main.w, 0.4, 0.02, "the block takes 2 of 5"); near(start.r, main.r, 1.5, "to the edge");
  assert.ok(start.h >= 189, `block height ${start.h}`);
  assert.equal(flat(await page.evaluate(() => window.__bg(document.querySelector("[data-start]")))), tokens("a", "light")["--accent"]);
  const tiles = await page.locator("[data-tiles] li").evaluateAll((es) => es.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: Math.round(r.top), h: r.height }; }));
  assert.equal(new Set(tiles.map((t) => t.t)).size, 1, "4 across");
  near(tiles[0].l, main.l, 1.5, "first tile at the edge"); near(tiles[3].r, main.r, 1.5, "last tile at the edge");
  assert.ok(tiles.every((t) => t.h >= 139), "tiles at least 140px");
  await page.locator("[data-start]").scrollIntoViewIfNeeded();
  const at = await box(page, "[data-start]");
  await page.mouse.click(at.r - 8, at.t + 8);
  await page.waitForURL(`**${GS}`);
  await ctx.close();
  const narrow = await open(HOME, "a", { viewport: { width: 1000, height: 900 } });
  assert.ok((await box(narrow.page, "[data-start]")).t >= (await box(narrow.page, "[data-lede]")).b - 1, "stacked");
  assert.equal(new Set(await narrow.page.locator("[data-tiles] li").evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().left)))).size, 2, "tiles 2 by 2");
  await narrow.ctx.close();
});

test("a Getting started: bands with a 150px number column and an 84px numeral; the column of the step in view is filled; 44px on a phone", async () => {
  const { ctx, page } = await open(GS, "a", { reducedMotion: "reduce" });
  const main = await box(page, "main"), li = await box(page, "ol[data-steps] > li");
  near(li.l, main.l, 1.5, "band from the edge");
  near((await box(page, "ol[data-steps] h2")).l - li.l, 150 + 32, 2, "number column and content padding");
  for (const step of await markers(page)) assert.ok(step.some((x) => x.size === "84px"), `84px numeral: ${JSON.stringify(step)}`);
  // step 2 is brought to the middle of the screen; the pixel left of its numeral is read from a screenshot
  const point = await page.locator("ol[data-steps] > li").nth(1).evaluate(async (e) => {
    e.scrollIntoView({ block: "center" });
    await new Promise((r) => setTimeout(r, 300));
    const r = e.getBoundingClientRect();
    return { x: r.left + 4, y: Math.min(innerHeight - 20, Math.max(r.top + 4, innerHeight / 2)) };
  });
  const shot = (await page.screenshot()).toString("base64");
  const pixel = await page.evaluate(async ({ shot, x, y }) => {
    const img = new Image(); img.src = `data:image/png;base64,${shot}`; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    return `rgb(${[...g.getImageData(x, y, 1, 1).data].slice(0, 3).join(", ")})`;
  }, { shot, ...point });
  assert.equal(pixel, tokens("a", "light")["--accent"], "the column of the step in view");
  await ctx.close();
  const phone = await open(GS, "a", { viewport: { width: 390, height: 844 } });
  near((await box(phone.page, "ol[data-steps] h2")).l, 20, 2, "20px sides");
  for (const step of await markers(phone.page)) assert.ok(step.some((x) => x.size === "44px"), `44px numeral: ${JSON.stringify(step)}`);
  await phone.ctx.close();
});

test("shape: A has no radius and no shadow; D rounds its code, notes and diagram, and its one shadow is the current-page bar", async () => {
  for (const look of ["d", "a"]) {
    for (const route of [HOME, GS_NL]) {
      const { ctx, page } = await open(route, look);
      const m = await page.evaluate(() => {
        const all = [...document.querySelectorAll("body *")].filter((e) => e.checkVisibility({ visibilityProperty: true }));
        const radius = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).borderTopLeftRadius : null; };
        const current = document.querySelector("nav[data-nav=pages] a[aria-current=page]");
        return {
          round: all.filter((e) => getComputedStyle(e).borderTopLeftRadius !== "0px").map((e) => e.tagName),
          shadowed: all.filter((e) => e !== current && getComputedStyle(e).boxShadow !== "none").map((e) => e.tagName),
          current: [getComputedStyle(current).boxShadow, window.__bg(current), getComputedStyle(current, "::after").content],
          radii: [radius("figure[data-code]"), radius("main aside"), radius("figure[data-run]")],
        };
      });
      await ctx.close();
      assert.deepEqual(m.shadowed, [], `${look} ${route}: shadows`);
      const [shadow, bg, mark] = m.current;
      if (look === "a") {
        assert.deepEqual(m.round, [], `a ${route}: rounded elements`);
        assert.deepEqual([shadow, flat(bg)], ["none", tokens("a", "light")["--accent"]], "current page: accent fill");
        assert.match(mark, /■/, "current page: trailing square");
      } else {
        assert.match(shadow, /3px 0px 0px 0px inset/, "current page: inset 3px bar");
        assert.equal(flat(bg), tokens("d", "light")["--inline"]);
        assert.deepEqual(m.radii, route === HOME ? ["10px", null, "20px"] : ["10px", "12px", null], `d ${route}: radii`);
      }
    }
  }
});
