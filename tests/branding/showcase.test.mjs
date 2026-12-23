// check-showcase.mjs and the example presentation. Run from the repo root: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkShowcase, visibleText } from "../../plugins/branding/scripts/check-showcase.mjs";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { addLayer } from "../../plugins/branding/scripts/feedback.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const brand = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const source = fs.readFileSync(path.join(here, "../../plugins/branding/skills/showcase/references/example-presentation.html"), "utf8");
const example = addLayer(source, parseBrand(brand).brand).html;

test("the example presentation passes every check against the fixture", () => {
  assert.deepEqual(checkShowcase(example, brand), []);
});

test("the example carries all 19 decisions in the sign-off list", () => {
  const items = example.match(/<li><span class="d">D\d+<\/span><span class="sec">/g) || [];
  assert.equal(items.length, 19);
});

test("a wrong lang attribute is found", () => {
  assert.deepEqual(checkShowcase(example.replace('<html lang="en">', '<html lang="nl">'), brand), ['lang is "nl" but brand.md says language "en"']);
  assert.deepEqual(checkShowcase(example.replace('<html lang="en">', "<html>"), brand), ["the <html> element has no lang attribute"]);
});

test("a CSS rule that takes a data-d span as a direct child is found, because the layer wraps it", () => {
  const bad = example.replace("</style>", ".slide > [data-d] { display: grid; }\n</style>");
  assert.notEqual(bad, example);
  const problems = checkShowcase(bad, brand);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /data-d span as a direct child/);
  assert.deepEqual(checkShowcase(example.replace("</style>", ".slide [data-d] { color: inherit; }\n</style>"), brand), []);
});

test("a logo <svg> without a viewBox, or a <use> without width and height, is found", () => {
  const noBox = example.replace('<svg class="logo" viewBox="0 0 420 96" role="img" aria-label="Copperwire">', '<svg class="logo" role="img" aria-label="Copperwire">');
  assert.notEqual(noBox, example);
  assert.ok(checkShowcase(noBox, brand).some((p) => /has no viewBox/.test(p)));
  const noSize = example.replace('<use href="#logo" width="420" height="96"/>', '<use href="#logo"/>');
  assert.notEqual(noSize, example);
  assert.ok(checkShowcase(noSize, brand).some((p) => /no width and height/.test(p)));
});

test("a missing viewport tag and a missing print rule are found", () => {
  assert.deepEqual(checkShowcase(example.replace(/<meta name="viewport"[^>]*>/, ""), brand), ["there is no viewport meta tag"]);
  assert.deepEqual(checkShowcase(example.replace("@media print", "@media screen"), brand), ["there is no @media print rule"]);
});

test("an external resource is found in src, href, url() and @import", () => {
  for (const bad of ['<img src="https://cdn.example.com/a.png">', '<link rel="stylesheet" href="//fonts.example.com/x.css">', "<style>a{background:url(https://x.example/y.png)}</style>", '<style>@import "https://x.example/y.css";</style>']) {
    const problems = checkShowcase(example.replace("</body>", bad + "</body>"), brand);
    assert.equal(problems.length, 1, bad);
    assert.match(problems[0], /^external resource/);
  }
});

test("a link inside the page and a data: URI are not external", () => {
  const ok = example.replace("</body>", '<a href="#s1">top</a><img src="data:image/gif;base64,R0lGOD">' + "</body>");
  assert.deepEqual(checkShowcase(ok, brand), []);
});

test("a decision missing or reworded is found by its number", () => {
  const changed = example.replaceAll("Not for: racing cyclists who choose parts by weight.", "Not for racers.");
  assert.ok(checkShowcase(changed, brand).includes("D4 does not appear verbatim"));
});

test("the logo must be inline and carry the logo_status of brand.md", () => {
  assert.deepEqual(checkShowcase(example.replace('data-logo-status="concept"', 'data-logo-status="final"'), brand), ['data-logo-status is "final" but brand.md says "concept"']);
  assert.deepEqual(checkShowcase(example.replaceAll("data-logo-status", "data-x"), brand), ["no element carries data-logo-status"]);
});

test("a brand.md with a format error is reported, not checked", () => {
  const problems = checkShowcase(example, brand.replace("## Naming\n", ""));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^brand\.md line 1: heading "## Naming" is missing/);
});

test("visibleText decodes entities and ignores script, style and tags", () => {
  assert.equal(visibleText("<style>x{}</style><p>a &amp; b&nbsp;<b>c</b> &#8364; 5</p><script>var s='x'</script>"), "a & b c € 5");
});

test("a presentation without the feedback layer, or with one older than brand.md, is found", () => {
  assert.deepEqual(checkShowcase(source, brand), ["there is no feedback layer; run feedback.mjs add"]);
  const after = brand.replace("- D1 [draft]", "- D1 [approved]");
  assert.deepEqual(checkShowcase(example, after), ["the feedback layer is older than brand.md; run feedback.mjs add"]);
});

