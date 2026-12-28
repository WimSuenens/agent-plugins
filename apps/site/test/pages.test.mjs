import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadPages, layoutFaults, headingIdFaults, slugOfHeading, sidebarOf } from "../src/lib/pages.mjs";
import { rehypePage, tokensOfLine, codeFigure, loopFigure } from "../src/lib/rehypePage.mjs";
import { markContent, splitAfterLede } from "../src/lib/contentHtml.mjs";

const content = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pages-unit-"));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
};
const home = { slug: "", parent: null, title: { en: "Home", nl: "Thuis" }, source: "component", component: "home", seeAlso: ["a", "ref"] };
const a = { slug: "a", parent: "", title: { en: "A", nl: "Aa" }, source: "markdown", seeAlso: ["ref", ""], review: { nl: "draft" } };
const ref = { slug: "ref", parent: "", title: { en: "Ref", nl: "Naslag" }, source: "component", component: "reference" };
const sub = { slug: "sub", parent: "ref", title: { en: "Sub", nl: "Onder" }, source: "component", component: "reference" };
const md = (title, body = "## One\n") => `---\ntitle: ${title}\n---\n\n${body}`;
const files = (en = md("A"), nl = md("Aa"), more = {}) => ({ "a.md": en, "nl/a.md": nl, ...more });
const load = (entries, f = files()) => loadPages(entries, { contentDir: content(f), base: "/b" });

test("derives urls, breadcrumb and see-also from the entries", () => {
  const m = load([home, a, ref]);
  assert.equal(m.href("", "nl"), "/b/nl/");
  assert.equal(m.href("a", "en"), "/b/a/");
  assert.deepEqual(m.routes(), ["", "a", "ref"]);
  assert.deepEqual(m.breadcrumb("a", "nl").map((c) => c.label), ["Thuis", "Aa"]);
  assert.deepEqual(m.seeAlso("a", "nl").map((c) => c.href), ["/b/nl/ref/", "/b/nl/"]);
});

test("the sidebar: Home, its children, and a page with children as a group holding its own link first", () => {
  assert.deepEqual(sidebarOf([home, a, ref, sub]), [
    { label: "Home", translations: { nl: "Thuis" }, link: "/" },
    { label: "A", translations: { nl: "Aa" }, link: "/a/" },
    { label: "Ref", translations: { nl: "Naslag" }, items: [
      { label: "Ref", translations: { nl: "Naslag" }, link: "/ref/" },
      { label: "Sub", translations: { nl: "Onder" }, link: "/sub/" },
    ] },
  ]);
});

test("drafts: a Dutch page is a draft unless reviewed", () => {
  const done = (e) => ({ ...e, review: { nl: "reviewed" } });
  assert.deepEqual(load([home, a, ref]).drafts(), ["/b/nl/", "/b/nl/a/", "/b/nl/ref/"]);
  assert.equal(load([done(home), done(a), done(ref)]).draftLine(), "pages: dutch drafts: none");
});

test("faults name the entry or the file", () => {
  assert.throws(() => load([home, a, a, ref]), /pages: a: duplicate slug/);
  assert.throws(() => load([home, a, { ...ref, title: { en: "Ref" } }]), /pages: ref: missing Dutch title/);
  assert.throws(() => load([home, { ...a, parent: "zz" }, ref]), /pages: a: parent "zz" does not exist/);
  assert.throws(() => load([home, { ...a, seeAlso: ["zz"] }, ref]), /pages: a: see-also "zz" does not exist/);
  assert.throws(() => load([home, { ...a, slug: "nl" }, ref]), /reserved slug/);
  assert.throws(() => load([home, a, ref], { "a.md": md("A") }), /missing content file src\/content\/docs\/nl\/a\.md/);
  for (const extra of ["z.md", "a.mdx", "en/deeper/z.md"]) {
    assert.throws(() => load([home, a, ref], files(md("A"), md("Aa"), { [extra]: md("Z") })), new RegExp(`content file src/content/docs/${extra} has no page tree entry`));
  }
  assert.throws(() => load([home, a, ref], files(md("B"))), /pages: src\/content\/docs\/a\.md: title does not match the page tree/);
  assert.throws(() => load([home, a, ref], files("---\ntitle: A\nsidebar: x\n---\n")), /src\/content\/docs\/a\.md: front matter key "sidebar" is not allowed/);
});

test("content faults name the file; code is exempt", () => {
  assert.throws(() => load([home, a, ref], files(md("A", "# T\n"))), /src\/content\/docs\/a\.md: holds a level-1 heading/);
  assert.throws(() => load([home, a, ref], files(md("A", "[x](/nope/)\n"))), /body link "\/nope\/"/);
  assert.deepEqual(layoutFaults("```\n<div style=\"color:#fff\">\n```\nand `class=x`\n[l](#abc)\n"), []);
  assert.deepEqual(layoutFaults("<p style=\"x\">"), ["holds a style attribute"]);
});

test("a command line splits into command, arguments and quoted strings", () => {
  assert.deepEqual(tokensOfLine('/factory:run "an idea"'), [["cmd", "/factory:run"], [null, " "], ["str", '"an idea"']]);
  assert.deepEqual(tokensOfLine("claude plugin install x@y"), [["cmd", "claude plugin install"], [null, " "], ["arg", "x@y"]]);
});

