// Slice 436 step 1, contracts/436-look-g.md (values from design/direction.md): look G on every page, light and dark.
// Tokens, layout and type, code blocks and Copy, Getting started, panels, ornaments, shape, icons, motion, and the kept
// 156/188 checks on contrast, keyboard and semantics. What only a person can judge (does it look like the prototype) is not here.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { BASE, ROUTES, SITE, realBuild, serve, launch, langOf, contentRel, parseColor, blend, ratio, bgFromLayers, PAGE_HELPERS } from "./lib.mjs";
import { fencedBlocks } from "./names.mjs";

let dist, srv, browser;
before(async () => { dist = realBuild(); srv = await serve(dist); browser = await launch(); });
after(async () => { await browser?.close(); await srv?.close(); });

async function open(route, opts = {}, init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  await page.goto(srv.origin + route);
  await page.evaluate(PAGE_HELPERS);
  await page.evaluate(() => document.fonts?.ready);
  return { ctx, page };
}
const GS = `${BASE}/getting-started/`, GS_NL = `${BASE}/nl/getting-started/`, HOME = `${BASE}/`;
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: ${got}, expected ${want} (±${tol})`);

// G light and G dark, design/direction.md (Colour).
const TOKENS = {
  "--bg": ["#e4eeea", "#07100d"], "--surface": ["#f8fbfa", "#0c1714"], "--code": ["#eef5f2", "#08120f"], "--fg": ["#0f201b", "#d9ece4"],
  "--muted": ["#435c54", "#92ada3"], "--line": ["#b9cec6", "#213a32"], "--line-strong": ["#00745a", "#3ccfa4"], "--accent": ["#00684f", "#3ccfa4"],
  "--on-accent": ["#f4fffb", "#04140e"], "--link": ["#00684f", "#55dcb2"], "--inline": ["#e0ede8", "#142520"], "--you": ["#8a4b00", "#e5ae62"],
};
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
const G = (theme) => Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, rgb(v[theme === "light" ? 0 : 1])]));

// ---------- AC-19 machine part ----------
const SRC = path.join(SITE, "src");
function srcFiles(dir = SRC) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? srcFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const NAMED = "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgrey darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray grey green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgrey lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" ");
function styleText(file) {
  const t = fs.readFileSync(file, "utf8");
  if (file.endsWith(".css")) return [t];
  const blocks = [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const inline = [...t.matchAll(/\sstyle=(?:"([^"]*)"|'([^']*)')/g)].map((m) => m[1] ?? m[2]);
  const setVars = [...t.matchAll(/define:vars=\{[^}]*\}/g)].map((m) => m[0]);
  return [...blocks, ...inline, ...setVars];
}
function colourLiterals(css) {
  const c = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/var\([^)]*\)/g, "var()");
  const hits = [];
  for (const m of c.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) hits.push(m[0]);
  for (const m of c.matchAll(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/g)) hits.push(m[0]);
  for (const m of c.matchAll(/[\w-]+\s*:\s*([^;{}]+)/g)) {
    for (const w of m[1].toLowerCase().split(/[^a-z]+/)) if (NAMED.includes(w)) hits.push(w);
  }
  return hits;
}

test("AC-19 no colour literal under apps/site/src outside tokens.css (transparent, currentColor, inherit allowed)", () => {
  const offenders = [];
  for (const f of srcFiles().filter((x) => /\.(css|astro|mjs|ts|jsx?)$/.test(x))) {
    if (f.endsWith(path.join("styles", "tokens.css"))) continue;
    for (const css of styleText(f)) for (const h of colourLiterals(css)) offenders.push(`${path.relative(SITE, f)}: ${h}`);
    if (/\.(mjs|ts|jsx?)$/.test(f)) {
      const t = fs.readFileSync(f, "utf8");
      for (const m of t.matchAll(/["'`](#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\([^)]*\))["'`]/g)) offenders.push(`${path.relative(SITE, f)}: ${m[1]}`);
    }
  }
  assert.deepEqual(offenders, []);
});


// ---------- tokens ----------
// Resolves each custom property of <html> to a computed colour, so any CSS spelling of the value compares equal.
const readTokens = (page, theme) => page.evaluate(([names, theme]) => {
  document.documentElement.dataset.theme = theme;
  const probe = document.body.appendChild(document.createElement("i"));
  const out = Object.fromEntries(names.map((n) => {
    if (!getComputedStyle(document.documentElement).getPropertyValue(n).trim()) return [n, "(not set)"];
    probe.style.color = `var(${n})`;
    return [n, getComputedStyle(probe).color];
  }));
  probe.remove();
  return out;
}, [Object.keys(TOKENS), theme]);

test("tokens: the role custom properties hold G light and G dark, on every page", async () => {
  for (const route of ROUTES) {
    const { ctx, page } = await open(route);
    for (const theme of ["light", "dark"]) assert.deepEqual(await readTokens(page, theme), G(theme), `${route} ${theme}`);
    await ctx.close();
  }
});

test("tokens: the G values also hold without data-look (so another look is a token change, not a markup change)", async () => {
  const { ctx, page } = await open(GS);
  await page.evaluate(() => document.documentElement.removeAttribute("data-look"));
  assert.deepEqual(await readTokens(page, "light"), G("light"));
  await ctx.close();
});

