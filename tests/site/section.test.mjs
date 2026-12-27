// Slice 225, sections C and E (AC-9 to AC-13, AC-18): the Reference section in the wiki shell, extended by #494 with Hooks and Manifests
// (Skills, Agents, Hooks, Manifests under Reference). AC-16 is a11y.test.mjs (the real `npm run build` checks every page); AC-17 and the content of the pages are agents.test.mjs and reference.test.mjs.
// The independent page-tree model (oracle.mjs) checks every page against pages.mjs; this file adds pinned facts the model cannot
// check about itself (order, parents, Dutch labels), the overview markup and the drafts line. Slice 436 moved the shell to
// Starlight: the tree groups Reference with Skills and Agents, and the top bar has no Reference link.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { BASE, realBuild, realBuildResult, htmlFiles, serve, launch, readPage, siteCopy, editIn, buildCopy } from "./lib.mjs";
import { loadEntries, oracle, verifyBuild as verifyBuildIn } from "./oracle.mjs";
import { expectedCounts } from "./oracle-agents.mjs";

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

// ---------- AC-10, AC-12, AC-13: the page tree data, pinned independently of the model ----------
test("AC-10/12/13 page tree data: Reference translated, no alsoListedIn, Skills, Agents, Hooks and Manifests children of Reference in that order, their Dutch pages drafts", async () => {
  const entries = await loadEntries();
  const by = Object.fromEntries(entries.map((e) => [e.slug, e]));
  assert.equal(by.reference.title.nl, "Naslag", "decided: the Dutch title is Naslag");
  assert.equal(by.reference.alsoListedIn, undefined, "Reference no longer lists itself in Dutch through alsoListedIn");
  assert.equal(by.reference.parent, "");
  for (const s of ["skills", "agents", "hooks", "manifests"]) {
    assert.equal(by[s].parent, "reference", `${s} nests under Reference`);
    assert.ok(by[s].title.en && by[s].title.nl, `${s} has both titles`);
    assert.equal(by[s].source, "component");
  }
  assert.equal(by.skills.title.en, "Skills"); assert.equal(by.agents.title.en, "Agents");
  assert.deepEqual([by.hooks.title, by.manifests.title], [{ en: "Hooks", nl: "Hooks" }, { en: "Manifests", nl: "Manifesten" }], "494: the titles of the new pages");
  const at = (x) => entries.findIndex((e) => e.slug === x);
  assert.ok(at("skills") < at("agents") && at("agents") < at("hooks") && at("hooks") < at("manifests"), "Skills, Agents, Hooks, Manifests in that order in the array, so the tree lists them in that order");
  for (const s of ["reference", "skills", "agents", "hooks", "manifests"]) assert.equal(by[s].review?.nl, "draft", `${s}: the Dutch page ships as a draft`);
  assert.deepEqual(by.hooks.seeAlso, ["manifests", "reference"], "Hooks shows Manifests and Reference");
  assert.deepEqual(by.manifests.seeAlso, ["hooks", "reference"], "Manifests shows Hooks and Reference");
  assert.deepEqual(entries.filter((e) => e.slug).map((e) => e.slug).sort(), ["agents", "branding", "design", "getting-started", "hooks", "how-the-factory-works", "manifests", "reference", "skills", "toolkit-and-discover", "wayfinding"]);
});

// ---------- every page of the build against the model (AC-10, AC-11 see-also, AC-12, AC-13, AC-18) ----------
test("AC-10/11/12/13/18 every built page agrees with the page tree: tree, breadcrumb, contents, see-also, switcher, drafts", async () => {
  const dist = realBuild();
  const o = oracle(await loadEntries());
  await verifyBuildIn(browser, dist, o);
});

async function readAll(dist, routes) {
  const srv = await serve(dist);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try { const out = {}; for (const r of routes) out[r] = await readPage(ctx, srv.origin, r); return out; } finally { await ctx.close(); await srv.close(); }
}

