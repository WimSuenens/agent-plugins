// WCAG contrast of the brand's colours. Run from the repo root: node --test tests/branding/
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ratio, grade, shown, pairs } from "../../plugins/branding/scripts/contrast.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(here, "fixtures/copperwire/brand.md");
const CONTRAST = path.join(here, "../../plugins/branding/scripts/contrast.mjs");

test("black on white is 21:1 and a colour on itself is 1:1", () => {
  assert.equal(ratio("#000000", "#FFFFFF"), 21);
  assert.equal(ratio("#336699", "#336699"), 1);
});

test("the order of the two colours does not matter", () => {
  assert.equal(ratio("#9C3D1B", "#F6F1E7"), ratio("#F6F1E7", "#9C3D1B"));
});

test("known values from the WCAG literature: #767676 on white passes AA, #777777 does not", () => {
  assert.equal(shown(ratio("#767676", "#FFFFFF")), 4.54);
  assert.equal(grade(ratio("#767676", "#FFFFFF")), "AA");
  assert.equal(shown(ratio("#777777", "#FFFFFF")), 4.47);
  assert.equal(grade(ratio("#777777", "#FFFFFF")), "AA-large");
});

test("the grade thresholds are 7, 4.5 and 3", () => {
  assert.deepEqual([7, 6.99, 4.5, 4.49, 3, 2.99].map(grade), ["AAA", "AA", "AA", "AA-large", "AA-large", "fail"]);
});

test("a shown ratio never rounds up across a threshold", () => {
  assert.equal(shown(4.499), 4.49);
  assert.equal(shown(4.5), 4.5);
});

test("pairs lists every pair of colours once", () => {
  const five = pairs([{ role: "a", hex: "#000000" }, { role: "b", hex: "#FFFFFF" }, { role: "c", hex: "#808080" }, { role: "d", hex: "#FF0000" }, { role: "e", hex: "#00FF00" }]);
  assert.equal(five.length, 10);
});

test("the fixture's body text passes the 4.5:1 its decision D17 promises", () => {
  const out = spawnSync(process.execPath, [CONTRAST, FIXTURE, "--json"], { encoding: "utf8" });
  assert.equal(out.status, 0);
  const rows = JSON.parse(out.stdout);
  const text = rows.find((r) => r.a === "background" && r.b === "text");
  assert.ok(text.ratio >= 4.5);
  assert.equal(rows.find((r) => r.a === "background" && r.b === "highlight").grade, "fail");
});

test("the CLI exits 2 without a file", () => {
  assert.equal(spawnSync(process.execPath, [CONTRAST], { encoding: "utf8" }).status, 2);
});

test("--colours measures a proposed palette without a brand.md, and refuses a malformed value", () => {
  const run = (...a) => spawnSync(process.execPath, [CONTRAST, ...a], { encoding: "utf8" });
  const ok = run("--colours", "background=#F5F2EA", "text=#1A1B22", "secondary=#C9A227", "highlight=#9E2A2B");
  assert.equal(ok.status, 0);
  assert.equal(ok.stdout.trim().split("\n").length, 6);
  assert.match(ok.stdout, /secondary\s+#C9A227\s+on\s+highlight\s+#9E2A2B\s+3\.07:1\s+AA-large/);
  assert.equal(JSON.parse(run("--colours", "a=#000000", "b=#FFFFFF", "--json").stdout)[0].ratio, 21);
  assert.equal(run("--colours", "a=#000000", "b=red").status, 2);
  assert.equal(run("--colours", "a=#000000").status, 2);
});