for (const theme of ["light", "dark"]) {
  test(`token uses in ${theme}: page, text, links, inline code, code block, panel, current tree entry, step number`, async () => {
    const { ctx, page } = await open(GS, { colorScheme: theme });
    const m = await page.evaluate(() => {
      const cs = (s) => getComputedStyle(document.querySelector(s));
      const behind = (s) => window.__bg(document.querySelector(s));
      return {
        page: behind("body"), panel: behind('[data-panel="plugins"]'), code: behind("figure[data-code] pre code"), inline: behind("[data-page-body] p code"),
        text: cs("[data-page-body] p:not([data-lede])").color, link: cs("[data-page-body] p a[href]").color, step: cs("[data-step]").color,
        currentBg: behind('nav[data-nav=pages] a[aria-current=page]'), currentFg: cs('nav[data-nav=pages] a[aria-current=page]').color,
      };
    });
    await ctx.close();
    const want = G(theme);
    const bg = (layers) => { const c = bgFromLayers(layers); return `rgb(${[c.r, c.g, c.b].map(Math.round).join(", ")})`; };
    assert.deepEqual({ page: bg(m.page), panel: bg(m.panel), code: bg(m.code), inline: bg(m.inline), text: m.text, link: m.link, step: m.step, currentBg: bg(m.currentBg), currentFg: m.currentFg },
      { page: want["--bg"], panel: want["--surface"], code: want["--code"], inline: want["--inline"], text: want["--fg"], link: want["--link"], step: want["--you"], currentBg: want["--accent"], currentFg: want["--on-accent"] });
  });
}

// ---------- font ----------
test("JetBrains Mono for all text, controls included, as the site's own woff2 (400, 500, 700, swap) and no other font file", async () => {
  for (const route of [HOME, GS_NL]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const fonts = [];
    page.on("request", (r) => { if (r.resourceType() === "font") fonts.push(r.url()); });
    await page.goto(srv.origin + route, { waitUntil: "networkidle" });
    const m = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        families: [...new Set([...document.querySelectorAll("body, h1, h2, p, a, button, select, summary, code, pre, li")].map((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/["']/g, "").trim()))],
        faces: [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ""), weight: String(f.weight), display: f.display, status: f.status })),
      };
    });
    await ctx.close();
    assert.deepEqual(m.families, ["JetBrains Mono"], `${route}: first font family`);
    // the faces of D and A may be declared (looks.test.mjs); in G none of them is loaded or requested
    assert.deepEqual([...new Set(m.faces.filter((f) => f.family === "JetBrains Mono").map((f) => f.weight))].sort(), ["400", "500", "700"]);
    assert.deepEqual(m.faces.filter((f) => f.status !== "unloaded" && f.family !== "JetBrains Mono"), [], "no other font face is loaded");
    assert.ok(m.faces.every((f) => f.display === "swap"), "font-display: swap");
    assert.ok(m.faces.some((f) => f.status === "loaded"), "the font loaded");
    assert.ok(fonts.length > 0, "a font file is requested");
    for (const u of fonts) assert.ok(u.startsWith(`${srv.origin}${BASE}/`) && /jetbrains-mono[^/]*\.woff2$/.test(u), `font request ${u}`);
  }
});

// ---------- layout ----------
const boxes = (page) => page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, w: b.width, h: b.height }; };
  return { bar: r("header[data-test=topbar]"), tree: r("nav[data-nav=pages]"), main: r("main"), contents: r("nav[data-nav=contents]"), h1: r("h1"), shadow: getComputedStyle(document.querySelector("header[data-test=topbar]")).boxShadow, vw: innerWidth };
});
const scrolledBarTop = (page) => page.evaluate(async () => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return { top: document.querySelector("header[data-test=topbar]").getBoundingClientRect().top, y: window.scrollY };
});

test("1280px: 14px page padding, 50px top bar that stays 14px down with a bg mask above it; columns 260px, window, 270px", async () => {
  for (const route of [GS, `${BASE}/skills/`]) {
    const { ctx, page } = await open(route, { reducedMotion: "reduce" });
    const m = await boxes(page);
    near(m.bar.t, 14, 1, "top bar top"); near(m.bar.l, 14, 1, "top bar left"); near(m.bar.r, 1266, 1, "top bar right"); near(m.bar.h, 50, 1, "top bar height");
    assert.equal(m.shadow, `${G("light")["--bg"]} 0px -14px 0px 0px`, "the mask above the top bar");
    near(m.main.l, 14 + 260 + 10, 1.5, `${route} window left`); near(m.main.r, 1280 - 14 - 270 - 10, 1.5, `${route} window right`);
    assert.ok(m.tree.l >= 13 && m.tree.r <= 14 + 260 + 1, `tree inside the 260px column: ${JSON.stringify(m.tree)}`);
    assert.ok(m.contents.l >= 1280 - 14 - 270 - 1 && m.contents.r <= 1267, `"On this page" inside the 270px column: ${JSON.stringify(m.contents)}`);
    near(m.h1.l - m.main.l, 51.2, 2, "article side padding clamp(16px,4vw,52px)");
    const s = await scrolledBarTop(page);
    assert.ok(s.y > 0, "the page scrolled");
    near(s.top, 14, 1, "top bar after scrolling");
    await ctx.close();
  }
});

test("1000px: tree 220px and the window, no right column", async () => {
  const { ctx, page } = await open(GS, { viewport: { width: 1000, height: 800 } });
  const m = await boxes(page);
  near(m.main.l, 14 + 220 + 10, 1.5, "window left"); near(m.main.r, 1000 - 14, 1.5, "window right");
  assert.ok(m.tree.r <= 14 + 220 + 1, `tree inside 220px: ${m.tree.r}`);
  await ctx.close();
});