test("AC-10 explicit: Reference is a group holding Reference, Skills, Agents, Hooks and Manifests; breadcrumbs and current entries per language", async () => {
  const dist = realBuild();
  const want = { en: { home: "Home", start: "Getting started", brand: "Branding", how: "How the factory works", way: "Wayfinding", design: "Design", toolkit: "Toolkit and Discover", ref: "Reference", skills: "Skills", agents: "Agents", hooks: "Hooks", manifests: "Manifests", pre: "" }, nl: { home: "Thuis", start: "Aan de slag", brand: "Branding", how: "Zo werkt de fabriek", way: "De weg vinden", design: "Ontwerp", toolkit: "Toolkit en Discover", ref: "Naslag", skills: "Vaardigheden", agents: "Agenten", hooks: "Hooks", manifests: "Manifesten", pre: "nl/" } };
  const pages = await readAll(dist, ["", "nl/"].flatMap((p) => ["reference/", "skills/", "agents/", "hooks/", "manifests/"].map((s) => `${BASE}/${p}${s}`)));
  for (const [route, d] of Object.entries(pages)) {
    const l = route.startsWith(`${BASE}/nl/`) ? "nl" : "en", w = want[l];
    const slug = route.replace(`${BASE}/${w.pre}`, "").replace(/\/$/, "");
    assert.equal(d.lang, l);
    const at = (s) => `${BASE}/${w.pre}${s}`;
    assert.deepEqual(d.treeLinks.map((a) => [a.text, a.href, a.group]), [
      [w.home, at(""), null], [w.start, at("getting-started/"), null], [w.brand, at("branding/"), null],
      [w.how, at("how-the-factory-works/"), null], [w.way, at("wayfinding/"), null], [w.design, at("design/"), null], [w.toolkit, at("toolkit-and-discover/"), null],
      [w.ref, at("reference/"), w.ref], [w.skills, at("skills/"), w.ref], [w.agents, at("agents/"), w.ref], [w.hooks, at("hooks/"), w.ref], [w.manifests, at("manifests/"), w.ref],
    ], `${route}: the tree`);
    assert.ok(d.treeLinks.every((a) => a.hreflang === null && a.lang === null), `${route}: no tree link is marked as foreign (no lang or hreflang)`);
    assert.deepEqual(d.treeCurrent, [{ reference: w.ref, skills: w.skills, agents: w.agents, hooks: w.hooks, manifests: w.manifests }[slug]], `${route}: aria-current on exactly the page read`);
    assert.deepEqual(d.crumbItems.map((i) => i.own), slug === "reference" ? [w.home, w.ref] : [w.home, w.ref, w[slug]], `${route}: breadcrumb`);
    if (slug !== "reference") assert.equal(d.crumbItems[1].a.href, `${BASE}/${w.pre}reference/`, `${route}: the Reference crumb is a link in this language`);
    assert.equal(d.crumbItems[0].a.href, `${BASE}/${w.pre}`);
    const other = l === "en" ? "nl/" : "";
    assert.equal(d.switcher.find((s) => s.dataLang !== l).href, `${BASE}/${other}${slug}/`, `${route}: the switcher goes to the same slug in the other language`);
    assert.deepEqual(d.h1.length, 1);
  }
});

// ---------- AC-11: the overview ----------
async function readOverview(dist, route) {
  const srv = await serve(dist);
  const ctx = await browser.newContext();
  try {
    const page = await ctx.newPage();
    await page.goto(srv.origin + route);
    return await page.evaluate(() => {
      const main = document.querySelector("main [data-page-body]");
      const own = [...main.querySelectorAll("*")].filter((e) => !e.closest("nav") && !e.closest("details[data-toc]"));
      // walk the page body in document order and attribute links, counts and paragraphs to the current h2
      const secs = []; let cur = { id: "(intro)", links: [], counts: [], paras: [], h2: null };
      secs.push(cur);
      for (const e of own) {
        if (e.tagName === "H2") { cur = { id: e.id, links: [], counts: [], paras: [], h2: e.textContent.trim() }; secs.push(cur); }
        else if (e.tagName === "A") cur.links.push({ href: e.getAttribute("href"), lang: e.getAttribute("lang"), hreflang: e.getAttribute("hreflang"), text: e.textContent.trim() });
        else if (e.hasAttribute("data-count")) cur.counts.push(e.dataset.count);
        else if (e.tagName === "P" && !e.querySelector("p")) cur.paras.push(e.textContent.trim());
      }
      return { secs, hasScripts: main.querySelectorAll("script").length, counts: Object.fromEntries([...main.querySelectorAll("[data-count]")].map((e) => [e.dataset.count, e.textContent])) };
    });
  } finally { await ctx.close(); await srv.close(); }
}

