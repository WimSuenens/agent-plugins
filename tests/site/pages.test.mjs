// Slice 188, section A (AC-1 to AC-4), AC-2 fixtures, AC-16, AC-12 (page-tree side), AC-11 fixtures, AC-13 drop rule,
// AC-21 reviewed status, and the build-time faults of the page tree and of content files (contracts/188-page-tree.md sections 3,
// 5, 6 as changed by contracts/436-starlight-shell.md section 3: both languages required, content under src/content/docs).
// Fixtures work on a copy of the site source (lib.siteCopy); the real pages are never touched. Expected values come from
// the page tree data file through the independent model in oracle.mjs, never from a written-in count.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BASE, SITE, ROUTES, contentRel, withTitle, realBuildResult, realBuild, htmlFiles, routeOf, serve, launch, siteCopy, editIn, addPageEntry, buildCopy, readPage } from "./lib.mjs";
import { loadEntries, oracle, verifyBuild as verifyBuildIn } from "./oracle.mjs";

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

const verifyBuild = (dist, o, opts) => verifyBuildIn(browser, dist, o, opts);

const MD_CREDITS = "## Thanks\n\nThanks to everyone who made the skills.\n";
const MD_CREDITS_NL = "## Dank\n\nDank aan iedereen die de vaardigheden maakte.\n";
// Writes the content files of one fixture page: front matter title equal to the page tree's, then the body.
const writePage = (copy, slug, [enTitle, en], [nlTitle, nl] = [enTitle, en]) => {
  editIn(copy, contentRel(slug), () => withTitle(enTitle, en));
  editIn(copy, contentRel(slug, "nl"), () => withTitle(nlTitle, nl));
};

// ---------- AC-1, AC-3 on the real build ----------
test("AC-3 the built pages are exactly the pages of the page tree, at the URLs of the scheme", async () => {
  const dist = realBuild();
  const o = oracle(await loadEntries());
  assert.deepEqual(htmlFiles(dist).map((f) => routeOf(f)).sort(), o.pages.map((p) => p.route).sort());
  // the requirement names the five URLs; the data file must agree with them
  assert.deepEqual([...ROUTES].sort(), o.pages.map((p) => p.route).sort(), "the real page tree is Home, Getting started, Branding (471), How the factory works, Wayfinding, Design, Toolkit and Discover (509), Reference, Skills, Agents, Hooks and Manifests (494), each in English and in Dutch");
  for (const bad of ["404.html"]) assert.ok(!fs.existsSync(path.join(dist, bad)), `${bad} must not be built`);
  for (const good of ["reference", "skills", "agents", "hooks", "manifests", "branding", "how-the-factory-works", "wayfinding", "design", "toolkit-and-discover"]) for (const pre of ["", "nl/"]) assert.ok(fs.existsSync(path.join(dist, pre + good, "index.html")), `${pre}${good} is built`);
  for (const r of ROUTES) assert.ok(r.startsWith(`${BASE}/`) && r.endsWith("/"));
});

test("AC-1 every built page agrees with its page tree entry: tree, breadcrumb, contents, see-also, switcher, drafts", async () => {
  const dist = realBuild();
  const o = oracle(await loadEntries());
  await verifyBuild(dist, o);
});