test("390px: 10px page padding, one column, top bar sticks at 0 without the mask, side panels hidden", async () => {
  const { ctx, page } = await open(GS, { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const m = await boxes(page);
  near(m.bar.l, 10, 1, "top bar left"); near(m.bar.r, 380, 1, "top bar right");
  near(m.main.l, 10, 1.5, "window left"); near(m.main.r, 380, 1.5, "window right");
  near(m.h1.l - m.main.l, 16, 2, "article side padding");
  assert.equal(m.shadow, "none");
  for (const p of ["plugins", "needs"]) assert.equal(await page.locator(`[data-panel="${p}"]`).isVisible(), false, `${p} panel hidden`);
  const s = await scrolledBarTop(page);
  near(s.top, 0, 1, "top bar after scrolling");
  await ctx.close();
});

test("1600px and 2552px: the article fills the window, 52px sides", async () => {
  for (const width of [1600, 2552]) {
    for (const route of [HOME, GS, `${BASE}/skills/`]) {
      const { ctx, page } = await open(route, { viewport: { width, height: 900 } });
      const m = await page.evaluate(() => ({ body: document.querySelector("[data-page-body]").getBoundingClientRect().width, window: document.querySelector("main").clientWidth }));
      assert.ok(Math.abs(m.body - (m.window - 2 * 52)) <= 1, `${route} at ${width}px: page body ${m.body}px in a window of ${m.window}px`);
      await ctx.close();
    }
  }
});

test("on a 390 by 844 screen the h1 of every page is inside the first screen", async () => {
  for (const route of ROUTES) {
    const { ctx, page } = await open(route, { viewport: { width: 390, height: 844 } });
    const b = await page.evaluate(() => document.querySelector("h1").getBoundingClientRect().bottom);
    assert.ok(b <= 844, `${route}: h1 ends at ${b}`);
    await ctx.close();
  }
});

for (const width of [320, 390, 1000, 1280]) {
  test(`${width}px: no page scrolls sideways and no word of a heading breaks or overflows`, async () => {
    for (const route of ROUTES) {
      const { ctx, page } = await open(route, { viewport: { width, height: 800 } });
      const m = await page.evaluate(() => {
        const broken = [];
        for (const h of document.querySelectorAll("main h1, main h2, main h3")) {
          const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            // a break after a hyphen is ordinary wrapping, not a broken word
            for (const w of n.textContent.matchAll(/[^\s-]+-?/g)) {
              const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length);
              const rects = [...r.getClientRects()].filter((x) => x.width > 0);
              if (new Set(rects.map((x) => Math.round(x.top))).size > 1 || rects.some((x) => x.right > innerWidth + 0.5)) broken.push(w[0]);
            }
          }
          if (h.scrollWidth > h.clientWidth + 1) broken.push(`overflow: ${h.textContent.trim()}`);
        }
        return { broken, docW: document.documentElement.scrollWidth, vw: innerWidth };
      });
      await ctx.close();
      assert.ok(m.docW <= m.vw, `${route}: document ${m.docW} wider than ${m.vw}`);
      assert.deepEqual(m.broken, [], route);
    }
  });
}

// ---------- type ----------
const type = (page, selector) => page.evaluate((s) => {
  const cs = getComputedStyle(document.querySelector(s));
  return { size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), weight: cs.fontWeight, spacing: cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing), caps: cs.textTransform, color: cs.color, rule: parseFloat(cs.borderBottomWidth) };
}, selector);

for (const [width, h1, lede, code] of [[1280, 52, 24, 13.5], [390, 30, 18, 12.5]]) {
  test(`type at ${width}px: body, h1, h2, lede and code sizes of G`, async () => {
    const want = G("light");
    const home = await open(HOME, { viewport: { width, height: 800 } });
    const body = await type(home.page, "body");
    near(body.size, 15, 0.1, "body size"); near(body.line, 25.5, 0.5, "body line height 1.7");
    const a = await type(home.page, "h1");
    near(a.size, h1, 0.5, "h1 size"); near(a.line, h1 * 1.12, 1, "h1 line height"); near(a.spacing, h1 * -0.02, 0.1, "h1 letter spacing");
    assert.equal(a.weight, "700");
    const h2 = await type(home.page, "[data-page-body] h2");
    near(h2.size, 13, 0.1, "Home h2 size"); near(h2.spacing, 13 * 0.14, 0.1, "Home h2 spacing"); near(h2.rule, 1, 0.1, "Home h2 rule under");
    assert.deepEqual([h2.weight, h2.caps, h2.color], ["700", "uppercase", want["--accent"]]);
    const l = await type(home.page, "[data-page-body] p.lede[data-lede]");
    near(l.size, lede, 0.5, "Home lede size"); near(l.line, lede * 1.55, 1, "Home lede line height");
    assert.deepEqual([l.weight, l.color], ["500", want["--accent"]]);
    await home.ctx.close();
    const gs = await open(GS, { viewport: { width, height: 800 } });
    const g2 = await type(gs.page, "[data-page-body] h2");
    near(g2.size, 19, 0.1, "h2 size"); near(g2.line, 19 * 1.4, 1, "h2 line height");
    assert.equal(g2.weight, "700");
    const gl = await type(gs.page, "[data-page-body] p[data-lede]");
    near(gl.size, 17, 0.1, "lede size");
    assert.deepEqual([gl.weight, gl.color], ["500", want["--accent"]]);
    near((await type(gs.page, "figure[data-code] pre code")).size, code, 0.1, "code size");
    await gs.ctx.close();
  });
}

test("every page marks its first body paragraph as the lede; no paragraph, ledes included, has a maximum width", async () => {
  for (const route of ROUTES) {
    const { ctx, page } = await open(route, { viewport: { width: 2552, height: 900 } });
    const m = await page.evaluate(() => {
      const ps = [...document.querySelectorAll("[data-page-body] p")].filter((p) => !p.closest("details[data-toc]"));
      const room = (e) => { const cs = getComputedStyle(e); return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); };
      // a paragraph in a row beside other things (a flex or grid parent) is as wide as its content
      const narrow = ps.filter((p) => !/flex|grid/.test(getComputedStyle(p.parentElement).display) && room(p.parentElement) - p.getBoundingClientRect().width > 1).map((p) => p.textContent.slice(0, 40));
      return { ledes: document.querySelectorAll("[data-lede]").length, first: ps[0]?.hasAttribute("data-lede"), max: ps.filter((p) => getComputedStyle(p).maxWidth !== "none").length, narrow };
    });
    await ctx.close();
    assert.deepEqual([m.ledes, m.first], [1, true], `${route}: the first paragraph is the one lede`);
    assert.deepEqual([m.max, m.narrow], [0, []], `${route}: paragraphs as wide as their place`);
  }
});