// the style guide
const approved = brand.replaceAll("[draft]", "[approved]").replace("status: draft", "status: approved");
const guide = fs.readFileSync(path.join(here, "../../plugins/branding/skills/showcase/references/example-style-guide.html"), "utf8");
const g = (html, b = approved, dir = null) => checkShowcase(html, b, { guide: true, dir });

test("the example style guide passes every check against the approved fixture", () => {
  assert.deepEqual(g(guide), []);
  assert.deepEqual(g(guide, approved, path.join(here, "../../plugins/branding/skills/showcase/references")), []);
});

test("the guide is made only from an approved brand", () => {
  assert.deepEqual(g(guide, brand).filter((p) => p.startsWith("the style guide is made only")), ["the style guide is made only from an approved brand; brand.md says status draft"]);
});

test("the version and status attributes must match brand.md", () => {
  assert.deepEqual(g(guide.replace('data-brand-version="1"', 'data-brand-version="2"')), ['the <html> element needs data-brand-version="1"']);
  assert.deepEqual(g(guide.replace('data-brand-status="approved"', 'data-brand-status="draft"')), ['the <html> element needs data-brand-status="approved"']);
});

test("a missing section id is found", () => {
  assert.deepEqual(g(guide.replace('id="imagery"', 'id="pictures"')), ['the section id="imagery" is missing']);
});

test("a colour, a font and a contrast ratio that do not appear are found", () => {
  assert.ok(g(guide.replaceAll("#E3B02D", "#E3B02E")).some((p) => p.startsWith("colour #E3B02D does not appear")));
  assert.ok(g(guide.replaceAll("Fraunces", "Fraunz")).some((p) => p === 'font "Fraunces" does not appear'));
  assert.ok(g(guide.replaceAll("15.28:1", "15.2:1")).some((p) => p.includes("15.28:1")));
});

test("the checklist needs a question for every decision", () => {
  const problems = g(guide.replace('data-decision="D7"', 'data-x="D7"'));
  assert.deepEqual(problems, ["the checklist has no question for D7"]);
});

test("a relative link to a missing file is found, an anchor and a web link are not", () => {
  const dir = path.join(here, "../../plugins/branding/skills/showcase/references");
  const bad = guide.replace("</main>", '<a href="templates/slides-v1.pptx">x</a><a href="#top">y</a><a href="https://example.com">z</a></main>');
  assert.deepEqual(g(bad, approved, dir).filter((p) => p.startsWith("the link")), ["the link templates/slides-v1.pptx points at a file that does not exist"]);
});

// icons on the page
const refs = path.join(here, "../../plugins/branding/skills/showcase/references");
const specimenRow = (set, n = 2) => Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 24 24" data-icon="a${i}" data-icon-set="${set}"><path d="M4 4h16"/></svg>`).join("");

test("the page names the icon set, and the guide states the stroke and the size", () => {
  assert.deepEqual(checkShowcase(example.replaceAll("Lucide", "Other"), brand).filter((p) => /icon set/.test(p)), ['the page does not name the icon set "Lucide"']);
  assert.deepEqual(g(guide.replaceAll("2 px", "two pixels")).filter((p) => /icon stroke/.test(p)), ["the guide does not state the icon stroke of 2 px"]);
  assert.deepEqual(g(guide.replaceAll("24 px", "24 pixels")).filter((p) => /icon size/.test(p)), ["the guide does not state the icon size of 24 px"]);
});

test("a copied library icon needs the credit line and the licence file; a licensed set is never copied", () => {
  const noLine = example.replace("Icons: Lucide, ISC, https://lucide.dev", "Icons from a library");
  assert.deepEqual(checkShowcase(noLine, brand).filter((p) => /Icons:/.test(p)), ['icons of "Lucide" are shown without the line "Icons: Lucide, <licence>, https://lucide.dev"']);
  assert.deepEqual(checkShowcase(example, brand, { dir: refs }), []);
  const bare = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "guide-"));
  assert.deepEqual(checkShowcase(example, brand, { dir: bare }), ["icons of \"Lucide\" are shown without assets/icons/LICENSE-lucide.txt"]);
  const licensed = brand.replace('    licence: open\n    source: "https://lucide.dev"', '    licence: licensed\n    source: "https://lucide.dev"');
  assert.deepEqual(checkShowcase(example, licensed).filter((p) => /licensed/.test(p)), ['the set "Lucide" is licensed: its icons are never copied into a file']);
});

test("a specimen of a set brand.md does not list is found; a custom set needs no credit line", () => {
  assert.deepEqual(checkShowcase(example.replace("</body>", specimenRow("Ghost") + "</body>"), brand), ['an icon specimen names the set "Ghost", which brand.md does not list under icons']);
  const custom = brand.replace("icons:\n", '  # own\nicons:\n').replace('    stroke: 2\n', '    stroke: 2\n  - set: Copperwire icons\n    source: custom\n    path: assets/icons\n');
  assert.deepEqual(checkShowcase(example.replace("</body>", specimenRow("Copperwire icons") + "<p>Copperwire icons</p></body>"), custom), []);
});
