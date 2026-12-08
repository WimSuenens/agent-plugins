// Slice 436 step 1, contracts/436-starlight-shell.md: the Starlight shell in a browser. Search off, no other origin, the top
// bar, the skip link, the page tree and the phone menu, "On this page" at both widths, light and dark. The per-page hooks
// (tree, order, breadcrumb, contents, previous and next, drafts) are checked by oracle.checkPage in pages.test.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BASE, ROUTES, SITE, realBuild, serve, launch, langOf, allFiles } from "./lib.mjs";
import { loadEntries, oracle, pageOfRoute } from "./oracle.mjs";

let dist, srv, browser, o;
before(async () => { dist = realBuild(); srv = await serve(dist); browser = await launch(); o = oracle(await loadEntries()); });
after(async () => { await browser?.close(); await srv?.close(); });

async function open(route, opts = {}, init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  await page.goto(srv.origin + route);
  return { ctx, page };
}

const T = {
  en: { skip: "Skip to content", site: "Main", lang: "Language", pages: "Pages", github: "Repository on GitHub", toc: "On this page" },
  nl: { skip: "Naar de inhoud", site: "Hoofdmenu", lang: "Taal", pages: "Pagina's", github: "Repository op GitHub", toc: "Op deze pagina" },
};
const GITHUB = "https://github.com/WimSuenens/agent-plugins";
// G page background, design/direction.md (Colour).
const BG = { light: "rgb(228, 238, 234)", dark: "rgb(7, 16, 13)" };

const THEME_SELECT = 'select:has(option[value="auto"])';
const shownTreeLinks = (page) => page.evaluate(() => [...document.querySelectorAll("nav[data-nav=pages] a")]
  .filter((a) => { const r = a.getBoundingClientRect(); return a.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 0 && r.right > 0 && r.left < innerWidth; })
  .map((a) => a.getAttribute("href")));
const shown = async (page, selector) => {
  let n = 0;
  for (const h of await page.locator(selector).all()) if (await h.isVisible()) n++;
  return n;
};
const bodyBg = (page) => page.evaluate(() => {
  for (const e of [document.body, document.documentElement]) {
    const c = getComputedStyle(e).backgroundColor;
    if (c !== "rgba(0, 0, 0, 0)") return c;
  }
  return null;
});

// ---------- search off, nothing from another origin ----------
test("search is off: no search button, field or dialog, no search shortcut, no search index in the output", async () => {
  assert.deepEqual(allFiles(dist).filter((f) => /pagefind/i.test(f)), []);
  for (const route of ROUTES) {
    const { ctx, page } = await open(route);
    const found = () => page.evaluate(() => ({
      dialogs: document.querySelectorAll("dialog, [role=dialog]").length,
      fields: document.querySelectorAll('input[type=search], [role=search], [role=searchbox], site-search').length,
      buttons: [...document.querySelectorAll("button, [role=button]")].filter((b) => /search|zoek/i.test(`${b.textContent} ${b.getAttribute("aria-label") ?? ""}`)).length,
    }));
    assert.deepEqual(await found(), { dialogs: 0, fields: 0, buttons: 0 }, route);
    for (const key of ["Control+k", "Meta+k", "/"]) await page.keyboard.press(key);
    assert.deepEqual(await found(), { dialogs: 0, fields: 0, buttons: 0 }, `${route} after the shortcuts`);
    await ctx.close();
  }
});

test("every request of every page, fonts included, goes to the site itself and answers 200", async () => {
  for (const route of ROUTES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const seen = [];
    page.on("response", (r) => seen.push([r.url(), r.status()]));
    const asked = [];
    page.on("request", (r) => asked.push(r.url()));
    await page.goto(srv.origin + route, { waitUntil: "networkidle" });
    await ctx.close();
    assert.deepEqual(asked.filter((u) => !u.startsWith(`${srv.origin}${BASE}/`) && !u.startsWith("data:")), [], `${route}: other origin or outside the base`);
    assert.deepEqual(seen.filter(([, s]) => s !== 200), [], route);
  }
});