// ---------- code blocks ----------
const LABEL = { en: { session: "Claude Code session", copy: "Copy", copied: "Copied" }, nl: { session: "Claude Code-sessie", copy: "Kopieer", copied: "Gekopieerd" } };
// Contract section 4: the tokens a command line splits into.
function tokensOf(line) {
  const words = line.split(/\s+/);
  let cmd = "";
  if (line.startsWith("/")) cmd = words[0];
  else if (line.startsWith("claude ")) {
    let n = 1;
    while (["plugin", "marketplace", "install", "add"].includes(words[n])) n++;
    cmd = words.slice(0, n).join(" ");
  }
  const str = line.match(/"[^"]*"/g) ?? [];
  const arg = str.reduce((rest, s) => rest.replace(s, " "), line.slice(cmd.length)).replace(/\s+/g, " ").trim();
  return { cmd, str, arg };
}

test("the token model of this test gives the contract's examples", () => {
  assert.deepEqual(tokensOf('/factory:run "your idea in a sentence"'), { cmd: "/factory:run", str: ['"your idea in a sentence"'], arg: "" });
  assert.deepEqual(tokensOf("claude plugin install factory@wimsuenens"), { cmd: "claude plugin install", str: [], arg: "factory@wimsuenens" });
  assert.deepEqual(tokensOf("claude plugin marketplace add WimSuenens/agent-plugins"), { cmd: "claude plugin marketplace add", str: [], arg: "WimSuenens/agent-plugins" });
});

for (const [lang, route] of [["en", GS], ["nl", GS_NL]]) {
  test(`code blocks on ${route}: a labelled figure with a visible Copy button, the exact fenced text, tokens per line`, async () => {
    const fences = fencedBlocks(fs.readFileSync(path.join(SITE, contentRel("getting-started", lang)), "utf8"));
    assert.ok(fences.length >= 4);
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => ({
      pres: document.querySelectorAll("main pre").length,
      blocks: [...document.querySelectorAll("main figure[data-code]")].map((f) => {
        const b = f.querySelector("figcaption button[data-copy]"), label = f.querySelector("figcaption [data-code-label]"), pre = f.querySelector(":scope > pre");
        return {
          label: label?.textContent.trim(), labelWeight: label && getComputedStyle(label).fontWeight, labelColor: label && getComputedStyle(label).color,
          type: b?.getAttribute("type"), word: b?.querySelector("span")?.textContent.trim(), icon: b?.querySelector("svg")?.getAttribute("aria-hidden"),
          shown: !!b && b.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && b.getBoundingClientRect().height > 0,
          text: pre.textContent.replace(/\n$/, ""),
          lines: [...pre.querySelectorAll(":scope > code > [data-line]")].map((l) => ({
            text: l.textContent,
            cmd: [...l.querySelectorAll('[data-tok="cmd"]')].map((x) => x.textContent).join(" "),
            str: [...l.querySelectorAll('[data-tok="str"]')].map((x) => x.textContent),
            arg: [...l.querySelectorAll('[data-tok="arg"]')].map((x) => x.textContent).join(" ").replace(/\s+/g, " ").trim(),
            pad: parseFloat(getComputedStyle(l).paddingLeft), indent: parseFloat(getComputedStyle(l).textIndent), size: parseFloat(getComputedStyle(l).fontSize),
          })),
          colours: Object.fromEntries([...pre.querySelectorAll("[data-tok]")].map((x) => [x.dataset.tok, [getComputedStyle(x).color, getComputedStyle(x).fontWeight]])),
        };
      }),
    }));
    await ctx.close();
    const want = G("light");
    assert.equal(m.pres, fences.length, "every fenced block is a figure[data-code]");
    assert.equal(m.blocks.length, fences.length);
    m.blocks.forEach((b, i) => {
      assert.equal(b.text, fences[i].replace(/\n$/, ""), `block ${i + 1}: pre text equals the fenced text`);
      assert.equal(b.label, fences[i].startsWith("/") ? LABEL[lang].session : "Terminal", `block ${i + 1}: label`);
      assert.deepEqual([b.labelWeight, b.labelColor], ["700", want["--fg"]]);
      assert.deepEqual([b.type, b.word, b.icon, b.shown], ["button", LABEL[lang].copy, "true", true], `block ${i + 1}: Copy button`);
      assert.deepEqual(b.lines.map((l) => l.text), fences[i].split("\n"), `block ${i + 1}: one data-line per line`);
      b.lines.forEach((l) => {
        assert.deepEqual({ cmd: l.cmd, str: l.str, arg: l.arg }, tokensOf(l.text), `tokens of: ${l.text}`);
        near(l.pad, -l.indent, 0.1, "hanging indent");
        near(l.pad, 2 * 0.6 * l.size, 1.5, "indent of 2ch");
      });
      if (b.colours.cmd) assert.deepEqual(b.colours.cmd, [want["--link"], "500"]);
      if (b.colours.arg) assert.equal(b.colours.arg[0], want["--fg"]);
      if (b.colours.str) assert.equal(b.colours.str[0], want["--you"]);
    });
    assert.ok(m.blocks.some((b) => b.colours.str), "one block holds a quoted string");
  });

  test(`Copy on ${route} at 390px: the clipboard gets the block's text, the button says so for at most 3 seconds, announced`, async () => {
    const { ctx, page } = await open(route, { viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
    const block = page.locator("main figure[data-code]").filter({ hasText: "claude plugin install mattpocock-skills@wimsuenens" });
    const button = block.locator("button[data-copy]");
    await button.click();
    await page.waitForFunction((w) => [...document.querySelectorAll("button[data-copy] span")].some((s) => s.textContent.trim() === w), LABEL[lang].copied);
    const started = Date.now();
    assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replace(/\n$/, ""),
      "claude plugin install mattpocock-skills@wimsuenens\nclaude plugin install wayfinding@wimsuenens\nclaude plugin install factory@wimsuenens");
    assert.ok(await page.evaluate((w) => [...document.querySelectorAll('[role="status"]')].some((s) => s.textContent.includes(w)), LABEL[lang].copied), "announced by a role=status region");
    await page.waitForFunction((w) => ![...document.querySelectorAll("button[data-copy] span")].some((s) => s.textContent.trim() === w), LABEL[lang].copied, { timeout: 3600 });
    assert.ok(Date.now() - started <= 3600);
    assert.equal((await button.locator("span").textContent()).trim(), LABEL[lang].copy);
    await ctx.close();
  });
}

