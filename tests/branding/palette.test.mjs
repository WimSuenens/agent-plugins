// check-palette.mjs: HTML, SVG and CSS directly, pptx and docx through the unzip tool. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkPalette, webColours, webFonts, officeColours } from "../../plugins/branding/scripts/check-palette.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(here, "fixtures/copperwire");
const brand = fs.readFileSync(path.join(FIX, "brand.md"), "utf8");
const CLI = path.join(here, "../../plugins/branding/scripts/check-palette.mjs");
const tmp = () => fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "palette-"));
const write = (dir, name, text) => { const f = path.join(dir, name); fs.writeFileSync(f, text); return f; };
const have = (cmd) => spawnSync("sh", ["-c", `command -v ${cmd}`]).status === 0;

const goodHtml = `<style>:root{--paper:#F6F1E7;--ink:#1D1B16}body{background:var(--paper);color:#1d1b16;font-family:Inter,system-ui,sans-serif}h1{font-family:"Fraunces",Georgia,serif;border-bottom:2px solid #9C3D1B}</style><a href="#add">x</a><div id="abc" style="fill:#2F4A3C">y</div>`;

test("the fixture's own SVG logos pass", () => {
  for (const f of ["logo.svg", "logo-mono.svg"]) assert.deepEqual(checkPalette(path.join(FIX, "assets", f), brand).problems, []);
});

test("an HTML page in the palette and the brand fonts passes; an anchor like #add is not a colour", () => {
  const d = tmp();
  const r = checkPalette(write(d, "a.html", goodHtml), brand);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.notChecked, []);
});

test("a colour outside the palette, a colour function and a colour name are found", () => {
  const d = tmp();
  const bad = goodHtml.replace("</style>", "p{color:#336699;background:rgba(0,0,0,.5);border:1px solid white}</style>");
  const r = checkPalette(write(d, "b.html", bad), brand);
  assert.deepEqual(r.problems, ["colour #336699 is not in the palette", "rgba() is not checked; write the palette hex instead", 'the colour name "white" is not in the palette; write the palette hex']);
});

test("a three-digit hex is expanded before it is compared", () => {
  const d = tmp();
  assert.deepEqual(checkPalette(write(d, "c.html", "<style>p{color:#fff}</style>"), brand).problems, ["colour #FFFFFF is not in the palette"]);
});

test("a font that is not a brand font leads a font-family: found, but a fallback after a brand font is fine", () => {
  const d = tmp();
  const r = checkPalette(write(d, "f.html", '<style>p{font-family:Helvetica,Inter,sans-serif}h1{font-family:Fraunces,Arial}</style>'), brand);
  assert.deepEqual(r.problems, ['font "Helvetica" leads a font-family but is not one of the brand fonts']);
});

test("webColours and webFonts read declarations, custom properties and attributes", () => {
  assert.deepEqual(webColours('<path fill="#9c3d1b" stroke="none"/><p style="color:#ABC">').map((c) => c.value), ["#9c3d1b", "#aabbcc"]);
  assert.deepEqual(webColours("a{--x:#112233}").map((c) => c.value), ["#112233"]);
  assert.deepEqual(webFonts('p{font-family:inherit}q{font-family:"Inter", sans-serif}'), ["Inter"]);
});

test("officeColours reads colour elements and fills, not alpha or other numbers", () => {
  const xml = '<a:srgbClr val="9C3D1B"><a:alpha val="100000"/></a:srgbClr><w:color w:val="1D1B16"/><w:shd w:fill="F6F1E7" w:val="clear"/><w:top w:color="2F4A3C"/><w:sz w:val="240"/><w:rsidR w:val="00A1B2C3"/>';
  assert.deepEqual(officeColours(xml), ["#9c3d1b", "#1d1b16", "#f6f1e7", "#2f4a3c"]);
});

for (const [ext, partName, inside, outside] of [
  ["pptx", "ppt/slides/slide1.xml", '<a:srgbClr val="9C3D1B"/>', '<a:srgbClr val="4472C4"/>'],
  ["docx", "word/document.xml", '<w:color w:val="1D1B16"/>', '<w:color w:val="FF0000"/>'],
]) {
  test(`a ${ext} is read through unzip: palette colours pass, others fail; theme colours only warn`, { skip: !(have("zip") && have("unzip")) }, () => {
    const d = tmp();
    const make = (name, xml, theme) => {
      const root = fs.mkdtempSync(path.join(d, "pkg-"));
      fs.mkdirSync(path.dirname(path.join(root, partName)), { recursive: true });
      fs.writeFileSync(path.join(root, partName), `<root>${xml}</root>`);
      if (theme) { fs.mkdirSync(path.join(root, "ppt/theme"), { recursive: true }); fs.writeFileSync(path.join(root, "ppt/theme/theme1.xml"), `<t>${theme}</t>`); }
      const out = path.join(d, name);
      spawnSync("zip", ["-qr", out, "."], { cwd: root });
      return out;
    };
    assert.deepEqual(checkPalette(make(`ok.${ext}`, inside), brand).problems, []);
    const bad = checkPalette(make(`bad.${ext}`, outside), brand);
    assert.equal(bad.problems.length, 1);
    assert.match(bad.problems[0], /is not in the palette$/);
    const themed = checkPalette(make(`theme.${ext}`, inside, '<a:srgbClr val="4472C4"/>'), brand);
    assert.deepEqual(themed.problems, []);
    assert.equal(themed.warnings.length, 1);
    assert.deepEqual(themed.notChecked, ["fonts"]);
  });
}

test("a file type without a check and a brand without colours are reported", () => {
  const d = tmp();
  assert.match(checkPalette(write(d, "x.png", "x"), brand).problems[0], /^no check for \.png/);
  const none = brand.replace(/colours:\n(?:  .*\n)+?fonts:/, "fonts:");
  assert.match(checkPalette(write(d, "y.html", "<p>"), none).problems[0], /has no colours/);
});

test("the CLI exits 0, 1 and 2", () => {
  const d = tmp();
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  assert.equal(run(write(d, "g.html", goodHtml), path.join(FIX, "brand.md")).status, 0);
  assert.equal(run(write(d, "h.html", "<style>p{color:#123456}</style>"), path.join(FIX, "brand.md")).status, 1);
  assert.equal(run().status, 2);
});

test("the example social template passes against the fixture", () => {
  const ex = path.join(here, "../../plugins/branding/skills/templates/references/example-social-square.html");
  assert.deepEqual(checkPalette(ex, brand), { problems: [], warnings: [], notChecked: [] });
  assert.match(fs.readFileSync(ex, "utf8"), /width: 1080px; height: 1080px/);
});
