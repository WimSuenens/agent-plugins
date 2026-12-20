// The branding/brand.md format (contracts/471-brand-format.md). Run from the repo root: node --test tests/branding/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand, HEADINGS } from "../../plugins/branding/scripts/brand.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURE = path.join(here, "fixtures/copperwire/brand.md");
const good = fs.readFileSync(FIXTURE, "utf8");
const BRAND = path.join(here, "../../plugins/branding/scripts/brand.mjs");

const messages = (r) => r.errors.map((e) => e.message);
const approveAll = (t) => t.replace(/\[draft\]/g, "[approved]").replace("status: draft", "status: approved");

test("the fictional fixture passes with no error and no warning", () => {
  const r = parseBrand(good);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.brand.sections.length, HEADINGS.length);
  assert.equal(r.brand.sections.flatMap((s) => s.decisions).length, 19);
});

test("the front matter is read as the subset says", () => {
  const { front } = parseBrand(good).brand;
  assert.equal(front.name, "Copperwire");
  assert.equal(front.language, "en");
  assert.equal(front.colours.length, 5);
  assert.deepEqual({ role: front.colours[0].role, hex: front.colours[0].hex }, { role: "background", hex: "#F6F1E7" });
  assert.equal(front.fonts[1].family, "Inter");
  assert.equal(front.logo[0].path, "assets/logo.svg");
});

test("headings and keys are English whatever the language, and the language code is checked", () => {
  const { brand } = parseBrand(good);
  assert.deepEqual(brand.sections.map((s) => s.heading), HEADINGS);
  assert.match(brand.sections[0].decisions[0].text, /^Copperwire exists to repair/);
  assert.deepEqual(parseBrand(good.replace("language: en", "language: pt-BR")).errors, []);
  assert.ok(messages(parseBrand(good.replace("language: en", "language: Dutch"))).some((m) => m.startsWith("language must be a code")));
});

test("Windows line endings read the same", () => {
  const r = parseBrand(good.replace(/\n/g, "\r\n"));
  assert.deepEqual(r.errors, []);
});

test("a file without front matter is an error on line 1", () => {
  const r = parseBrand("# Copperwire\n");
  assert.equal(r.errors[0].line, 1);
});

test("a missing required key is an error", () => {
  const r = parseBrand(good.replace("language: en\n", ""));
  assert.ok(messages(r).includes('front matter key "language" is missing'));
});

test("format, status and version values are checked", () => {
  assert.ok(messages(parseBrand(good.replace("format: 1", "format: 2"))).some((m) => m.startsWith("format must be 1")));
  assert.ok(messages(parseBrand(good.replace("status: draft", "status: final"))).some((m) => m.startsWith("status must be")));
  assert.ok(messages(parseBrand(good.replace("version: 1", "version: 0"))).some((m) => m.startsWith("version must be")));
});

test("a missing heading is an error and a misplaced one is out of order", () => {
  assert.ok(messages(parseBrand(good.replace("## Naming\n", ""))).includes('heading "## Naming" is missing'));
  const swapped = good.replace("## Logo", "## @@").replace("## Naming", "## Logo").replace("## @@", "## Naming");
  assert.ok(messages(parseBrand(swapped)).some((m) => m.startsWith("headings are out of order")));
});

test("an extra heading is only a warning", () => {
  const r = parseBrand(good + "\n## Notes\n\nfree text\n");
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings.length, 1);
});

test("a malformed decision line is an error with its line number", () => {
  const bad = good.replace("- D4 [draft]", "- D4 draft");
  const r = parseBrand(bad);
  const e = r.errors.find((x) => x.message.startsWith("malformed decision line"));
  assert.ok(e);
  assert.equal(bad.split("\n")[e.line - 1].startsWith("- D4 draft"), true);
});

test("a decision number must be unique", () => {
  const r = parseBrand(good.replace("- D4 [draft]", "- D2 [draft]"));
  assert.ok(messages(r).includes("decision D2 appears twice"));
});