for (const [lang, pre, h2] of [["en", "", { skills: "Skills", agents: "Agents", hooks: "Hooks", manifests: "Manifests" }], ["nl", "nl/", { skills: "Vaardigheden", agents: "Agenten", hooks: "Hooks", manifests: "Manifesten" }]]) {
  test(`AC-11 the ${lang} Reference overview: an intro, then a Skills, an Agents, a Hooks and a Manifests section in that order, each with a one-line description, a link to its own-language page and its derived counts`, async () => {
    const dist = realBuild();
    const ov = await readOverview(dist, `${BASE}/${pre}reference/`);
    assert.deepEqual(ov.secs.map((s) => s.id), ["(intro)", "skills", "agents", "hooks", "manifests"], "intro, then the four sections");
    assert.ok(ov.secs[0].paras.some((p) => p.length > 20), "an intro paragraph");
    const exp = expectedCounts();
    for (const [id, link, names] of [["skills", `${BASE}/${pre}skills/`, ["skills", "skill-plugins"]], ["agents", `${BASE}/${pre}agents/`, ["agents", "agent-plugins"]], ["hooks", `${BASE}/${pre}hooks/`, ["hooks", "hook-plugins"]], ["manifests", `${BASE}/${pre}manifests/`, ["plugins"]]]) {
      const s = ov.secs.find((x) => x.id === id);
      assert.equal(s.h2, h2[id]);
      assert.deepEqual(s.links.map((l) => l.href), [link], `${id}: one link, to the page of this language`);
      assert.ok(s.links[0].lang === null && s.links[0].hreflang === null, `${id}: no lang or hreflang attribute on the link`);
      assert.ok(s.paras.some((p) => p.length > 5), `${id}: a description`);
      assert.deepEqual([...s.counts].sort(), [...names].sort(), `${id}: its own derived counts, in its own section`);
    }
    for (const n of ["skills", "skill-plugins", "agents", "agent-plugins", "hooks", "hook-plugins", "plugins"]) assert.equal(Number(ov.counts[n]), exp[n], `${n}`);
    assert.ok(!ov.secs.some((s) => s.links.some((l) => /#/.test(l.href))), "the overview links to pages, not anchors");
  });
}

// ---------- AC-12: the drafts line and the one edit that removes a draft ----------
test("AC-12 the build's single drafts line names the new Dutch pages (Reference, Skills, Agents, Hooks, Manifests), in the line's old form", () => {
  const { out } = realBuildResult();
  const lines = out.split("\n").filter((l) => l.includes("pages: dutch drafts:"));
  assert.equal(lines.length, 1);
  const list = lines[0].slice(lines[0].indexOf("pages: dutch drafts:") + "pages: dutch drafts:".length).trim().split(/\s+/);
  for (const r of ["reference", "skills", "agents", "hooks", "manifests"]) assert.ok(list.includes(`${BASE}/nl/${r}/`), `${r} is listed`);
  assert.ok(list.includes(`${BASE}/nl/`) && list.includes(`${BASE}/nl/getting-started/`), "the earlier drafts are still listed");
  assert.deepEqual(list, [...list].sort(), "sorted, as before");
  assert.ok(list.every((h) => h.startsWith(`${BASE}/nl/`)));
});

test("AC-12 each Dutch section page shows the draft notice and the English ones do not", async () => {
  const dist = realBuild();
  const pages = await readAll(dist, ["", "nl/"].flatMap((p) => ["reference/", "skills/", "agents/", "hooks/", "manifests/"].map((s) => `${BASE}/${p}${s}`)));
  for (const [route, d] of Object.entries(pages)) assert.equal(d.draftNotices.length, route.startsWith(`${BASE}/nl/`) ? 1 : 0, route);
});

test("AC-12 setting one page's review to reviewed is the one edit that removes it from the line and its notice", async () => {
  const copy = siteCopy();
  editIn(copy, "src/data/pages.mjs", (t) => `${t}\npages.find((p) => p.slug === "agents").review = { nl: "reviewed" };\n`);
  const b = buildCopy(copy);
  assert.equal(b.status, 0, b.out.slice(-1500));
  const line = b.out.split("\n").find((l) => l.includes("pages: dutch drafts:")) ?? "";
  assert.ok(!line.includes(`${BASE}/nl/agents/`), line);
  assert.ok(line.includes(`${BASE}/nl/skills/`) && line.includes(`${BASE}/nl/reference/`), line);
  const pages = await readAll(b.dist, [`${BASE}/nl/agents/`, `${BASE}/nl/skills/`]);
  assert.equal(pages[`${BASE}/nl/agents/`].draftNotices.length, 0);
  assert.equal(pages[`${BASE}/nl/skills/`].draftNotices.length, 1);
});

// ---------- AC-13: Dutch pages exist and are navigable ----------
test("AC-13 the Dutch Reference, Skills, Agents, Hooks and Manifests pages exist with lang nl; the Dutch Home's body link and the English switchers reach them", async () => {
  const dist = realBuild();
  const files = htmlFiles(dist);
  for (const s of ["reference", "skills", "agents", "hooks", "manifests"]) assert.ok(files.includes(`nl/${s}/index.html`) && files.includes(`${s}/index.html`), s);
  const pages = await readAll(dist, [`${BASE}/nl/`, `${BASE}/nl/reference/`, `${BASE}/nl/skills/`, `${BASE}/nl/agents/`, `${BASE}/nl/hooks/`, `${BASE}/nl/manifests/`, `${BASE}/reference/`, `${BASE}/skills/`, `${BASE}/agents/`, `${BASE}/hooks/`, `${BASE}/manifests/`]);
  for (const s of ["reference", "skills", "agents", "hooks", "manifests"]) {
    assert.equal(pages[`${BASE}/nl/${s}/`].lang, "nl");
    assert.equal(pages[`${BASE}/${s}/`].switcher.find((x) => x.dataLang === "nl").href, `${BASE}/nl/${s}/`);
  }
  const homeLink = pages[`${BASE}/nl/`].mainLinks.find((h) => /reference\/$/.test(h));
  assert.equal(homeLink, `${BASE}/nl/reference/`, "the Dutch Home's Reference link goes to the Dutch Reference page");
  for (const d of Object.values(pages).filter((x) => x.lang === "nl")) assert.ok(!d.treeLinks.some((a) => a.hreflang === "en"), "no English link in the Dutch tree");
});