test("AC-1 no catch-all route, and no component or page file keeps its own list of pages or a URL for another page", () => {
  const routeFiles = fs.readdirSync(path.join(SITE, "src/pages"), { recursive: true }).map(String);
  assert.deepEqual(routeFiles.filter((f) => f.includes("[...")), [], "436: Starlight's routing is used, the site has no catch-all route");
  assert.ok(!fs.existsSync(path.join(SITE, "src/content/pages")), "src/content/pages is gone");
  const allowed = new Set(["data/pages.mjs", "components/registry.mjs"]);
  const offenders = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "content") walk(p); continue; }
      const rel = path.relative(path.join(SITE, "src"), p).split(path.sep).join("/");
      if (allowed.has(rel) || !/\.(astro|mjs|ts|js)$/.test(rel)) continue;
      const t = fs.readFileSync(p, "utf8");
      // a URL written out for another page: a quoted string holding "<slug>/" (url("reference/")), "/<slug>/", or the base path itself.
      // Slugs as data keys (a component key, a model call such as href("reference", "en")) are not URLs and are not flagged.
      if (/["'`]\/?(nl\/)?(getting-started|branding|reference|skills|agents|hooks|manifests)\//.test(t) || /\/agent-plugins\//.test(t)) offenders.push(rel);
    }
  })(path.join(SITE, "src"));
  assert.deepEqual(offenders, [], "page slugs or page URLs written outside data/pages.mjs and the registry");
});

test("AC-21 the build prints the list of Dutch draft pages once, from the page tree", async () => {
  const o = oracle(await loadEntries());
  const lines = realBuildResult().out.split("\n").filter((l) => l.includes("pages: dutch drafts:"));
  assert.equal(lines.length, 1, "printed once");
  const list = lines[0].slice(lines[0].indexOf("pages: dutch drafts:") + "pages: dutch drafts:".length).trim();
  assert.equal(list, o.drafts().length ? o.drafts().join(" ") : "none");
});

