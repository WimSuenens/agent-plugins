// check-icons.mjs: own brand icons against brand.md. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkIcon, checkSet, rulesOf, pathPoints, MAX_ICONS } from "../../plugins/branding/scripts/check-icons.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(here, "../../plugins/branding/scripts/check-icons.mjs");
const fixture = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const brandText = fixture.replace('  - set: Lucide\n    licence: open\n    source: "https://lucide.dev"\n    size: 24\n    stroke: 2\n', "  - set: Copperwire icons\n    source: custom\n    path: assets/icons\n    size: 24\n    stroke: 1.5\n");
const rules = rulesOf(brandText);

const svg = (inner, attrs = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"', viewBox = "0 0 24 24") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${attrs}>${inner}</svg>`;
const GOOD = svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/><circle cx="12" cy="12" r="9"/>');
const problems = (s) => checkIcon(s, rules).problems;

test("the rules come from the custom icons item: its stroke and the palette", () => {
  assert.equal(rules.stroke, 1.5);
  assert.ok(rules.palette.has("#9c3d1b"));
  assert.match(rulesOf(fixture.replace("    stroke: 2\n", "")).problems[0], /no icons item with a stroke/);
  assert.match(rulesOf(fixture.replace("## Naming\n", "")).problems[0], /^brand\.md line/);
});

test("a good outline icon passes, and a palette colour in place of currentColor passes too", () => {
  assert.deepEqual(problems(GOOD), []);
  assert.deepEqual(problems(GOOD.replace('stroke="currentColor"', 'stroke="#9C3D1B"')), []);
  assert.deepEqual(problems(svg('<path d="M3 3h18"/>', 'fill="none" stroke="#FFF" stroke-width="1.5"'))[0].includes("palette"), true);
});

test("the viewBox must be 24 by 24", () => {
  assert.match(problems(svg('<path d="M4 4h16"/>', undefined, "0 0 32 32"))[0], /viewBox must be 0 0 24 24, not "0 0 32 32"/);
  assert.match(problems(GOOD.replace(/viewBox="[^"]*"/, ""))[0], /not "missing"/);
});

test("the stroke width must equal the decision, on the shape or inherited from a group", () => {
  assert.deepEqual(problems(svg('<path d="M4 4h16" stroke-width="2"/>')), ["a <path> has stroke-width 2, brand.md says 1.5"]);
  assert.deepEqual(problems(svg('<g stroke-width="2"><path d="M4 4h16"/></g>')), ["a <path> has stroke-width 2, brand.md says 1.5"]);
  assert.match(problems(svg('<path d="M4 4h16"/>', 'fill="none" stroke="currentColor"'))[0], /stroke-width 1 \(the default\)/);
  assert.deepEqual(problems(svg('<g stroke-width="1.5"><path d="M4 4h16"/></g>', 'fill="none" stroke="currentColor"')), []);
});

test("an outline icon has no fill, and every shape has a stroke", () => {
  assert.match(problems(svg('<path d="M4 4h16"/>', 'stroke="currentColor" stroke-width="1.5"'))[0], /is filled \(black\)/);
  assert.match(problems(svg('<path d="M4 4h16" fill="#9C3D1B"/>'))[0], /is filled \(#9c3d1b\)/);
  assert.match(problems(svg('<path d="M4 4h16" stroke="none"/>'))[0], /has no stroke/);
});

test("one colour only, from the palette", () => {
  assert.match(problems(svg('<path d="M4 4h16"/><path d="M4 8h16" stroke="#9C3D1B"/>')).join("|"), /uses 2 colours/);
  assert.match(problems(svg('<path d="M4 4h16"/>', 'fill="none" stroke="#123456" stroke-width="1.5"'))[0], /stroke #123456 is not in the palette/);
});

test("line caps and joins are not mixed inside an icon", () => {
  assert.match(problems(svg('<path d="M4 4h16"/><path d="M4 8h16" stroke-linecap="butt"/>')).join("|"), /mixes line caps \(round, butt\)/);
  assert.match(problems(svg('<path d="M4 4h16"/><path d="M4 8h16" stroke-linejoin="miter"/>')).join("|"), /mixes line joins/);
});

test("text, rasters, scripts, classes, links, transforms and other elements are refused", () => {
  assert.match(problems(svg('<text x="4" y="12">A</text>')).join("|"), /holds <text>/);
  assert.match(problems(svg('<image href="a.png"/>')).join("|"), /raster image/);
  assert.match(problems(svg('<path d="M4 4h16" onclick="x()"/>')).join("|"), /script, an event handler/);
  assert.match(problems(svg('<style>path{}</style><path d="M4 4h16"/>')).join("|"), /depend on page CSS/);
  assert.match(problems(svg('<path d="M4 4h16" class="a"/>')).join("|"), /depend on page CSS/);
  assert.match(problems(svg('<use href="#a"/>')).join("|"), /points at another resource/);
  assert.match(problems(svg('<path d="M4 4h16" transform="rotate(10)"/>')).join("|"), /transform on <path> is not supported/);
  assert.match(problems(svg('<linearGradient id="g"/><path d="M4 4h16"/>')).join("|"), /<lineargradient> is not allowed/);
  assert.match(problems(svg("")).join("|"), /draws nothing/);
  assert.deepEqual(checkIcon("not svg", rules).problems, ["the file has no <svg> element"]);
});

test("every shape stays inside the safe area of 2 to 22, for lines, curves, arcs and primitives", () => {
  assert.match(problems(svg('<path d="M1 12h20"/>'))[0], /reaches \(1, 12\), outside the safe area/);
  assert.match(problems(svg('<circle cx="12" cy="12" r="11"/>'))[0], /outside the safe area/);
  assert.match(problems(svg('<rect x="2" y="2" width="21" height="20"/>'))[0], /\(23, 22\)/);
  assert.match(problems(svg('<path d="M4 4C4 4 4 23 20 20"/>'))[0], /outside the safe area/);
  assert.deepEqual(problems(svg('<path d="M4 12a8 8 0 0 1 16 0"/>')), []);
  assert.match(problems(svg('<path d="M3 20a9 9 0 0 1 18 0 9 9 0 0 1-18 0"/>')).join("|"), /outside the safe area/);
  assert.deepEqual(problems(svg('<path d="M2 12h20"/><rect x="2" y="2" width="20" height="20"/><polyline points="3,3 21,21"/>')), []);
  assert.deepEqual(pathPoints("M1 2l3 4h2v-1z").slice(0, 4), [[1, 2], [4, 6], [6, 6], [6, 5]]);
});

test("a set: at most 12 icons, lower-case file names, one line cap and join across the set", () => {
  const file = (name, text = GOOD) => ({ file: name, text });
  assert.deepEqual(checkSet([file("arrow-left.svg"), file("home.svg")], rules), []);
  const rows = checkSet([file("Arrow.svg"), file("home.svg"), file("star.svg"), file("odd.svg", svg('<path d="M4 4h16"/>', 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" stroke-linejoin="miter"'))], rules);
  assert.deepEqual(rows.map((r) => r.file), ["Arrow.svg", "odd.svg"]);
  assert.match(rows[1].problem, /butt\/miter differ from the rest of the set \(round\/round\)/);
  const many = Array.from({ length: MAX_ICONS + 1 }, (_, i) => file(`i${i}.svg`));
  assert.match(checkSet(many, rules)[0].problem, /at most 12 icons, this one has 13/);
});

test("the command checks a file or a folder, skips the sprite, and exits 1 on a failure", () => {
  const d = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "icons-"));
  fs.writeFileSync(path.join(d, "brand.md"), brandText);
  fs.writeFileSync(path.join(d, "good.svg"), GOOD);
  fs.writeFileSync(path.join(d, "icons.svg"), "<svg><symbol/></svg>");
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  let r = run(d, path.join(d, "brand.md"));
  assert.equal(r.status, 0);
  assert.match(r.stdout, /OK: 1 icon\(s\)/);
  fs.writeFileSync(path.join(d, "bad.svg"), svg('<path d="M1 1h20" stroke-width="3"/>'));
  r = run(d, path.join(d, "brand.md"));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAIL {2}bad\.svg: a <path> has stroke-width 3/);
  assert.match(r.stdout, /FAILED: 2 problem\(s\) in 1 file\(s\)/);
  assert.equal(run(path.join(d, "good.svg"), path.join(d, "brand.md")).status, 0);
  assert.equal(run(d).status, 2);
});
