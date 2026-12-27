// Second pass of #494: drives the built site (links, focus order and focus visibility, Dutch, Look and theme controls).
//   node design/screens/494/second-pass-drive.mjs <folder with out-real, out-growth>   (see second-pass.mjs)
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const WORK = path.resolve(process.argv[2]);
const BASE = "/agent-plugins";
const { chromium } = createRequire(path.resolve(here, "../../../apps/site/package.json"))("playwright");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".xml": "application/xml" };
const serve = async (variant) => {
  const root = path.join(WORK, `out-${variant}`);
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent(q.url.split("?")[0]);
    if (!p.startsWith(BASE)) { r.writeHead(404); r.end(); return; }
    let f = path.join(root, p.slice(BASE.length)); if (f.endsWith("/") || !path.extname(f)) f = path.join(f, "index.html");
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end("404"); return; } r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); r.end(d); });
  });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  return [s, `http://127.0.0.1:${s.address().port}${BASE}`];
};
const [srv, url] = await serve(process.argv[3] ?? "real");
const browser = await chromium.launch();
const out = [];
const log = (...a) => { out.push(a.join(" ")); console.log(...a); };

const sig = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return c; } return "rgb(255,255,255)"; };
  const sels = 'a[href], button, summary, select, input, textarea, [tabindex]:not([tabindex="-1"])';
  const all = [...document.querySelectorAll(sels)].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && (r.width > 0 || r.height > 0) && !e.closest("[inert]") && !e.disabled; });
  const s = (e) => { const c = getComputedStyle(e); return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.outlineOffset, c.boxShadow, c.backgroundColor, c.color, c.borderTopColor, c.textDecorationLine, c.textDecorationColor].join("|"); };
  window.__sigs = new Map(all.map((e) => [e, s(e)]));
  window.__s = s; window.__lum = lum; window.__bgOf = bgOf;
  return all.length;
};
const FOCUS = () => {
  const e = document.activeElement; if (!e || e === document.body) return null;
  const c = getComputedStyle(e); const before = window.__sigs.get(e); const after = window.__s(e);
  const r = e.getBoundingClientRect();
  const label = (e.getAttribute("aria-label") || e.textContent || e.value || "").trim().replace(/\s+/g, " ").slice(0, 40);
  let ring = null;
  if (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) {
    const bg = window.__bgOf(e); const L1 = window.__lum(c.outlineColor), L2 = window.__lum(bg);
    ring = ((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2);
  }
  return { tag: e.tagName.toLowerCase(), label, href: e.getAttribute("href"), changed: before !== after, outline: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0, ringContrast: ring, inView: r.bottom > 0 && r.top < innerHeight, top: Math.round(r.top + scrollY), left: Math.round(r.left), sticky: !!e.closest("header") };
};

async function tabPass(pg, name, max = 80) {
  const n = await pg.evaluate(sig);
  await pg.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  const seq = [];
  for (let i = 0; i < max; i++) {
    await pg.keyboard.press("Tab");
    const f = await pg.evaluate(FOCUS);
    if (!f) break;
    seq.push(f);
    if (seq.length > 3 && f.label === seq[0].label && f.href === seq[0].href) { seq.pop(); break; }
  }
  const bad = seq.filter((f) => !f.outline && !f.changed);
  const weak = seq.filter((f) => f.ringContrast !== null && +f.ringContrast < 3);
  const nonVis = seq.filter((f) => !f.inView);
  log(`FOCUS ${name}: ${n} focusable, ${seq.length} tab stops; no visible change: ${bad.length}; ring contrast < 3: ${weak.length}; stop out of view: ${nonVis.length}`);
  for (const f of bad) log(`  - no focus style: <${f.tag}> "${f.label}" ${f.href ?? ""}`);
  for (const f of weak) log(`  - weak ring ${f.ringContrast}: "${f.label}"`);
  for (const f of nonVis) log(`  - not in view: "${f.label}"`);
  log(`  order: ${seq.map((f) => (f.label || f.href || f.tag).slice(0, 22)).join(" > ")}`);
  // same-order check: tab order versus document order of the tabbable elements
  const dom = await pg.evaluate(() => {
    const el = [...document.querySelectorAll('a[href], button, summary, select, input, textarea')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && (r.width > 0 || r.height > 0); });
    return el.map((e) => (e.getAttribute("aria-label") || e.textContent || e.value || "").trim().replace(/\s+/g, " ").slice(0, 40) + "|" + (e.getAttribute("href") ?? ""));
  });
  const tabOrder = seq.map((f) => f.label + "|" + (f.href ?? ""));
  const same = tabOrder.length === dom.length && tabOrder.every((x, i) => x === dom[i]);
  log(`  tab order equals document order: ${same}${same ? "" : ` (tab ${tabOrder.length}, dom ${dom.length})`}`);
  return seq;
}

