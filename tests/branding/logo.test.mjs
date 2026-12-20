// check-logo.mjs against the fixture's logos. Run from the repo root: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkLogo, colorsIn } from "../../plugins/branding/scripts/check-logo.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(here, "fixtures/copperwire");
const brand = fs.readFileSync(path.join(FIX, "brand.md"), "utf8");
const logo = fs.readFileSync(path.join(FIX, "assets/logo.svg"), "utf8");
const mono = fs.readFileSync(path.join(FIX, "assets/logo-mono.svg"), "utf8");
const CLI = path.join(here, "../../plugins/branding/scripts/check-logo.mjs");

test("the fixture's logos pass, the one-colour version also as mono", () => {
  assert.deepEqual(checkLogo(logo, brand), []);
  assert.deepEqual(checkLogo(mono, brand, { mono: true }), []);
});

test("the full-colour logo fails as a one-colour version", () => {
  assert.deepEqual(checkLogo(logo, brand, { mono: true }), ["the one-colour version uses 2 colours"]);
});

test("a missing viewBox is found", () => {
  assert.deepEqual(checkLogo(logo.replace(/ viewBox="[^"]*"/, ""), brand), ["the <svg> has no viewBox, so it cannot scale"]);
});

test("a logo without an accessible name is found", () => {
  assert.equal(checkLogo(logo.replace(' role="img" aria-label="Copperwire"', "").replace(/<title>.*<\/title>/, ""), brand).length, 1);
});

test("a script, an event handler and an external resource are found", () => {
  assert.match(checkLogo(logo.replace("</svg>", "<script>alert(1)</script></svg>"), brand)[0], /script/);
  assert.match(checkLogo(logo.replace("<circle", '<circle onclick="x()"'), brand)[0], /script/);
  assert.match(checkLogo(logo.replace("</svg>", '<image href="https://x.example/a.png"/></svg>'), brand)[0], /external/);
});

test("a <text> without textLength is found: the cut-off wordmark of the first fixture", () => {
  const bad = logo.replace(' textLength="300" lengthAdjust="spacingAndGlyphs"', "");
  assert.match(checkLogo(bad, brand)[0], /no textLength/);
});

test("a colour outside the palette, a colour name and a 3-digit hex", () => {
  assert.deepEqual(checkLogo(logo.replace('stroke="#9C3D1B"', 'stroke="#123456"'), brand), ["colour #123456 is not in the palette of brand.md"]);
  assert.deepEqual(checkLogo(logo.replace('stroke="#9C3D1B"', 'stroke="red"'), brand), ['colour "red" is not a hex value']);
  assert.deepEqual(checkLogo(logo.replace('stroke="#9C3D1B"', 'stroke="#fff"'), brand), ["colour #FFFFFF is not in the palette of brand.md"]);
});

test("palette matching ignores case, and style properties count", () => {
  assert.deepEqual(checkLogo(logo.replace('stroke="#9C3D1B"', 'stroke="#9c3d1b"'), brand), []);
  assert.deepEqual(colorsIn('<path style="fill:#ABCDEF;stroke : none"/>'), ["#abcdef", "none"]);
  assert.deepEqual(checkLogo(logo.replace('fill="none"', 'style="fill:#000000"'), brand), ["colour #000000 is not in the palette of brand.md"]);
});

test("a gradient reference is not a colour, but a logo with no colour at all is found", () => {
  assert.deepEqual(colorsIn('<path fill="url(#g)"/>'), []);
  assert.match(checkLogo('<svg viewBox="0 0 1 1" role="img" aria-label="x"><path d="M0 0"/></svg>', brand)[0], /names no colour/);
});

test("a brand.md with a format error is reported, not checked", () => {
  assert.match(checkLogo(logo, brand.replace("## Naming\n", ""))[0], /^brand\.md line 1/);
});

test("the CLI exits 0, 1 and 2", () => {
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  assert.equal(run(path.join(FIX, "assets/logo.svg"), path.join(FIX, "brand.md")).status, 0);
  assert.equal(run(path.join(FIX, "assets/logo.svg"), path.join(FIX, "brand.md"), "--mono").status, 1);
  assert.equal(run().status, 2);
});