// ---------- top bar and skip link ----------
for (const route of ROUTES) {
  const lang = langOf(route), t = T[lang];
  test(`top bar of ${route}: brand nav, language pair, theme control, GitHub link, in that order, with their names`, async () => {
    const { ctx, page } = await open(route);
    const seq = await page.evaluate((themeSelect) => [...document.querySelectorAll(`header[data-test=topbar] :is(nav[data-nav=site], nav[data-lang-switcher], ${themeSelect}, a[href^="https://github.com/"])`)]
      .map((e) => (e.matches("nav[data-nav=site]") ? "site" : e.matches("nav") ? "language" : e.matches("select") ? "theme" : "github")), THEME_SELECT);
    assert.deepEqual(seq, ["site", "language", "theme", "github"]);
    for (const name of [t.site, t.lang, t.pages]) assert.equal(await page.getByRole("navigation", { name, exact: true }).count(), 1, `navigation "${name}"`);
    for (const name of ["EN English", "NL Nederlands"]) assert.equal(await page.getByRole("link", { name, exact: true }).count(), 1, `language link "${name}"`);
    const gh = page.getByRole("link", { name: t.github, exact: true });
    assert.equal(await gh.getAttribute("href"), GITHUB);
    assert.equal((await gh.innerText()).trim().replace(t.github, ""), "", "icon only");
    const select = page.locator(`header[data-test=topbar] ${THEME_SELECT}`);
    assert.deepEqual((await select.locator("option").evaluateAll((os) => os.map((x) => x.value))).sort(), ["auto", "dark", "light"]);
    assert.ok(await select.evaluate((s) => [...s.labels].some((l) => l.textContent.trim()) || !!s.getAttribute("aria-label")?.trim()), "the theme control is labelled");
    assert.ok(await select.isVisible() && await gh.isVisible(), "theme and GitHub are shown on a wide screen");
    await ctx.close();
  });

  test(`skip link of ${route}: first focusable, shown on focus, to #_top; the next Tab lands in main`, async () => {
    const { ctx, page } = await open(route);
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => {
      const e = document.activeElement, r = e.getBoundingClientRect();
      return { href: e.getAttribute("href"), text: e.textContent.trim(), inView: r.width > 1 && r.height > 1 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth };
    });
    assert.deepEqual(first, { href: "#_top", text: t.skip, inView: true });
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(() => !!document.activeElement.closest("main")), "the next Tab is inside main");
    await ctx.close();
  });
}

// ---------- "On this page": one form per width ----------
for (const [width, wide] of [[1280, true], [1152, true], [1151, false], [390, false]]) {
  test(`at ${width}px "On this page" is ${wide ? "the column" : "one closed disclosure"} and no other control`, async () => {
    for (const route of [`${BASE}/getting-started/`, `${BASE}/nl/getting-started/`]) {
      const { ctx, page } = await open(route, { viewport: { width, height: 900 } });
      assert.equal(await page.locator("nav[data-nav=contents]").isVisible(), wide, `${route}: the contents nav`);
      assert.equal(await page.locator("details[data-toc] > summary").isVisible(), !wide, `${route}: the disclosure`);
      const label = T[langOf(route)].toc;
      const controls = await page.evaluate((label) => [...document.querySelectorAll("summary, button, select")]
        .filter((e) => e.checkVisibility({ visibilityProperty: true }) && `${e.textContent} ${e.getAttribute("aria-label") ?? ""}`.includes(label)).length, label);
      assert.equal(controls, wide ? 0 : 1, `${route}: controls named "${label}"`);
      await ctx.close();
    }
  });
}

test("following a contents link leaves the heading clear of the top bar, wide and narrow", async () => {
  for (const [width, open_] of [[1280, "nav[data-nav=contents]"], [390, "details[data-toc]"]]) {
    const { ctx, page } = await open(`${BASE}/getting-started/`, { viewport: { width, height: 700 }, reducedMotion: "reduce" });
    if (open_ === "details[data-toc]") await page.click("details[data-toc] > summary");
    const links = await page.locator(`${open_} a[href^="#"]`).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    assert.ok(links.length >= 2);
    const target = links[1];
    await page.click(`${open_} a[href="${target}"]`);
    await page.waitForTimeout(200);
    const m = await page.evaluate((hash) => ({
      top: document.querySelector(hash).getBoundingClientRect().top,
      bar: document.querySelector("header[data-test=topbar]").getBoundingClientRect().bottom,
      vh: innerHeight, hash: location.hash,
    }), target);
    assert.equal(m.hash, target);
    assert.ok(m.top >= m.bar - 1 && m.top < m.vh, `${width}px: heading at ${m.top}, top bar ends at ${m.bar}`);
    await ctx.close();
  }
});

// ---------- page tree and phone menu ----------
const wanted = (route) => o.tree(pageOfRoute(route).lang).map((r) => r.href);

for (const [width, phone] of [[1280, false], [800, false], [799, true]]) {
  test(`at ${width}px the tree is ${phone ? "behind the menu button" : "a column beside main, group open"}`, async () => {
    const route = `${BASE}/getting-started/`;
    const { ctx, page } = await open(route, { viewport: { width, height: 900 } });
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    if (phone) {
      assert.equal(await menu.isVisible(), true);
      assert.deepEqual(await shownTreeLinks(page), []);
    } else {
      assert.equal(await menu.isVisible(), false);
      assert.deepEqual(await shownTreeLinks(page), wanted(route), "every tree link is shown");
      const m = await page.evaluate(() => {
        const t = document.querySelector("nav[data-nav=pages]").getBoundingClientRect(), mn = document.querySelector("main").getBoundingClientRect();
        return { treeRight: t.right, mainLeft: mn.left, overlap: t.top < mn.bottom && mn.top < t.bottom };
      });
      assert.ok(m.treeRight <= m.mainLeft + 1 && m.overlap, `tree beside main: ${JSON.stringify(m)}`);
    }
    await ctx.close();
  });
}

