// Performance budgets of the built site (#439). Every page in every look is loaded on a phone-sized screen and weighed;
// the entry pages are also timed on an emulated slow phone. A page over budget fails the build.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { chromium } from "playwright";

// Per page view. Weights are what travels: text compressed, fonts as they are.
const BUDGET = { totalKB: 200, fontKB: 160, scriptKB: 10, lcpMs: 2500 };
const LOOKS = ["g", "d", "a"];
const TIMED = ["", "getting-started/", "nl/"];
// A slow 4G phone: 1.6 Mbit/s down, 150 ms round trip, a processor four times slower.
const NETWORK = { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750 };
const CPU_RATE = 4;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".woff": "font/woff" };
const TEXT = new Set([".html", ".css", ".js", ".svg", ".txt"]);

function parseArgs(argv) {
  const opts = { dist: process.env.SITE_OUT_DIR || "dist", base: process.env.SITE_BASE || "/agent-plugins" };
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i];
    if ((k !== "--dist" && k !== "--base") || argv[i + 1] === undefined) return null;
    opts[k.slice(2)] = argv[i + 1];
  }
  return opts;
}

function htmlFiles(dir, rel = "") {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    const r = path.join(rel, e.name);
    return e.isDirectory() ? htmlFiles(dir, r) : e.name.endsWith(".html") ? [r] : [];
  });
}

// Serves the build compressed, as GitHub Pages does, and records the bytes sent per path.
function serve(dist, base, sent) {
  const root = path.resolve(dist);
  const server = http.createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { p = ""; }
    let file = path.resolve(root, `.${p.slice(base.length)}`);
    if (!p.startsWith(`${base}/`) || (file !== root && !file.startsWith(root + path.sep))) { res.writeHead(404).end("not found"); return; }
    if (p.endsWith("/")) file = path.join(file, "index.html");
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end("not found"); return; }
      const ext = path.extname(file);
      const body = TEXT.has(ext) ? zlib.gzipSync(data) : data;
      sent.push({ ext, bytes: body.length });
      res.writeHead(200, { "content-type": TYPES[ext] ?? "application/octet-stream", ...(TEXT.has(ext) ? { "content-encoding": "gzip" } : {}) }).end(body);
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function view(browser, url, look, timed) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    await context.addInitScript((l) => localStorage.setItem("site-look", l), look);
    const page = await context.newPage();
    if (timed) {
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", NETWORK);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_RATE });
    }
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const inline = await page.evaluate(() => [...document.querySelectorAll("script:not([src])")].map((s) => s.textContent).join(""));
    const lcp = timed
      ? await page.evaluate(() => new Promise((resolve) => new PerformanceObserver((list) => resolve(list.getEntries().at(-1).startTime)).observe({ type: "largest-contentful-paint", buffered: true })))
      : null;
    return { inline: zlib.gzipSync(inline).length, lcp };
  } finally {
    await context.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts) { console.error("usage: perf-check.mjs [--dist <dir>] [--base <path>]"); return 2; }
  const base = opts.base.replace(/\/$/, "");
  if (!fs.existsSync(opts.dist) || !fs.statSync(opts.dist).isDirectory()) { console.error(`perf: ERROR dist folder not found: ${opts.dist}`); return 2; }
  const pages = htmlFiles(opts.dist).sort().map((f) => f.replace(/index\.html$/, "").split(path.sep).join("/"));
  if (pages.length === 0) { console.error("perf: ERROR no *.html files under the dist folder"); return 2; }

  const sent = [];
  let server, browser;
  try {
    server = await serve(opts.dist, base, sent);
    const origin = `http://127.0.0.1:${server.address().port}`;
    try { browser = await chromium.launch(); } catch { console.error("perf: ERROR Chromium is not available; run `npx playwright install chromium`"); return 2; }
    const worst = { totalKB: 0, fontKB: 0, scriptKB: 0, lcpMs: 0 };
    let over = 0, views = 0;
    const judge = (key, value, route, look) => {
      worst[key] = Math.max(worst[key], value);
      if (value > BUDGET[key]) { over++; console.log(`perf: FAIL ${route} look ${look}: ${key} ${Math.ceil(value)} over ${BUDGET[key]}`); }
    };
    for (const look of LOOKS) {
      for (const p of pages) {
        const route = `${base}/${p}`;
        try {
          sent.length = 0;
          const { inline } = await view(browser, origin + route, look, false);
          const kb = (ext) => sent.filter((s) => !ext || ext.includes(s.ext)).reduce((n, s) => n + s.bytes, 0) / 1024;
          judge("totalKB", kb(), route, look);
          judge("fontKB", kb([".woff2", ".woff"]), route, look);
          judge("scriptKB", kb([".js"]) + inline / 1024, route, look);
          if (TIMED.includes(p)) judge("lcpMs", (await view(browser, origin + route, look, true)).lcp, route, look);
          views++;
        } catch (e) {
          console.log(`perf: ERROR ${route} look ${look} ${String(e.message).split("\n")[0].replaceAll(origin, "")}`);
          return 2;
        }
      }
    }
    console.log(`perf: ${views} page views checked, ${over} over budget; heaviest ${Math.ceil(worst.totalKB)} of ${BUDGET.totalKB} KB (fonts ${Math.ceil(worst.fontKB)} of ${BUDGET.fontKB}, script ${Math.ceil(worst.scriptKB)} of ${BUDGET.scriptKB}), slowest largest paint ${Math.ceil(worst.lcpMs)} of ${BUDGET.lcpMs} ms`);
    return over > 0 ? 1 : 0;
  } finally {
    await browser?.close();
    await new Promise((r) => (server ? server.close(r) : r()));
  }
}

process.exitCode = await main();