test("Copy that cannot write the clipboard does not say it copied", async () => {
  const { ctx, page } = await open(GS, {}, () => {
    Object.defineProperty(Navigator.prototype, "clipboard", { configurable: true, get: () => ({ writeText: () => Promise.reject(new Error("denied")), write: () => Promise.reject(new Error("denied")) }) });
    Document.prototype.execCommand = () => false;
  });
  const button = page.locator("button[data-copy]").first();
  await button.click();
  await page.waitForTimeout(500);
  assert.equal((await button.locator("span").textContent()).trim(), "Copy");
  assert.ok(await page.evaluate(() => ![...document.querySelectorAll('[role="status"]')].some((s) => s.textContent.includes("Copied"))));
  await ctx.close();
});

test("scripts off: no Copy button is shown, the code is", async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(srv.origin + GS);
  assert.ok(await page.locator("main pre").count() >= 4);
  assert.ok(await page.locator("main pre").first().isVisible());
  for (const b of await page.locator("button[data-copy]").all()) assert.equal(await b.isVisible(), false);
  await ctx.close();
});

// ---------- Getting started ----------
const STEPS = {
  en: { word: "step", ids: ["add-the-marketplace", "install-the-plugins-you-want", "set-up-your-repository-once", "run-your-first-command"], notes: ["After the install", "SSH error"] },
  nl: { word: "stap", ids: ["voeg-de-marketplace-toe", "installeer-de-plugins-die-je-wilt", "richt-je-repository-in-eenmalig", "voer-je-eerste-commando-uit"], notes: ["Na de installatie", "SSH-fout"] },
};
for (const [lang, route] of [["en", GS], ["nl", GS_NL]]) {
  test(`${route}: lede sentence, requirements, four numbered steps with the same heading ids, two notes, "your turn"`, async () => {
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => {
      const t = (e) => e.textContent.trim().replace(/\s+/g, " ");
      const body = document.querySelector("[data-page-body]");
      const ps = [...body.querySelectorAll("p")].filter((p) => !p.closest("details[data-toc]"));
      const ol = body.querySelector("ol[data-steps]");
      const items = [...(ol?.children ?? [])];
      return {
        lede: t(ps[0]), requirements: t(ps[1]), beforeSteps: [ps[0], ps[1]].every((p) => !p.closest("ol, aside")),
        steps: items.map((li) => {
          const step = li.querySelector("[data-step]"), h2 = li.querySelector("h2");
          return { tag: li.tagName, step: step && t(step), id: h2?.id, stepFirst: !!(step && h2 && step.compareDocumentPosition(h2) & Node.DOCUMENT_POSITION_FOLLOWING), colour: step && getComputedStyle(step).color };
        }),
        notes: [...document.querySelectorAll("main aside")].map((a) => ({ label: a.getAttribute("aria-label"), first: a.innerText.trim().split("\n")[0].trim().toLowerCase(), step: items.findIndex((li) => li.contains(a)) })),
        turn: [...body.querySelectorAll("[data-your-turn]")].map((e) => ({ tag: e.tagName, last: e === [...(items.at(-1)?.querySelectorAll("p") ?? [])].at(-1) })),
      };
    });
    await ctx.close();
    assert.ok(m.beforeSteps, "lede and requirements stand before the steps");
    assert.match(m.lede, /^[^.]+\.$/, "the lede is one sentence");
    assert.match(m.requirements, /Claude Code.*\bgh\b/, "the requirements are their own paragraph");
    const s = STEPS[lang];
    assert.deepEqual(m.steps.map((x) => [x.tag, x.step, x.id, x.stepFirst, x.colour]), s.ids.map((id, i) => ["LI", `${s.word} ${i + 1}/4`, id, true, G("light")["--you"]]));
    assert.deepEqual(m.notes, s.notes.map((n) => ({ label: n, first: n.toLowerCase(), step: 1 })), "two notes in step 2, each with its title as name and first line");
    assert.deepEqual(m.turn, [{ tag: "P", last: true }]);
  });
}

for (const [width, indent] of [[1280, 30], [390, 22]]) {
  test(`steps at ${width}px: an 11px accent square marks each step, content indented ${indent}px`, async () => {
    const { ctx, page } = await open(GS, { viewport: { width, height: 900 } });
    const m = await page.evaluate(() => {
      const ol = document.querySelector("ol[data-steps]");
      return [...ol.children].map((li) => {
        const marker = [li, ...li.querySelectorAll("*")].flatMap((e) => ["::before", "::after"].map((p) => getComputedStyle(e, p)))
          .find((cs) => cs.content !== "none" && cs.width === "11px" && cs.height === "11px");
        return { marker: marker?.backgroundColor ?? null, indent: li.querySelector("h2").getBoundingClientRect().left - ol.getBoundingClientRect().left };
      });
    });
    await ctx.close();
    assert.equal(m.length, 4);
    for (const x of m) { assert.equal(x.marker, G("light")["--accent"], "11px accent square"); near(x.indent, indent, 1.5, "step indent"); }
  });
}

test("note style: the two notes and the Dutch draft notice have a 1px border, a 3px accent left edge and a [ ! ] mark", async () => {
  const { ctx, page } = await open(GS_NL);
  const m = await page.evaluate(() => [...document.querySelectorAll("main aside, [data-draft-notice]")].map((n) => {
    const cs = getComputedStyle(n);
    return { top: cs.borderTopWidth, left: cs.borderLeftWidth, colour: cs.borderLeftColor, mark: [n, ...n.querySelectorAll("*")].some((e) => getComputedStyle(e, "::before").content.includes("!")) };
  }));
  await ctx.close();
  assert.equal(m.length, 3);
  for (const n of m) assert.deepEqual(n, { top: "1px", left: "3px", colour: G("light")["--accent"], mark: true });
});

