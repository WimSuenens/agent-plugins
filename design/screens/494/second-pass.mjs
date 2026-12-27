// Second pass of #494: screenshots of the built site. Run from the repository root:
//   node design/screens/494/second-pass.mjs <fixtures-and-builds-folder>
// The folder holds out-real, out-growth, out-empty, out-minimal (the site built with PLUGINS_DIR / SITE_OUT_DIR, see
// second-pass-fixtures.mjs). One static server per build, on a port the OS picks, all closed at the end.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const WORK = path.resolve(process.argv[2]);
const OUT = path.join(here, "second-pass");
const BASE = "/agent-plugins";
const { chromium } = createRequire(path.resolve(here, "../../../apps/site/package.json"))("playwright");
fs.mkdirSync(OUT, { recursive: true });

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml" };
const servers = {};
async function serve(variant) {
  const root = path.join(WORK, `out-${variant}`);
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0]);
    if (!p.startsWith(BASE + "/")) { r.writeHead(404); r.end(); return; }
    let f = path.join(root, p.slice(BASE.length));
    if (f.endsWith("/")) f += "index.html";
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); r.end(d); });
  });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  servers[variant] = s;
  return `http://127.0.0.1:${s.address().port}${BASE}`;
}
const urls = {};
for (const v of ["real", "growth", "empty", "minimal"]) urls[v] = await serve(v);

const W = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 900 } };
const jobs = [];
const add = (variant, page, state, lang, look, theme, width) => jobs.push({ variant, page, state, lang, look, theme, width });
for (const page of ["hooks", "manifests"]) {
  for (const theme of ["light", "dark"]) for (const w of ["phone", "desktop"]) add("real", page, "real", "en", "g", theme, w);
  for (const look of ["d", "a"]) for (const w of ["phone", "desktop"]) add("real", page, "real", "en", look, "light", w);
  add("real", page, "real", "nl", "g", "light", "phone");
}
for (const w of ["phone", "desktop"]) {
  add("growth", "hooks", "growth", "en", "g", "light", w);
  add("empty", "hooks", "empty", "en", "g", "light", w);
  add("growth", "manifests", "growth", "en", "g", "light", w);
  add("minimal", "manifests", "minimal", "en", "g", "light", w);
  add("real", "reference", "", "en", "g", "light", w);
}
const browser = await chromium.launch();
for (const j of jobs) {
  const name = `${j.page}${j.state ? "-" + j.state : ""}-${j.lang}-${j.look}-${j.theme}-${j.width}.png`;
  const ctx = await browser.newContext({ viewport: W[j.width], colorScheme: j.theme, reducedMotion: "reduce" });
  await ctx.addInitScript(([l, t]) => { localStorage.setItem("site-look", l); localStorage.setItem("starlight-theme", t); }, [j.look, j.theme]);
  const pg = await ctx.newPage();
  await pg.goto(`${urls[j.variant]}/${j.lang === "nl" ? "nl/" : ""}${j.page}/`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: path.join(OUT, name), fullPage: true });
  await ctx.close();
}
await browser.close();
Object.values(servers).forEach((s) => s.close());
console.log(`${jobs.length} screenshots in ${path.relative(process.cwd(), OUT)}`);
