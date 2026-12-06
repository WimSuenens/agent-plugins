// Independent model of the page tree (contracts/188-page-tree.md sections 1 and 2) for the acceptance suite, and the
// per-page check of a built page against it. It reads only the data file (apps/site/src/data/pages.mjs, "data only"),
// never the application's own derivation code. Not a test file: the runner glob is tests/site/*.test.mjs.
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { BASE, SITE, htmlFiles, routeOf, serve, readPage } from "./lib.mjs";

export async function loadEntries(siteDir = SITE) {
  const m = await import(`${pathToFileURL(path.join(siteDir, "src/data/pages.mjs")).href}?q=${Math.random()}`);
  return m.pages;
}

export function oracle(entries, base = BASE) {
  const by = new Map(entries.map((e) => [e.slug, e]));
  const exists = (s, l) => Boolean(by.get(s)?.title?.[l]);
  const href = (s, l) => `${base}/${l === "nl" ? "nl/" : ""}${s ? `${s}/` : ""}`;
  const label = (s, l) => by.get(s).title[l];
  const heading = (s, l) => by.get(s).heading?.[l] ?? label(s, l);
  const children = (s) => entries.filter((e) => e.parent === s && e.slug !== "");
  const crumb = (s, l) => {
    const chain = [];
    for (let c = s; c !== null && c !== undefined; c = by.get(c).parent) chain.unshift(c);
    return chain.map((x) => ({ slug: x, label: label(x, l), href: href(x, l) }));
  };
  // Contract 436-starlight-shell section 5: Home first, then its children in tree order; a page with children is a group
  // labelled with its title, holding the page's own link first and then its children.
  const tree = (l) => {
    const row = (s, group) => ({ slug: s, label: label(s, l), href: href(s, l), group });
    const rows = [row("", null)];
    const walk = (s, group) => {
      const kids = children(s);
      if (!kids.length) { rows.push(row(s, group)); return; }
      rows.push(row(s, label(s, l)));
      for (const c of kids) walk(c.slug, label(s, l));
    };
    for (const c of children("")) walk(c.slug, null);
    return rows;
  };
  const seeAlso = (s, l) => (by.get(s).seeAlso ?? []).filter((x) => exists(x, l)).map((x) => ({ slug: x, label: label(x, l), href: href(x, l) }));
  const pages = [];
  for (const e of entries) for (const l of ["en", "nl"]) if (exists(e.slug, l)) pages.push({ slug: e.slug, lang: l, route: href(e.slug, l) });
  const drafts = () => pages.filter((p) => p.lang === "nl" && by.get(p.slug).review?.nl !== "reviewed").map((p) => p.route).sort();
  const isDraft = (s) => by.get(s).review?.nl !== "reviewed";
  return { by, exists, href, label, heading, crumb, tree, seeAlso, pages, drafts, isDraft, home: (l) => href("", l) };
}

export const pageOfRoute = (route, base = BASE) => {
  let p = route.slice(base.length + 1);
  const lang = p === "nl/" || p.startsWith("nl/") ? "nl" : "en";
  if (lang === "nl") p = p.slice(3);
  return { lang, slug: p.replace(/\/$/, "") };
};

const SHELL = {
  en: { skip: "Skip to content", toc: "On this page", footer: "Generated from the plugin files in the repository." },
  nl: { skip: "Naar de inhoud", toc: "Op deze pagina", footer: "Gegenereerd uit de pluginbestanden in de repository." },
};

