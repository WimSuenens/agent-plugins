// Second pass of #494, part 2: focus screenshots of the weak-ring candidates, focus hidden behind the sticky top bar,
// language pair on every new page, the remembered look. node design/screens/494/second-pass-focus.mjs <folder> <shots folder>
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const WORK = path.resolve(process.argv[2]); const SHOTS = path.resolve(process.argv[3]); fs.mkdirSync(SHOTS, { recursive: true });
const BASE = "/agent-plugins";
const { chromium } = createRequire(path.resolve(here, "../../../apps/site/package.json"))("playwright");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const serve = async (variant) => {
  const root = path.join(WORK, `out-${variant}`);
  const s = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split("?")[0]); let f = path.join(root, p.slice(BASE.length)); if (!path.extname(f)) f = path.join(f, "index.html");
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => s.listen(0, "127.0.0.1", r)); return [s, `http://127.0.0.1:${s.address().port}${BASE}`];
};
const [srvG, urlG] = await serve("growth"); const [srvR, urlR] = await serve("real");
const browser = await chromium.launch();
const ctxOf = async (look, theme, width) => { const c = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: theme, reducedMotion: "reduce" }); await c.addInitScript(([l, t]) => { localStorage.setItem("site-look", l); localStorage.setItem("starlight-theme", t); }, [look, theme]); return c; };

// focus screenshots of: skip link, current page in tree, EN, first body link (Manifests growth)
for (const look of ["g", "d", "a"]) {
  const c = await ctxOf(look, "light", 1280); const pg = await c.newPage(); await pg.goto(`${urlR}/hooks/`);
  await pg.keyboard.press("Tab"); await pg.screenshot({ path: `${SHOTS}/focus-skip-${look}.png`, clip: { x: 0, y: 0, width: 600, height: 120 } });
  for (const [name, sel] of [["tree-current", 'nav[data-nav="pages"] a[aria-current="page"]'], ["lang-en", 'a[hreflang="en"], a[lang="en"][href*="agent-plugins"]']]) {
    const el = pg.locator(sel).first(); if (await el.count() === 0) { console.log("no", name); continue; }
    await el.focus(); await pg.keyboard.press("Shift+Tab"); await pg.keyboard.press("Tab"); // keyboard modality
    const b = await el.boundingBox(); await pg.screenshot({ path: `${SHOTS}/focus-${name}-${look}.png`, clip: { x: Math.max(0, b.x - 20), y: Math.max(0, b.y - 20), width: Math.min(400, b.width + 40), height: b.height + 40 } });
  }
  await c.close();
}
// focus behind the sticky top bar: tab through the long Manifests (growth) page, report stops whose top is under the bar
for (const [width, look] of [[1280, "g"], [390, "g"], [1280, "a"], [390, "d"]]) {
  const c = await ctxOf(look, "light", width); const pg = await c.newPage();
  for (const page of ["manifests", "hooks"]) {
    await pg.goto(`${urlG}/${page}/`); await pg.evaluate(() => document.fonts.ready);
    const hidden = []; let n = 0;
    for (let i = 0; i < 120; i++) {
      await pg.keyboard.press("Tab");
      const r = await pg.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const h = document.querySelector("header"); const hb = h ? h.getBoundingClientRect() : { bottom: 0 }; const sticky = h && getComputedStyle(h).position === "sticky" || h && getComputedStyle(h).position === "fixed"; const b = e.getBoundingClientRect(); return { label: (e.textContent || "").trim().slice(0, 30), top: b.top, bottom: b.bottom, bar: sticky ? hb.bottom : 0, inHeader: !!e.closest("header"), vh: innerHeight }; });
      if (!r) break; n++;
      if (!r.inHeader && (r.top < r.bar - 1 || r.bottom > r.vh + 1)) hidden.push(`${r.label} (top ${Math.round(r.top)}, bar ${Math.round(r.bar)})`);
    }
    console.log(`OBSCURED ${page} growth look ${look} ${width}px: ${n} stops, hidden behind bar or off-screen: ${hidden.length ? hidden.join("; ") : "none"}`);
  }
  await c.close();
}
// language pair on each new page, EN <-> NL, via the real links
{
  const c = await ctxOf("g", "light", 1280); const pg = await c.newPage();
  for (const route of ["reference", "hooks", "manifests"]) {
    await pg.goto(`${urlR}/${route}/`);
    const nl = await pg.locator('header a[href*="/nl/"]').first().getAttribute("href");
    await pg.goto(new URL(nl, pg.url()).href);
    const en = await pg.locator('header a:not([href*="/nl/"])[href*="agent-plugins"]').evaluateAll((as) => as.map((a) => a.getAttribute("href") + "|" + a.textContent.trim()));
    console.log(`LANG ${route}: NL link ${nl}; on the NL page the header links are ${en.join(", ")}`);
  }
  await pg.goto(`${urlR}/manifests/`); await pg.locator("select").first().selectOption("d"); await pg.reload();
  console.log(`LOOK d remembered: ${await pg.evaluate(() => document.documentElement.dataset.look)}; on /nl/hooks/: ${await (async () => { await pg.goto(`${urlR}/nl/hooks/`); return pg.evaluate(() => document.documentElement.dataset.look); })()}`);
  await c.close();
}
await browser.close(); srvG.close(); srvR.close();
