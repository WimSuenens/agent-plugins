// Screenshots of the prototype (#494). Run from the repository root after build.mjs: node design/screens/494/shots.mjs [filter]
// Playwright comes from apps/site/node_modules. The server listens on a port the OS picks and is closed at the end.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "prototype");
const OUT = path.join(here, "shots");
const { chromium } = createRequire(path.resolve(here, "../../../apps/site/package.json"))("playwright");
fs.mkdirSync(OUT, { recursive: true });

const types = { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2", ".json": "application/json" };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); r.end(d); });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const W = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 900 } };
const jobs = [];
const add = (page, state, lang, look, theme, width) => jobs.push({ page, state, lang, look, theme, width });
const pages = { hooks: ["real", "growth", "empty"], manifests: ["real", "thin", "growth", "minimal"] };
for (const [page, sts] of Object.entries(pages)) for (const st of sts) {
  for (const theme of ["light", "dark"]) for (const w of ["phone", "desktop"]) add(page, st, "en", "g", theme, w);
  if (st === "real" || st === "growth") for (const look of ["d", "a"]) for (const w of ["phone", "desktop"]) add(page, st, "en", look, "light", w);
}
for (const page of Object.keys(pages)) { add(page, "real", "nl", "g", "light", "phone"); }
for (const look of ["g", "d", "a"]) for (const w of ["phone", "desktop"]) add("index", "", "en", look, "light", w);
add("hooks", "growth", "nl", "g", "light", "phone"); // extra: Dutch with growth data
const filter = process.argv[2];
const browser = await chromium.launch();
let n = 0;
for (const j of jobs) {
  const name = `${j.page}${j.state ? "-" + j.state : ""}-${j.lang}-${j.look}-${j.theme}-${j.width}.png`;
  if (filter && !name.includes(filter)) continue;
  const ctx = await browser.newContext({ viewport: W[j.width], colorScheme: j.theme, reducedMotion: "reduce" });
  await ctx.addInitScript(([l, t]) => { localStorage.setItem("site-look", l); localStorage.setItem("starlight-theme", t); }, [j.look, j.theme]);
  const pg = await ctx.newPage();
  await pg.goto(`http://127.0.0.1:${port}/${j.lang}/${j.page}${j.state ? "-" + j.state : ""}.html`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: path.join(OUT, name), fullPage: true });
  await ctx.close();
  n++;
}
await browser.close();
server.close();
console.log(`${n} screenshots in ${path.relative(process.cwd(), OUT)}`);