// Checks one page read with readPage() against the model: the page tree (188) and the shell hooks (436 sections 4 and 5).
export function checkPage(d, route, o) {
  const { lang, slug } = pageOfRoute(route);
  const at = (what) => `${route}: ${what}`;
  assert.equal(d.status, 200, at("status"));
  assert.equal(d.lang, lang, at("html lang"));
  assert.equal(d.look, "g", at("html data-look"));
  assert.deepEqual(d.h1, [o.heading(slug, lang)], at("one h1 from the page tree"));
  assert.equal(d.h1Id, "_top", at("the h1 id"));
  assert.equal(d.title, slug === "" ? `Agent plugins - ${o.label(slug, lang)}` : `${o.heading(slug, lang)} - Agent plugins`, at("title element"));

  // navigation tree = model.tree(lang), groups included
  const want = o.tree(lang);
  assert.deepEqual(d.treeLinks.map((a) => [a.text, a.href, a.group]), want.map((r) => [r.label, r.href, r.group]), at("navigation tree"));
  for (const a of d.treeLinks) assert.ok(a.lang === null || a.lang === lang, at(`${a.text}: no misdeclared lang ${a.lang}`));
  assert.deepEqual(d.treeCurrent, [o.label(slug, lang)], at("exactly one aria-current=page in the tree"));
  assert.equal(d.treeLinks.find((a) => a.current === "page")?.href, route, at("the current tree entry is this page"));

  // landmarks and source order
  for (const h of ["site", "language", "pages", "breadcrumb"]) assert.equal(d.hasNav[h], 1, at(`nav[data-nav=${h}] occurs once`));
  assert.equal(d.mains, 1, at("one main"));
  assert.equal(d.bodies, 1, at("one [data-page-body]"));
  const names = d.navs.map((n) => (n.name ?? "").toLowerCase());
  assert.ok(names.every(Boolean), at(`every nav has a name: ${names}`));
  assert.equal(new Set(names).size, names.length, at(`nav names are distinct: ${names}`));
  const hasH2 = d.headings.some((h) => h.level === 2);
  assert.deepEqual(d.order, ["skip", "topbar", "tree", "main", ...(hasH2 ? ["contents"] : [])], at("source order: skip link, top bar, tree, main, On this page"));
  assert.equal(d.mainContains.tree, false, at("tree outside main"));
  assert.equal(d.mainContains.contents, false, at("the contents nav is outside main"));
  assert.equal(d.mainContains.crumb, true, at("breadcrumb inside main"));
  assert.equal(d.strayMainSections, 0, at("no shell section element inside main"));
  assert.deepEqual(d.siteLinks.map((l) => [l.text, l.href]), [["Agent plugins", o.home(lang)]], at("the site nav holds the brand only"));

  // order inside main, previous and next, footer line
  const seq = o.tree(lang).map((r) => r.href);
  const i = seq.indexOf(route);
  const prev = i > 0 ? seq[i - 1] : null, next = i < seq.length - 1 ? seq[i + 1] : null;
  assert.equal(d.prev, prev, at("previous link"));
  assert.equal(d.next, next, at("next link"));
  const draft = lang === "nl" && o.isDraft(slug);
  const sa = o.seeAlso(slug, lang);
  assert.deepEqual(d.mainSeq, ["breadcrumb", ...(draft ? ["draft"] : []), "h1", "body", ...(sa.length ? ["see-also"] : []), ...(prev ? ["prev"] : []), ...(next ? ["next"] : []), "footer"], at("order inside main"));
  assert.equal(d.footer, SHELL[lang].footer, at("footer line"));

  // breadcrumb
  const trail = o.crumb(slug, lang);
  assert.deepEqual(d.crumbItems.map((i) => i.own), trail.map((t) => t.label), at("breadcrumb labels"));
  trail.forEach((t, i) => {
    const it = d.crumbItems[i];
    if (i < trail.length - 1) { assert.equal(it.a?.href, t.href, at(`breadcrumb link ${t.label}`)); assert.equal(it.current, null, at("ancestor not current")); }
    else { assert.equal(it.a, null, at("last breadcrumb item is plain text")); assert.equal(it.current, "page", at("last breadcrumb item is current")); }
  });

  // "On this page": the nav after main and its narrow-screen disclosure
  const ids = d.headings.map((h) => h.id);
  assert.ok(ids.every(Boolean) && new Set(ids).size === ids.length, at("every h2/h3 has a unique id"));
  if (!hasH2) {
    assert.equal(d.hasNav.contents, 0, at("no contents list without an h2"));
    assert.equal(d.toc.length, 0, at("no contents disclosure without an h2"));
  } else {
    assert.equal(d.hasNav.contents, 1, at("contents list present"));
    assert.equal(d.navs.find((n) => n.hook === "contents").name, SHELL[lang].toc, at("contents nav name"));
    let seenH2 = false;
    const exp = d.headings.map((h) => { if (h.level === 2) seenH2 = true; return [h.text, `#${h.id}`, h.level === 2 || !seenH2 ? 1 : 2]; });
    assert.deepEqual(d.contentsItems.map((i) => [i.a?.text, i.a?.href, i.depth]), exp, at("contents list = the h2/h3 of main, in order, h3 nested"));
    assert.deepEqual(d.toc, [{ open: false, summary: SHELL[lang].toc, hrefs: exp.map((e) => e[1]), isNav: false, inMain: true, afterH1: true, beforeFirstH2: true }], at("details[data-toc]"));
  }

  // see-also
  if (sa.length === 0) assert.equal(d.hasNav["see-also"], 0, at("no empty see-also"));
  else {
    assert.equal(d.hasNav["see-also"], 1, at("see-also present"));
    assert.deepEqual(d.seeAlsoItems.map((i) => [i.a?.text, i.a?.href]), sa.map((x) => [x.label, x.href]), at("see-also from the page tree"));
  }

  // language pair: the same slug in each language
  assert.deepEqual(d.switcher.map((s) => [s.dataLang, s.text, s.href, s.hreflang, s.lang, s.current]),
    [["en", "EN English", o.href(slug, "en"), "en", "en", lang === "en" ? "true" : null], ["nl", "NL Nederlands", o.href(slug, "nl"), "nl", "nl", lang === "nl" ? "true" : null]], at("language pair"));
  const alt = new Map(d.alternates.map(([l, h]) => [l, h]));
  assert.ok(alt.get("en")?.endsWith(o.href(slug, "en")) && alt.get("nl")?.endsWith(o.href(slug, "nl")), at("alternates"));
  assert.deepEqual(d.topLinks.map((l) => l.href), [o.home(lang), o.href(slug, "en"), o.href(slug, "nl"), "https://github.com/WimSuenens/agent-plugins"], at("top bar links: brand, language pair, GitHub; no Reference link"));

  assert.equal(d.draftNotices.length, draft ? 1 : 0, at(`draft notice ${draft ? "shown" : "absent"}`));
}

// Reads and checks every page of a build against the model of its page tree. Returns the pages read, by route.
export async function verifyBuild(browser, dist, o, { checks = true } = {}) {
  const srv = await serve(dist);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const files = htmlFiles(dist);
    assert.deepEqual(files.map((f) => routeOf(f)).sort(), o.pages.map((p) => p.route).sort(), "the built pages are exactly the pages of the page tree");
    const pages = {};
    for (const f of files) {
      const route = routeOf(f);
      pages[route] = await readPage(ctx, srv.origin, route);
      if (checks) checkPage(pages[route], route, o);
    }
    return pages;
  } finally { await ctx.close(); await srv.close(); }
}