// ---------- AC-2: adding one page is one entry and its content files ----------
test("AC-2 / AC-13 / AC-21 a new page is one entry and two content files: both languages built, listed in the trees, draft by default; a reviewed page has no notice", async () => {
  const copy = siteCopy();
  addPageEntry(copy, `{ slug: "credits", parent: "", title: { en: "Credits", nl: "Dank" }, source: "markdown" }`);
  writePage(copy, "credits", ["Credits", MD_CREDITS], ["Dank", MD_CREDITS_NL]);
  // no other source file changed: the copy differs from the real source in exactly these three files
  const diff = [];
  (function walk(rel = "src") {
    for (const e of fs.readdirSync(path.join(copy, rel), { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) { walk(r); continue; }
      const real = path.join(SITE, r);
      if (!fs.existsSync(real) || fs.readFileSync(real, "utf8") !== fs.readFileSync(path.join(copy, r), "utf8")) diff.push(r);
    }
  })();
  assert.deepEqual(diff.sort(), [contentRel("credits"), contentRel("credits", "nl"), "src/data/pages.mjs"].sort());
  addPageEntry(copy, `{ slug: "kudos", parent: "", title: { en: "Kudos", nl: "Lof" }, source: "markdown", review: { nl: "reviewed" } }`);
  writePage(copy, "kudos", ["Kudos", "## Praise\n\nWell done.\n"], ["Lof", "## Lof\n\nGoed gedaan.\n"]);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const o = oracle(await loadEntries(copy));
  const pages = await verifyBuild(b.dist, o);
  const nl = pages[`${BASE}/nl/credits/`];
  assert.equal(nl.lang, "nl");
  assert.equal(nl.draftNotices.length, 1, "draft by default: the safe default for a new Dutch page");
  assert.deepEqual(pages[`${BASE}/credits/`].crumbItems.map((i) => i.own), ["Home", "Credits"]);
  assert.ok(nl.treeLinks.some((a) => a.text === "Dank" && a.href === `${BASE}/nl/credits/` && a.group === null), "the Dutch tree lists the Dutch label");
  assert.equal(pages[`${BASE}/nl/kudos/`].draftNotices.length, 0, "reviewed: no notice");
  const line = b.out.split("\n").find((l) => l.includes("pages: dutch drafts:")) ?? "";
  assert.ok(line.includes(`${BASE}/nl/credits/`) && !line.includes(`${BASE}/nl/kudos/`), `drafts line: ${line}`);
});

test("436 a component page is added by a tree entry alone when its component is registered: it gets the same shell", async () => {
  const copy = siteCopy();
  addPageEntry(copy, `{ slug: "again", parent: "", title: { en: "Again", nl: "Nogmaals" }, source: "component", component: "reference" }`);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const o = oracle(await loadEntries(copy));
  await verifyBuild(b.dist, o);
});

// ---------- AC-11: the contents list follows the headings with no other edit ----------
test("AC-11 a heading added to a content file appears in the contents list on rebuild; a page with no h2 shows no empty contents list; a long command does not widen a phone page", async () => {
  const copy = siteCopy();
  addPageEntry(copy, `{ slug: "credits", parent: "", title: { en: "Credits", nl: "Dank" }, source: "markdown" }`);
  addPageEntry(copy, `{ slug: "plain", parent: "", title: { en: "Plain", nl: "Vlak" }, source: "markdown" }`);
  const long = `claude plugin install ${"a-very-long-command-token-".repeat(14)}end`;
  writePage(copy, "credits", ["Credits", `## Thanks\n\nText.\n\n## Second\n\n### Nested one\n\nMore.\n\n### Nested two\n\n\`\`\`\n${long}\n\`\`\`\n`], ["Dank", MD_CREDITS_NL]);
  writePage(copy, "plain", ["Plain", "Just a paragraph with no heading at all.\n"], ["Vlak", "Alleen een alinea zonder kop.\n"]);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const o = oracle(await loadEntries(copy));
  const pages = await verifyBuild(b.dist, o);
  const c = pages[`${BASE}/credits/`];
  assert.deepEqual(c.contentsItems.map((i) => [i.a.text, i.depth]), [["Thanks", 1], ["Second", 1], ["Nested one", 2], ["Nested two", 2]]);
  const p = pages[`${BASE}/plain/`];
  assert.equal(p.hasNav.contents, 0);
  assert.ok(!/<nav[^>]*data-nav=["']?contents/.test(p.html), "no contents nav at all");
  // the headline: the same page with one more heading and no other edit
  editIn(copy, contentRel("credits"), (t) => `${t}\n## Added later\n`);
  const b2 = buildCopy(copy);
  assert.equal(b2.status, 0, b2.out.slice(-1500));
  const again = await verifyBuild(b2.dist, o);
  assert.deepEqual(again[`${BASE}/credits/`].contentsItems.map((i) => i.a.text), [...c.contentsItems.map((i) => i.a.text), "Added later"]);
  // AC-23 on the long command, at 320px
  const srv = await serve(b.dist);
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 } });
  try {
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}${BASE}/credits/`);
    const m = await page.evaluate(() => {
      const pre = [...document.querySelectorAll("main pre")].at(-1);
      return { docW: document.documentElement.scrollWidth, vw: innerWidth, preW: pre.getBoundingClientRect().right, over: pre.scrollWidth - pre.clientWidth, text: pre.textContent.replace(/\n$/, "") };
    });
    assert.ok(m.docW <= m.vw, `document ${m.docW} wider than viewport ${m.vw}`);
    assert.ok(m.preW <= m.vw + 0.5, "the code block stays inside the viewport");
    assert.ok(m.over <= 0, `436: lines wrap, the block scrolls sideways by ${m.over}px`);
    assert.equal(m.text, long, "the wrapped block keeps the exact text");
  } finally { await ctx.close(); await srv.close(); }
});

// ---------- AC-4 and the contract's section 5: a broken page tree fails the build, naming the entry and the fault ----------
const X = (more = "") => `{ slug: "x", parent: "", title: { en: "X", nl: "X" }, source: "markdown"${more} }`;
const XMD = "## Heading\n\nText.\n";
const ok = (title = "X") => withTitle(title, XMD);
const BOTH = { "x.md": ok(), "nl/x.md": ok() };
// name, tree entry, files under src/content/docs (path -> text; null removes the file), expected message
const FAULTS = [
  ["duplicate slug (AC-4)", `{ slug: "reference", parent: "", title: { en: "Again", nl: "Weer" }, source: "component", component: "reference" }`, {}, /pages: reference: duplicate slug/],
  ["parent that does not exist (AC-4)", `{ slug: "x", parent: "nowhere", title: { en: "X", nl: "X" }, source: "markdown" }`, BOTH, /pages: x: parent "nowhere" does not exist/],
  ["see-also slug that does not exist (AC-4)", X(`, seeAlso: ["ghost"]`), BOTH, /pages: x: see-also "ghost" does not exist/],
  ["missing English title", `{ slug: "x", parent: "", title: { nl: "X" }, source: "markdown" }`, { "nl/x.md": ok() }, /pages: x: missing English title/],
  ["436: missing Dutch title", `{ slug: "x", parent: "", title: { en: "X" }, source: "markdown" }`, { "x.md": ok() }, /pages: x: missing Dutch title/],
  ["invalid slug", `{ slug: "Bad_Slug", parent: "", title: { en: "X", nl: "X" }, source: "markdown" }`, {}, /pages: Bad_Slug: invalid slug/],
  ["reserved slug nl", `{ slug: "nl", parent: "", title: { en: "X", nl: "X" }, source: "markdown" }`, {}, /pages: nl: reserved slug/],
  ["missing English content file", X(), { "nl/x.md": ok() }, /pages: x: missing content file src\/content\/docs\/x\.md/],
  ["missing Dutch content file", X(), { "x.md": ok() }, /pages: x: missing content file src\/content\/docs\/nl\/x\.md/],
  ["content file with no page tree entry", null, { "orphan.md": ok("Orphan") }, /pages: content file src\/content\/docs\/orphan\.md has no page tree entry/],
  ["436: an .mdx file", null, { "orphan.mdx": ok("Orphan") }, /pages: content file src\/content\/docs\/orphan\.mdx has no page tree entry/],
  ["436: a file in a deeper folder", null, { "deeper/orphan.md": ok("Orphan") }, /pages: content file src\/content\/docs\/deeper\/orphan\.md has no page tree entry/],
  ["436: a front matter title that differs from the page tree", X(), { "x.md": ok("Other"), "nl/x.md": ok() }, /pages: src\/content\/docs\/x\.md: title does not match the page tree/],
  ["436: a front matter key other than title and steps", X(), { "x.md": withTitle("X", XMD, "draft: true\n"), "nl/x.md": ok() }, /pages: src\/content\/docs\/x\.md: front matter key "draft" is not allowed/],
  ["436: a content file with no title", X(), { "x.md": XMD, "nl/x.md": ok() }, /src\/content\/docs\/x\.md|docs[^\n]*x\.md/],
  ["unknown component", `{ slug: "x", parent: "", title: { en: "X", nl: "X" }, source: "component", component: "nope" }`, {}, /pages: x: unknown component "nope"/],
  ["a review status other than draft or reviewed", X(`, review: { nl: "maybe" }`), BOTH, /pages: x: /],
  ["a parent cycle", `{ slug: "a", parent: "b", title: { en: "A", nl: "A" }, source: "markdown" }, { slug: "b", parent: "a", title: { en: "B", nl: "B" }, source: "markdown" }`, { "a.md": ok("A"), "nl/a.md": ok("A"), "b.md": ok("B"), "nl/b.md": ok("B") }, /pages: (a|b): .*(cycle|does not exist)/],
  ["a second Home", `{ slug: "", parent: null, title: { en: "Again", nl: "Weer" }, source: "component", component: "home" }`, {}, /pages: \(home\): .*(duplicate slug|second|parent)/i],
  ["two headings with the same id on one page", X(), { "x.md": withTitle("X", "## Same\n\ntext\n\n## Same\n\ntext\n"), "nl/x.md": ok() }, /pages: x: duplicate heading id "same"/],
];
for (const [name, entry, files, expect] of FAULTS) {
  test(`AC-4 build fails, naming the entry and the fault: ${name}`, () => {
    const copy = siteCopy();
    if (entry) addPageEntry(copy, entry);
    for (const [rel, text] of Object.entries(files)) editIn(copy, `src/content/docs/${rel}`, () => text);
    const b = buildCopy(copy);
    assert.notEqual(b.status, 0, "the build must fail");
    assert.match(b.out, expect);
    const msg = b.out.split("\n").find((l) => expect.test(l)) ?? "";
    assert.ok(!/\/(Users|home)\/[^\s]*/.test(msg), `message holds an absolute path: ${msg}`);
  });
}

// ---------- AC-22 / AC-4 content files: layout markup, a level-1 heading and a broken body link fail the build, naming the file ----------
const BAD_CONTENT = [
  ["a level-1 heading", "# Title\n\nText.\n"],
  ["a style attribute", '## A\n\n<p style="color: red">x</p>\n'],
  ["a class attribute", '## A\n\n<p class="wide">x</p>\n'],
  ["a div", "## A\n\n<div>x</div>\n"],
  ["a span", "## A\n\n<span>x</span>\n"],
  ["a style tag", "## A\n\n<style>p{margin:0}</style>\n"],
  ["a hex colour literal", "## A\n\nThe colour is #c0ffee here.\n"],
  ["an rgb colour literal", "## A\n\nUse rgb(1, 2, 3) here.\n"],
  ["a body link to a page that is not in the page tree", "## A\n\nSee [nothing](/nope/).\n"],
];
for (const [name, text] of BAD_CONTENT) {
  test(`AC-22 content with ${name} fails the build and names the file`, () => {
    const copy = siteCopy();
    addPageEntry(copy, X());
    writePage(copy, "x", ["X", text], ["X", XMD]);
    const b = buildCopy(copy);
    assert.notEqual(b.status, 0);
    assert.match(b.out, /src\/content\/docs\/x\.md/);
    assert.ok(!/\/(Users|home)\//.test(b.out.split("\n").filter((l) => l.includes("x.md")).join("\n")), "no absolute path in the message");
  });
}

test("AC-22 the same words inside code are not layout markup: a code block and inline code may hold <div>, style= and #fff", async () => {
  const copy = siteCopy();
  addPageEntry(copy, X());
  writePage(copy, "x", ["X", "## A\n\nInline `<div class=\"x\">` and `#fff`.\n\n```html\n<div style=\"color:#fff\">x</div>\n```\n"], ["X", XMD]);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
});