// ---------- panels ----------
const NEEDS = { en: /^Needs ?Claude Code ?required ?GitHub repository ?for the factory ?gh ?for the factory$/, nl: /^Nodig ?Claude Code ?vereist ?GitHub-repository ?voor de fabriek ?gh ?voor de fabriek$/ };

test("panels: Plugins under the tree on Getting started; Needs under \"On this page\" there and on Home", async () => {
  for (const route of ROUTES) {
    const lang = langOf(route);
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => {
      const t = (e) => e.textContent.trim().replace(/\s+/g, " ");
      const [plugins, needs] = ["plugins", "needs"].map((n) => [...document.querySelectorAll(`[data-panel="${n}"]`)]);
      if (!plugins.length) return { count: [0, needs.length], needsText: needs[0] ? t(needs[0]) : "" };
      const p = plugins[0], n = needs[0], main = document.querySelector("main");
      return {
        count: [plugins.length, needs.length], pluginsText: t(p), items: [...p.querySelectorAll("li")].map(t), needsText: t(n),
        underTree: p.getBoundingClientRect().top >= document.querySelector("nav[data-nav=pages]").getBoundingClientRect().bottom - 1 && !main.contains(p),
        needsAfterMain: !main.contains(n) && !!(main.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING),
        underContents: n.getBoundingClientRect().top >= document.querySelector("nav[data-nav=contents]").getBoundingClientRect().bottom - 1,
        style: [p, n].map((x) => { const cs = getComputedStyle(x); return [cs.paddingTop, cs.paddingLeft, cs.borderTopWidth]; }),
      };
    });
    await ctx.close();
    if (route === HOME || route === `${BASE}/nl/`) { assert.deepEqual(m.count, [0, 1], route); assert.match(m.needsText, NEEDS[lang], route); continue; }
    if (!route.endsWith("/getting-started/")) { assert.deepEqual(m.count, [0, 0], `${route}: no panel`); continue; }
    assert.deepEqual(m.count, [1, 1], route);
    assert.deepEqual(m.items, ["factory", "wayfinding", "design", "toolkit"], route);
    assert.match(m.pluginsText, /^Plugins/);
    assert.match(m.needsText, NEEDS[lang], route);
    assert.deepEqual([m.underTree, m.needsAfterMain, m.underContents], [true, true, true], route);
    assert.deepEqual(m.style, [["14px", "14px", "1px"], ["14px", "14px", "1px"]], "panels: 14px padding, 1px border");
  }
});

test("the Needs panel goes with the right column below 1152px; the Plugins panel stays until 800px", async () => {
  for (const [width, plugins, needs] of [[1152, true, true], [1151, true, false], [800, true, false], [799, false, false]]) {
    const { ctx, page } = await open(GS, { viewport: { width, height: 900 } });
    assert.deepEqual([await page.locator('[data-panel="plugins"]').isVisible(), await page.locator('[data-panel="needs"]').isVisible()], [plugins, needs], `${width}px`);
    await ctx.close();
  }
});

test("UI strings: the same keys in both languages and no digit in a string", async () => {
  const { ui } = await import(`${pathToFileURL(path.join(SITE, "src/i18n/ui.mjs")).href}?q=${Math.random()}`);
  assert.deepEqual(Object.keys(ui.en).sort(), Object.keys(ui.nl).sort());
  for (const lang of ["en", "nl"]) assert.ok(!/\d/.test(JSON.stringify(Object.values(ui[lang]))), `${lang}: a digit in a string`);
});

// ---------- ornaments, shape, icons ----------
const pseudo = (page, selector, which = "::before") => page.evaluate(([s, w]) => [...document.querySelectorAll(s)].map((e) => getComputedStyle(e, w).content).filter((c) => c !== "none" && c !== "normal"), [selector, which]);

test("ornaments are drawn in CSS: > on the current entry, the path bar, [ ] labels, block cursors, dots", async () => {
  const { ctx, page } = await open(GS);
  assert.match((await pseudo(page, "nav[data-nav=pages] a[aria-current=page]")).join(), />/);
  assert.equal(await page.locator("nav[data-nav=pages] summary").isVisible(), false, "no group label: Reference is listed once (#447)");
  assert.match((await pseudo(page, "main, main *")).join(), /~\/agent-plugins\//, "the path bar prefix");
  assert.match((await pseudo(page, '[data-panel="plugins"], [data-panel="plugins"] *')).join(), /\[/);
  assert.match((await pseudo(page, '[data-panel="needs"], [data-panel="needs"] *')).join(), /\[/);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("nav[data-nav=breadcrumb] a")).textTransform), "lowercase");
  assert.ok((await pseudo(page, "nav[data-nav=site] a", "::after")).length === 1, "a cursor after the brand");
  assert.equal(await page.locator('[data-dots][aria-hidden="true"]').isVisible(), true);
  await ctx.close();
  const home = await open(HOME);
  assert.ok((await pseudo(home.page, "h1", "::after")).length === 1, "a cursor after the Home title");
  await home.ctx.close();
});

test("corner brackets are aria-hidden and shown from 800px only", async () => {
  for (const [width, shown] of [[1280, true], [800, true], [799, false]]) {
    const { ctx, page } = await open(GS, { viewport: { width, height: 800 } });
    const m = await page.evaluate(() => [...document.querySelectorAll('[data-corners][aria-hidden="true"]')].map((e) => e.checkVisibility({ visibilityProperty: true })));
    assert.deepEqual(m, [shown], `${width}px`);
    await ctx.close();
  }
});

