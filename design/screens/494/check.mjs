// Checks on the prototype (#494): horizontal overflow, headings that break inside a word, and axe violations,
// for every page in every look, theme and width. Run after build.mjs: node design/screens/494/check.mjs
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "prototype");
const req = createRequire(path.resolve(here, "../../../apps/site/package.json"));
const { chromium } = req("playwright");
const AxeBuilder = req("@axe-core/playwright").default;
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2" }[path.extname(f)] ?? "application/octet-stream" }); r.end(d); });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, "pages.json"), "utf8"));
const browser = await chromium.launch();
let bad = 0, runs = 0;
for (const look of ["g", "d", "a"]) for (const theme of ["light", "dark"]) for (const [wn, vp] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport: vp, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript(([l, t]) => { localStorage.setItem("site-look", l); localStorage.setItem("starlight-theme", t); }, [look, theme]);
  for (const p of pages) {
    const pg = await ctx.newPage();
    await pg.goto(`http://127.0.0.1:${port}/${p}`);
    await pg.evaluate(() => document.fonts.ready);
    const r = await pg.evaluate(() => {
      const over = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const broken = [...document.querySelectorAll("h1, h2, h3")].filter((h) => {
        const range = document.createRange(); range.selectNodeContents(h);
        const rects = [...range.getClientRects()];
        return h.scrollWidth > h.clientWidth + 1 || rects.some((x) => x.right > h.getBoundingClientRect().right + 1);
      }).map((h) => h.textContent);
      return { over, broken };
    });
    const ax = await new AxeBuilder({ page: pg }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const v = ax.violations.map((x) => `${x.id}(${x.nodes.length})`);
    runs++;
    if (r.over || r.broken.length || v.length) { bad++; console.log(`${p} ${look} ${theme} ${wn}:`, r.over ? "OVERFLOW" : "", r.broken.length ? `HEADING ${r.broken.join("|")}` : "", v.join(" ")); }
    await pg.close();
  }
  await ctx.close();
}
await browser.close(); server.close();
console.log(`${runs} runs, ${bad} with findings`);