test("436 steps: true in the front matter is allowed and turns the h2 sections of that page into numbered steps", async () => {
  const copy = siteCopy();
  addPageEntry(copy, X());
  editIn(copy, contentRel("x"), () => withTitle("X", "Intro.\n\n## One\n\nText.\n\n## Two\n\nText.\n", "steps: true\n"));
  editIn(copy, contentRel("x", "nl"), () => withTitle("X", XMD));
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const srv = await serve(b.dist);
  const ctx = await browser.newContext();
  try {
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}${BASE}/x/`);
    const steps = await page.evaluate(() => [...document.querySelectorAll("main ol[data-steps] > li")].map((li) => [li.querySelector("[data-step]")?.textContent.trim(), li.querySelector("h2")?.id]));
    assert.deepEqual(steps, [["step 1/2", "one"], ["step 2/2", "two"]]);
    const d = await readPage(ctx, srv.origin, `${BASE}/nl/x/`);
    assert.ok(!d.html.includes("data-steps"), "the page without the key has no steps");
  } finally { await ctx.close(); await srv.close(); }
});

test("AC-3 a content link written site-root relative is built with the base and ends in /", async () => {
  const copy = siteCopy();
  addPageEntry(copy, X());
  writePage(copy, "x", ["X", "## A\n\nSee [Reference](/reference/) and [Home](/).\n"], ["X", XMD]);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const html = fs.readFileSync(path.join(b.dist, "x/index.html"), "utf8");
  assert.ok(html.includes(`href="${BASE}/reference/"`) || html.includes(`href=${BASE}/reference/`), "Reference link prefixed with the base");
});