test("no ornament is part of an accessible name", async () => {
  for (const route of [HOME, GS, `${BASE}/nl/reference/`]) {
    const { ctx, page } = await open(route);
    const cdp = await ctx.newCDPSession(page);
    const { nodes } = await cdp.send("Accessibility.getFullAXTree");
    const named = nodes.filter((n) => !n.ignored && ["link", "button", "heading", "navigation", "complementary"].includes(n.role?.value)).map((n) => String(n.name?.value ?? ""));
    await ctx.close();
    assert.ok(named.includes("Agent plugins"), "the brand's name is unchanged by its cursor");
    assert.deepEqual(named.filter((n) => /^\s*>|\/\/ |\[ |\]\s*$|~\/agent-plugins|[█▋▌▍_]\s*$/.test(n)), [], route);
  }
});

test("shape: no radius anywhere but the three dots, and no shadow but the top bar's mask, on every page", async () => {
  for (const route of ROUTES) {
    const { ctx, page } = await open(route);
    const m = await page.evaluate(() => {
      const all = [...document.querySelectorAll("body *")];
      const name = (e) => `${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""}`;
      return {
        round: all.filter((e) => !e.closest("[data-dots]") && ["TopLeft", "TopRight", "BottomLeft", "BottomRight"].some((c) => getComputedStyle(e)[`border${c}Radius`] !== "0px")).map(name),
        shadowed: all.filter((e) => !e.matches("header[data-test=topbar]") && getComputedStyle(e).boxShadow !== "none").map(name),
        code: [...document.querySelectorAll("figure[data-code]")].map((e) => getComputedStyle(e).borderTopWidth),
      };
    });
    await ctx.close();
    assert.deepEqual(m.round.slice(0, 5), [], `${route}: rounded elements`);
    assert.deepEqual(m.shadowed.slice(0, 5), [], `${route}: shadows`);
    assert.ok(m.code.every((w) => w === "1px"), `${route}: 1px border on code blocks`);
  }
});

// The four drawings of design/direction.md (Icons).
const DRAWINGS = {
  menu: ["path M4 7h16M4 12h16M4 17h16"],
  theme: ["circle 12 12 8.5", "path M12 3.5v17a8.5 8.5 0 0 0 0-17Z"],
  github: ["path m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"],
  copy: ["rect 9 9 11 11 2", "path M5 15V5a1 1 0 0 1 1-1h10"],
};