for (const route of [`${BASE}/getting-started/`, `${BASE}/nl/skills/`]) {
  test(`390px ${route}: the Menu button, last in the top bar, shows and hides the tree and the theme control; EN and NL stay, GitHub is hidden`, async () => {
    const { ctx, page } = await open(route, { viewport: { width: 390, height: 844 } });
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    const expect = async (isOpen) => {
      assert.equal(await menu.getAttribute("aria-expanded"), String(isOpen));
      assert.deepEqual(await shownTreeLinks(page), isOpen ? wanted(route) : [], isOpen ? "open" : "closed");
      assert.equal(await shown(page, THEME_SELECT) > 0, isOpen, "theme control");
    };
    await expect(false);
    for (const sel of ["nav[data-lang-switcher] a[data-lang=en]", "nav[data-lang-switcher] a[data-lang=nl]"]) assert.ok(await page.locator(sel).isVisible(), sel);
    assert.equal(await shown(page, `header[data-test=topbar] a[href="${GITHUB}"]`), 0);
    const last = await page.evaluate(() => {
      const c = [...document.querySelectorAll("header[data-test=topbar] :is(a, button, select, summary)")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0);
      return c.at(-1).tagName === "BUTTON" && c.at(-1).hasAttribute("aria-expanded");
    });
    assert.ok(last, "the menu button is the last item of the top bar");
    await menu.click();
    await expect(true);
    await menu.click();
    await expect(false);
    await ctx.close();
  });
}

for (const width of [320, 799, 1280]) {
  test(`scripts off at ${width}px: every tree link is shown and works, there is no menu button`, async () => {
    for (const route of [`${BASE}/`, `${BASE}/nl/getting-started/`]) {
      const { ctx, page } = await open(route, { javaScriptEnabled: false, viewport: { width, height: 800 } });
      assert.deepEqual(await shownTreeLinks(page), wanted(route), route);
      assert.equal(await page.getByRole("button", { name: "Menu", exact: true }).isVisible(), false);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll");
      const target = wanted(route).find((h) => h !== route);
      await page.click(`nav[data-nav=pages] a[href="${target}"]`);
      assert.equal(new URL(page.url()).pathname, target);
      await ctx.close();
    }
  });
}

// ---------- light and dark, and the look, before the first paint ----------
// Records data-theme and data-look of <html> at the moment the body appears.
const AT_BODY = () => {
  new MutationObserver((_, obs) => {
    if (!document.body) return;
    window.__atBody = { theme: document.documentElement.dataset.theme ?? null, look: document.documentElement.dataset.look ?? null };
    obs.disconnect();
  }).observe(document, { childList: true, subtree: true });
};

for (const scheme of ["light", "dark"]) {
  test(`the theme follows the system (${scheme}) until the reader chooses; the look is G before the first paint`, async () => {
    const { ctx, page } = await open(`${BASE}/getting-started/`, { colorScheme: scheme }, AT_BODY);
    assert.deepEqual(await page.evaluate(() => window.__atBody), { theme: scheme, look: "g" });
    assert.equal(await bodyBg(page), BG[scheme]);
    await ctx.close();
  });

  test(`scripts off, ${scheme} system: the colours follow the system and the page looks like G`, async () => {
    for (const route of [`${BASE}/`, `${BASE}/nl/agents/`]) {
      const { ctx, page } = await open(route, { colorScheme: scheme, javaScriptEnabled: false });
      assert.equal(await bodyBg(page), BG[scheme], route);
      await ctx.close();
    }
  });
}

test("a chosen theme holds across reload, pages and languages, with no wrong theme first", async () => {
  const { ctx, page } = await open(`${BASE}/getting-started/`, { colorScheme: "dark" }, AT_BODY);
  const check = async (where) => {
    assert.deepEqual(await page.evaluate(() => window.__atBody), { theme: "light", look: "g" }, `${where}: before the first paint`);
    assert.equal(await bodyBg(page), BG.light, where);
  };
  await page.selectOption(`header[data-test=topbar] ${THEME_SELECT}`, "light");
  assert.equal(await bodyBg(page), BG.light, "at once");
  await page.reload();
  await check("reload");
  await page.click(`nav[data-nav=pages] a[href="${BASE}/skills/"]`);
  await page.waitForURL(`**${BASE}/skills/`);
  await check("another page");
  await page.click("nav[data-lang-switcher] a[data-lang=nl]");
  await page.waitForURL(`**${BASE}/nl/skills/`);
  await check("the other language");
  await page.selectOption(`header[data-test=topbar] ${THEME_SELECT}`, "auto");
  assert.equal(await bodyBg(page), BG.dark, "back to the system");
  await ctx.close();
});

// ---------- dependencies the contract names ----------
test("the site is a Starlight site with its font from a package", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(SITE, "package.json"), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["@astrojs/starlight", "@fontsource/jetbrains-mono"]) assert.ok(deps[name], `${name} is a dependency`);
  const used = fs.readFileSync(path.join(SITE, "astro.config.mjs"), "utf8");
  assert.match(used, /@astrojs\/starlight/);
});
