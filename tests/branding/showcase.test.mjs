// check-showcase.mjs and the example presentation. Run from the repo root: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkShowcase, visibleText } from "../../plugins/branding/scripts/check-showcase.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const brand = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const example = fs.readFileSync(path.join(here, "../../plugins/branding/skills/showcase/references/example-presentation.html"), "utf8");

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
  assert.deepEqual(checkShowcase(changed, brand), ["D4 does not appear verbatim"]);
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