test("a fenced block becomes a labelled figure whose pre holds exactly the fenced text", () => {
  const textOf = (n) => (n.type === "text" ? n.value : n.children.map(textOf).join(""));
  const [caption, pre] = codeFigure("/plugin add x\n\n/more\n", "nl").children;
  assert.equal(textOf(caption.children[0]), "Claude Code-sessie");
  assert.equal(textOf(pre), "/plugin add x\n\n/more");
});

test("a loop block becomes a figure of four steps: drawings hidden from readers, the meaning in text", () => {
  const textOf = (n) => (n.type === "text" ? n.value : n.children.map(textOf).join(""));
  const fig = loopFigure("Slice | one\nBoard | two\nHansei | three\nA3 | four\n", "en");
  assert.equal(fig.tagName, "figure");
  assert.equal(textOf(fig.children[0]), "The Lean loop");
  const items = fig.children[1].children;
  assert.deepEqual(items.map((li) => [textOf(li.children[1]), textOf(li.children[2])]), [["Slice", "one"], ["Board", "two"], ["Hansei", "three"], ["A3", "four"]]);
  assert.deepEqual(items.map((li) => li.children[0].properties["aria-hidden"]), ["true", "true", "true", "true"]);
  assert.equal(textOf(loopFigure("A | b\nC | d\nE | f\nG | h", "nl").children[0]), "De Lean-lus");
  for (const bad of ["A | b", "A | b\nC | d\nE | f\nG", "A | b\nC | d\nE | f\n | h"]) assert.throws(() => loopFigure(bad, "en"), /a loop block holds 4 lines/);
});

test("marked content: lede, numbered steps and the last paragraph of the last step", () => {
  assert.equal(markContent("<p>a</p><p>b</p>"), "<p data-lede>a</p><p>b</p>");
  assert.equal(
    markContent('<p>a</p><h2 id="x">X</h2><p>b</p><h2 id="y">Y</h2><p>c</p><pre></pre><p>d</p>', { steps: true, word: "stap" }),
    '<p data-lede>a</p><ol data-steps><li><p data-step>stap 1/2</p><h2 id="x">X</h2><p>b</p></li><li><p data-step>stap 2/2</p><h2 id="y">Y</h2><p>c</p><pre></pre><p data-your-turn>d</p></li></ol>',
  );
});

test("the page body splits right after its lede, for the narrow-screen \"On this page\"", () => {
  assert.deepEqual(splitAfterLede('<p class="lede" data-lede>a</p>\n<p>b</p>'), ['<p class="lede" data-lede>a</p>', "\n<p>b</p>"]);
  assert.deepEqual(splitAfterLede("<h2>x</h2><p>b</p>"), ["", "<h2>x</h2><p>b</p>"]);
  // A page that opens with a section: its first paragraph is the lede, but the disclosure stays above the heading.
  assert.deepEqual(splitAfterLede('<h2 id="x">X</h2><p data-lede>a</p>'), ["", '<h2 id="x">X</h2><p data-lede>a</p>']);
});

test("\"your turn\" marks a paragraph, never a code block or a drawing after it", () => {
  assert.equal(
    markContent('<p>a</p><h2>X</h2><p>b</p><figure><svg><path d="M0"></path></svg><pre></pre></figure>', { steps: true }),
    '<p data-lede>a</p><ol data-steps><li><p data-step>step 1/1</p><h2>X</h2><p data-your-turn>b</p><figure><svg><path d="M0"></path></svg><pre></pre></figure></li></ol>',
  );
});

test("heading ids", () => {
  assert.equal(slugOfHeading("Set up your repository, once"), "set-up-your-repository-once");
  assert.deepEqual(headingIdFaults(["a", "b", "a", "a"]), ["a"]);
});

test("the hast step prefixes site-root links", () => {
  const calls = [];
  const ctx = { setProperty: (n, k, v) => calls.push([n.tagName, k, v]) };
  const { element } = rehypePage({ base: "/b/" });
  for (const href of ["/x/", "https://e.org/", "#h"]) element.visit({ tagName: "a", properties: { href } }, ctx);
  assert.deepEqual(calls, [["a", "href", "/b/x/"]]);
});

test("the real page tree: every page has both languages, Reference groups Skills, Agents, Hooks and Manifests, all Dutch drafts", async () => {
  const { pages } = await import("../src/data/pages.mjs");
  const m = loadPages(pages, { base: "/b", componentKeys: ["home", "reference", "skills", "agents", "hooks", "manifests"] });
  const group = sidebarOf(pages).find((i) => i.items);
  assert.deepEqual([group.label, group.translations.nl, group.items.map((i) => i.link)], ["Reference", "Naslag", ["/reference/", "/skills/", "/agents/", "/hooks/", "/manifests/"]]);
  assert.deepEqual(m.breadcrumb("skills", "nl").map((c) => c.label), ["Thuis", "Naslag", "Vaardigheden"]);
  assert.equal(m.drafts().length, pages.length);
});