const newPage = async (look, theme, width, lang = "en") => {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript(([l, t]) => { localStorage.setItem("site-look", l); localStorage.setItem("starlight-theme", t); }, [look, theme]);
  return [ctx, await ctx.newPage()];
};

// 1. focus order and visibility: both pages, three looks, desktop and phone, light
for (const look of ["g", "d", "a"]) for (const page of ["hooks", "manifests"]) for (const width of [1280, 390]) {
  const [ctx, pg] = await newPage(look, "light", width);
  await pg.goto(`${url}/${page}/`); await pg.evaluate(() => document.fonts.ready);
  await tabPass(pg, `${page} look ${look} ${width}px`);
  await ctx.close();
}
// dark, look G, both pages, desktop
for (const page of ["hooks", "manifests"]) { const [ctx, pg] = await newPage("g", "dark", 1280); await pg.goto(`${url}/${page}/`); await tabPass(pg, `${page} look g dark 1280px`); await ctx.close(); }

// 2. links
{
  const [ctx, pg] = await newPage("g", "light", 1280);
  const seen = new Set();
  const check = async (route, opts = {}) => {
    const resp = await pg.goto(`${url}/${route}`);
    return resp.status();
  };
  for (const lang of ["", "nl/"]) {
    for (const route of ["reference/", "hooks/", "manifests/"]) {
      await pg.goto(`${url}/${lang}${route}`);
      const hrefs = await pg.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
      const broken = [];
      for (const h of new Set(hrefs)) {
        if (/^(mailto:|https?:\/\/(?!127))/.test(h)) continue;
        const u = new URL(h, pg.url());
        if (u.hash && u.pathname === new URL(pg.url()).pathname) { const ok = await pg.evaluate((id) => !!document.getElementById(decodeURIComponent(id)), u.hash.slice(1)); if (!ok) broken.push(h); continue; }
        const r = await fetch(u.href.split("#")[0]); if (r.status !== 200) broken.push(`${h} -> ${r.status}`);
      }
      log(`LINKS ${lang}${route}: ${new Set(hrefs).size} distinct links, broken: ${broken.length ? broken.join(", ") : "none"}`);
    }
  }
  // navigation through the page tree, breadcrumb, previous / next, see-also, overview links
  const goClick = async (start, sel, expect, label) => {
    await pg.goto(`${url}/${start}`);
    await pg.locator(sel).first().click();
    await pg.waitForLoadState();
    const now = new URL(pg.url()).pathname.replace(BASE, "");
    log(`CLICK ${label}: ${start} -> ${now} ${now === expect ? "ok" : "EXPECTED " + expect}`);
  };
  await goClick("reference/", '[data-page-body] a[href$="/hooks/"]', "/hooks/", "overview link Hooks");
  await goClick("reference/", '[data-page-body] a[href$="/manifests/"]', "/manifests/", "overview link Manifests");
  await goClick("reference/", 'nav[data-nav="pages"] a[href$="/hooks/"]', "/hooks/", "tree Hooks");
  await goClick("reference/", 'nav[data-nav="pages"] a[href$="/manifests/"]', "/manifests/", "tree Manifests");
  await goClick("hooks/", 'nav[data-nav="see-also"] a[href$="/manifests/"]', "/manifests/", "see-also Hooks -> Manifests");
  await goClick("hooks/", 'nav[data-nav="see-also"] a[href$="/reference/"]', "/reference/", "see-also Hooks -> Reference");
  await goClick("manifests/", 'nav[data-nav="see-also"] a[href$="/hooks/"]', "/hooks/", "see-also Manifests -> Hooks");
  await goClick("manifests/", 'nav[data-nav="see-also"] a[href$="/reference/"]', "/reference/", "see-also Manifests -> Reference");
  const pn = await (async () => { await pg.goto(`${url}/hooks/`); return pg.evaluate(() => [...document.querySelectorAll('nav[data-nav="prev-next"] a, nav[aria-label] a[rel]')].map((a) => `${a.getAttribute("rel")}:${a.getAttribute("href")}`)); })();
  log(`PREV/NEXT hooks: ${pn.join(", ")}`);
  await goClick("hooks/", '[data-prev-next] a[rel="prev"], a[rel="prev"]', "/agents/", "previous from Hooks");
  await goClick("hooks/", 'a[rel="next"]', "/manifests/", "next from Hooks");
  await goClick("manifests/", 'a[rel="prev"]', "/hooks/", "previous from Manifests");
  await pg.goto(`${url}/manifests/`); log(`NEXT on Manifests last page: ${await pg.locator('a[rel="next"]').count()} next link(s)`);
  await pg.goto(`${url}/agents/`); log(`Agents next link: ${await pg.locator('a[rel="next"]').first().getAttribute("href")}`);
  await pg.goto(`${url}/skills/`); log(`Skills prev/next: ${await pg.locator('a[rel="prev"]').first().getAttribute("href")} / ${await pg.locator('a[rel="next"]').first().getAttribute("href")}`);
  await goClick("hooks/", 'a:has-text("Reference")[href$="/reference/"]', "/reference/", "breadcrumb Reference (first matching)");
  // breadcrumb markup
  await pg.goto(`${url}/hooks/`);
  log(`BREADCRUMB hooks: ${(await pg.locator('nav[aria-label="Breadcrumb"]').innerText()).replace(/\s+/g, " ")}`);
  await pg.goto(`${url}/nl/manifests/`);
  log(`BREADCRUMB nl manifests: ${(await pg.locator('nav[aria-label="Kruimelpad"]').innerText()).replace(/\s+/g, " ")}`);
  // language pair
  await pg.goto(`${url}/hooks/`); await pg.locator('a[hreflang="nl"], a:has-text("NL")').first().click(); await pg.waitForLoadState();
  log(`LANG EN -> NL on hooks: ${new URL(pg.url()).pathname.replace(BASE, "")}`);
  await pg.locator('a[hreflang="en"], a:has-text("EN")').first().click(); await pg.waitForLoadState();
  log(`LANG NL -> EN: ${new URL(pg.url()).pathname.replace(BASE, "")}`);
  // look switcher and theme control
  await pg.goto(`${url}/manifests/`);
  const looks = [];
  for (const v of ["d", "a", "g"]) { await pg.locator("select").first().selectOption(v); looks.push(await pg.evaluate(() => document.documentElement.dataset.look)); }
  log(`LOOK switcher on manifests: ${looks.join(",")}`);
  await pg.reload(); log(`LOOK remembered after reload: ${await pg.evaluate(() => document.documentElement.dataset.look)}`);
  const themeSel = pg.locator('starlight-theme-select select, select[aria-label*="heme" i]').first();
  const th = [];
  for (const v of ["dark", "light"]) { await themeSel.selectOption(v); th.push(await pg.evaluate(() => document.documentElement.dataset.theme)); }
  log(`THEME control: ${th.join(",")}`);
  await ctx.close();
}
// 3. phone: menu and tree, Dutch, horizontal overflow
{
  const [ctx, pg] = await newPage("g", "light", 390, "nl");
  await pg.goto(`${url}/nl/hooks/`);
  log(`PHONE menu button: ${await pg.locator("button[aria-expanded]").first().getAttribute("aria-label").catch(() => "?")}`);
  await pg.locator("button[aria-expanded]").first().click();
  await pg.waitForTimeout(100);
  const visible = await pg.evaluate(() => ["hooks/", "manifests/"].map((h) => { const a = document.querySelector(`nav[data-nav="pages"] a[href$="/nl/${h}"]`); return a ? a.getBoundingClientRect().height > 0 : false; }));
  log(`PHONE menu open, tree shows Hooks and Manifesten: ${visible.join(",")}`);
  await ctx.close();
}
for (const [look, theme, width] of [["g", "light", 390], ["d", "light", 390], ["a", "light", 390], ["g", "dark", 390], ["g", "light", 1280], ["d", "dark", 1280], ["a", "dark", 1280]]) {
  const [ctx, pg] = await newPage(look, theme, width);
  const res = [];
  for (const lang of ["", "nl/"]) for (const route of ["reference/", "hooks/", "manifests/"]) {
    await pg.goto(`${url}/${lang}${route}`); await pg.evaluate(() => document.fonts.ready);
    const o = await pg.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken: [...document.querySelectorAll("h1,h2,h3")].filter((h) => { const r = document.createRange(); r.selectNodeContents(h); const rects = [...r.getClientRects()]; return h.scrollWidth > h.clientWidth + 1; }).length }));
    if (o.over > 0 || o.broken) res.push(`${lang}${route} over=${o.over} headings=${o.broken}`);
  }
  log(`OVERFLOW ${look} ${theme} ${width}px, 6 pages: ${res.length ? res.join("; ") : "none"}`);
  await ctx.close();
}
await browser.close(); srv.close();
fs.writeFileSync(path.join(WORK, "drive-" + (process.argv[3] ?? "real") + ".log"), out.join("\n"));