test("icons: every visible svg is one of the four drawings, stroked in the text colour, 18px in the top bar and 14px beside a label", async () => {
  const seen = new Set();
  for (const width of [1280, 390]) {
    for (const route of [HOME, GS, `${BASE}/nl/skills/`]) {
      const { ctx, page } = await open(route, { viewport: { width, height: 900 } });
      const icons = await page.evaluate(() => [...document.querySelectorAll("svg:not([data-drawing])")].filter((s) => s.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && s.getBoundingClientRect().width > 1).map((s) => {
        const cs = getComputedStyle(s), r = s.getBoundingClientRect();
        return {
          shapes: [...s.querySelectorAll("*")].map((c) => [c.tagName, ...["d", "cx", "cy", "x", "y", "width", "height", "r", "rx"].map((a) => c.getAttribute(a)).filter((v) => v !== null)].join(" ")),
          box: s.getAttribute("viewBox"), fill: cs.fill, stroke: cs.stroke === cs.color, width: cs.strokeWidth, cap: cs.strokeLinecap, join: cs.strokeLinejoin,
          size: [Math.round(r.width), Math.round(r.height)], inBar: !!s.closest("header[data-test=topbar]"),
        };
      }));
      await ctx.close();
      for (const i of icons) {
        const kind = Object.keys(DRAWINGS).find((k) => JSON.stringify(DRAWINGS[k]) === JSON.stringify(i.shapes));
        assert.ok(kind, `${route} ${width}px: an svg that is not one of the four drawings: ${JSON.stringify(i.shapes)}`);
        seen.add(kind);
        const size = i.inBar ? 18 : 14;
        assert.deepEqual([i.box, i.fill, i.stroke, i.width, i.cap, i.join, i.size], ["0 0 24 24", "none", true, "1.8px", "round", "round", [size, size]], `${route} ${width}px ${kind}`);
      }
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(DRAWINGS).sort(), "all four drawings are used");
});

// ---------- motion ----------
const MOTION = () => [...document.querySelectorAll("*")].flatMap((e) => [null, "::before", "::after"].map((p) => {
  const cs = getComputedStyle(e, p);
  return { sel: `${e.tagName}${p ?? ""}`, td: cs.transitionDuration, ad: cs.animationDuration, an: cs.animationName, sb: cs.scrollBehavior };
}));
const secs = (v) => v.split(",").map((x) => (x.trim().endsWith("ms") ? parseFloat(x) / 1000 : parseFloat(x)));

for (const preference of ["reduce", "no-preference"]) {
  test(`motion, ${preference}: ${preference === "reduce" ? "no animation, transition or smooth scrolling" : "no animation outside Home and a transition is at most 0.3s"}`, async () => {
    for (const route of ROUTES) {
      const { ctx, page } = await open(route, { reducedMotion: preference });
      for (const m of await page.evaluate(MOTION)) {
        if (preference === "reduce" || (route !== HOME && route !== `${BASE}/nl/`)) assert.equal(m.an, "none", `${route} ${m.sel} animation`);
        if (preference === "reduce") {
          assert.ok(secs(m.td).every((s) => s === 0) && secs(m.ad).every((s) => s === 0), `${route} ${m.sel} duration ${m.td} / ${m.ad}`);
          assert.notEqual(m.sb, "smooth", `${route} ${m.sel}`);
        } else assert.ok(secs(m.td).every((s) => s <= 0.3), `${route} ${m.sel} transition ${m.td}`);
      }
      await ctx.close();
    }
  });
}

// ---------- contrast, light and dark ----------
const COLLECT_TEXT = `() => {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (seen.has(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('option')) continue;
    const r = el.getBoundingClientRect();
    out.push({ sel: el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : ''), color: cs.color, layers: window.__bg(el), w: r.width, h: r.height, text: el.textContent.trim().slice(0, 30) });
  }
  return out;
}`;
const textRatio = (t) => { const bg = bgFromLayers(t.layers); return ratio(blend(parseColor(t.color), bg), bg); };

for (const theme of ["light", "dark"]) {
  test(`contrast, ${theme}: every text pair is at least 4.5:1, hover and the focused skip link included`, async () => {
    const fails = [];
    let pairs = 0;
    for (const route of ROUTES) {
      const { ctx, page } = await open(route, { colorScheme: theme, reducedMotion: "reduce" });
      const check = async (state) => {
        for (const t of await page.evaluate(`(${COLLECT_TEXT})()`)) {
          if (t.w <= 1 || t.h <= 1) continue;
          pairs++;
          const r = textRatio(t);
          if (r < 4.5) fails.push(`${route} [${state}] ${t.sel} "${t.text}" ${r.toFixed(2)}`);
        }
      };
      await check("normal");
      for (const sel of ["header[data-test=topbar] a", "nav[data-nav=pages] a", "nav[data-nav=breadcrumb] a", "nav[data-nav=contents] a", "nav[data-nav=see-also] a", 'main a[rel="next"]', "[data-page-body] a", "button[data-copy]"]) {
        const first = page.locator(sel).first();
        if (!(await first.count()) || !(await first.isVisible())) continue;
        await first.hover();
        await check(`hover ${sel}`);
      }
      await page.mouse.move(0, 0);
      await page.keyboard.press("Tab");
      await check("skip link focused");
      await ctx.close();
    }
    assert.ok(pairs > 100, `only ${pairs} pairs inspected`);
    assert.deepEqual(fails, []);
  });

  test(`contrast, ${theme}: focus rings and the borders of controls are at least 3:1`, async () => {
    const fails = [];
    for (const route of ROUTES) {
      const { ctx, page } = await open(route, { colorScheme: theme, reducedMotion: "reduce" });
      const borders = await page.evaluate(() => [...document.querySelectorAll("button, select, nav[data-lang-switcher], nav[data-lang-switcher] a")].filter((e) => e.checkVisibility()).map((e) => {
        const cs = getComputedStyle(e);
        return { what: e.tagName, style: cs.borderTopStyle, w: parseFloat(cs.borderTopWidth), c: cs.borderTopColor, layers: window.__bg(e.parentElement) };
      }).filter((b) => b.style !== "none" && b.w > 0));
      for (const b of borders) {
        const c = parseColor(b.c), bg = bgFromLayers(b.layers);
        if (c.a === 0) continue;
        const r = ratio(blend(c, bg), bg);
        if (r < 3) fails.push(`${route} ${b.what} border ${r.toFixed(2)}`);
      }
      const n = await page.locator("a[href], button, select, summary").count();
      for (let i = 0; i < n; i++) {
        await page.keyboard.press("Tab");
        const f = await page.evaluate(() => {
          const e = document.activeElement, cs = getComputedStyle(e);
          return { text: `${e.tagName} ${e.textContent.trim().slice(0, 25)}`, body: e === document.body, outline: cs.outlineStyle, ow: parseFloat(cs.outlineWidth), oc: cs.outlineColor, layers: window.__bg(e.parentElement ?? e) };
        });
        if (f.body) break;
        if (f.outline === "none" || !(f.ow > 0)) { fails.push(`${route} "${f.text}" no outline`); continue; }
        const bg = bgFromLayers(f.layers);
        const r = ratio(blend(parseColor(f.oc), bg), bg);
        if (r < 3) fails.push(`${route} "${f.text}" focus ring ${r.toFixed(2)}`);
      }
      await ctx.close();
    }
    assert.deepEqual(fails, []);
  });
}

// ---------- keyboard and semantics (kept from 156) ----------
for (const route of ROUTES) {
  test(`keyboard on ${route}: every shown control is reached once, in the order of the page, with no trap`, async () => {
    const { ctx, page } = await open(route);
    const expected = await page.evaluate(() => [...document.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex]")]
      .filter((e) => e.tabIndex >= 0 && !e.disabled && e.checkVisibility({ visibilityProperty: true }) && !e.parentElement.closest("details:not([open]) > :not(summary)"))
      .map((e, i) => { e.dataset.qaTab = i; return String(i); }));
    assert.ok(expected.length >= 8);
    const seen = [];
    for (let i = 0; i < expected.length; i++) {
      await page.keyboard.press("Tab");
      seen.push(await page.evaluate(() => document.activeElement.dataset.qaTab ?? `unexpected ${document.activeElement.outerHTML.slice(0, 80)}`));
    }
    assert.deepEqual(seen, expected);
    await ctx.close();
  });
}

test("semantics on every page: lang, a unique title, one h1, one main, no skipped heading level, real controls", async () => {
  const titles = [];
  for (const route of ROUTES) {
    const { ctx, page } = await open(route);
    const d = await page.evaluate(() => ({
      lang: document.documentElement.lang, title: document.title,
      h1: document.querySelectorAll("h1").length, mains: document.querySelectorAll("main, [role=main]").length,
      levels: [...document.querySelectorAll("main :is(h1,h2,h3,h4,h5,h6)")].map((h) => Number(h.tagName[1])),
      click: document.querySelectorAll("[onclick]").length,
      fakeButtons: [...document.querySelectorAll("[role=button],[role=link]")].filter((e) => !["A", "BUTTON"].includes(e.tagName)).length,
      imgNoAlt: [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length,
    }));
    await ctx.close();
    assert.equal(d.lang, langOf(route));
    titles.push(`${langOf(route)}: ${d.title}`);
    assert.deepEqual([d.h1, d.mains, d.levels[0], d.click, d.fakeButtons, d.imgNoAlt], [1, 1, 1, 0, 0, 0], route);
    for (let i = 1; i < d.levels.length; i++) assert.ok(d.levels[i] - d.levels[i - 1] <= 1, `${route}: heading jumps ${d.levels.join(",")}`);
  }
  // a name that stays the same in Dutch (Branding, Hooks) gives the same title in both languages by design: unique within a language
  assert.equal(new Set(titles).size, titles.length, "titles are unique within a language");
});