test("numbers need not increase down the file: a later decision in an earlier section takes the next free number", () => {
  const r = parseBrand(good.replace("- D2 [draft]", "- D20 [draft]"));
  assert.deepEqual(r.errors, []);
});

test("a gap in the numbers is allowed", () => {
  const r = parseBrand(good.replace(/- D4 .*\n/, ""));
  assert.deepEqual(r.errors, []);
});

test("a decision under Changes is an error", () => {
  const r = parseBrand(good + "\n- D20 [draft] Something new.\n");
  assert.ok(messages(r).some((m) => m.includes("not under one of the")));
});

test("colours: hex, background and text roles, and unique roles", () => {
  assert.ok(messages(parseBrand(good.replace('"#9C3D1B"', '"#9C3D1"'))).some((m) => m.startsWith("hex must be #RRGGBB")));
  assert.ok(messages(parseBrand(good.replace("role: background", "role: paper"))).includes('colours needs a "background" role'));
  assert.ok(messages(parseBrand(good.replace("role: highlight", "role: primary"))).includes('colours has "primary" twice'));
});

test("fonts: the licence is open, licensed or system", () => {
  assert.ok(messages(parseBrand(good.replace("licence: open", "licence: free"))).some((m) => m.startsWith("licence must be")));
});

test("logo items need logo_status", () => {
  assert.ok(messages(parseBrand(good.replace("logo_status: concept\n", ""))).includes("logo_status must be concept or final when logo has an item"));
});

test("an unknown key is a warning, not an error", () => {
  const r = parseBrand(good.replace("name: Copperwire", "name: Copperwire\nmotto: yes"));
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings[0].message, 'unknown front matter key "motto" is ignored');
});

test("a front matter line outside the subset is an error", () => {
  const r = parseBrand(good.replace("name: Copperwire", "name: Copperwire\n  nested: yes"));
  assert.ok(messages(r).includes("front matter line is outside the supported subset"));
});

test("status: approved needs every decision approved and every section filled", () => {
  const r = parseBrand(good.replace("status: draft", "status: approved"));
  assert.ok(messages(r).some((m) => m.includes("is draft")));
  assert.equal(parseBrand(approveAll(good)).errors.length, 0);
  const empty = approveAll(good).replace(/- D13 .*\n/, "");
  assert.ok(messages(parseBrand(empty)).includes('status is approved but "Naming" has no decision'));
});

test("status: draft while every decision is approved is an error", () => {
  const r = parseBrand(approveAll(good).replace("status: approved", "status: draft"));
  assert.ok(messages(r).includes("every decision is approved, so status must be approved"));
});

test("a draft with an empty section only warns", () => {
  const r = parseBrand(good.replace(/- D19 .*\n/, ""));
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings.map((w) => w.message), ['"Imagery" has no decision yet']);
});

test("version above 1 needs a matching last change line", () => {
  const v2 = good.replace("version: 1", "version: 2");
  assert.ok(messages(parseBrand(v2)).some((m) => m.includes("the last line under Changes must be v2")));
  const ok = v2 + "\n- v2 (2026-12-20): D3 changed: the audience is now 25 to 60 years old.\n";
  assert.deepEqual(parseBrand(ok).errors, []);
  assert.equal(parseBrand(ok).brand.changes[0].version, 2);
});

test("a malformed change line is an error", () => {
  assert.ok(messages(parseBrand(good + "\n- v2 changed\n")).some((m) => m.startsWith("malformed change line")));
});

test("the CLI exits 0 on the fixture, 1 on a broken file and 2 without arguments", () => {
  const run = (...args) => spawnSync(process.execPath, [BRAND, ...args], { encoding: "utf8" });
  const ok = run("check", FIXTURE);
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /^OK: 19 decisions \(0 approved\), 11 of 11 sections filled/);
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || "/tmp"), "brand-"));
  const bad = path.join(tmp, "brand.md");
  fs.writeFileSync(bad, good.replace("## Naming\n", ""));
  const failed = run("check", bad);
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /ERROR {2}line 1: heading "## Naming" is missing/);
  assert.equal(run().status, 2);
  fs.rmSync(tmp, { recursive: true });
});
