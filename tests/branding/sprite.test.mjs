// sprite.mjs: the sprite and the proof sheet of a custom icon set. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { buildSprite, buildSheet, iconFiles } from "../../plugins/branding/scripts/sprite.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(here, "../../plugins/branding/scripts/sprite.mjs");
const brandText = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const brand = parseBrand(brandText).brand;
const icon = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>\n`;
const FILES = [{ name: "home.svg", text: icon('<path d="M4 12l8-8 8 8"/>') }, { name: "arrow-left.svg", text: icon('<path d="M19 12H5"/>') }];

test("the sprite has one symbol per icon, named by file, with the drawing attributes on the symbol", () => {
  const s = buildSprite(FILES);
  assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" style="display:none">/);
  assert.match(s, /<symbol id="home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l8-8 8 8"\/><\/symbol>/);
  assert.equal((s.match(/<symbol /g) || []).length, 2);
  assert.equal(buildSprite(FILES), buildSprite(FILES));
  assert.throws(() => buildSprite([{ name: "x.svg", text: "nope" }]), /no <svg> element/);
});

test("the sheet shows every icon at two sizes on both grounds, with the palette colours, and loads nothing", () => {
  const html = buildSheet({ brand, files: FILES });
  assert.match(html, /<html lang="en">/);
  assert.equal((html.match(/width="64"/g) || []).length, 4);
  assert.equal((html.match(/width="24"/g) || []).length, 4);
  assert.match(html, /background: #F6F1E7|background: #f6f1e7/i);
  assert.equal(/https?:\/\//.test(html.replace("http://www.w3.org/2000/svg", "")), false);
  assert.equal(html.includes("Library:"), false);
});

test("library icons are shown with their set's licence; a name the set lacks is left out", () => {
  const set = { info: { name: "Lucide", license: { spdx: "ISC" } }, width: 24, height: 24, icons: { search: { body: '<circle cx="11" cy="11" r="8"/>' } } };
  const html = buildSheet({ brand, files: FILES, library: { set, names: ["search", "missing"] } });
  assert.match(html, /Library: Lucide/);
  assert.match(html, /<figcaption>search<\/figcaption>/);
  assert.equal(html.includes("missing"), false);
  assert.match(html, /Library icons: Lucide, licence ISC\./);
});

test("the command writes icons.svg and sheet.html, skips the sprite as an input, and refuses an empty folder", () => {
  const d = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "sprite-"));
  const dir = path.join(d, "icons");
  fs.mkdirSync(dir);
  for (const f of FILES) fs.writeFileSync(path.join(dir, f.name), f.text);
  fs.writeFileSync(path.join(d, "brand.md"), brandText);
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  assert.equal(run("sprite", dir).status, 0);
  assert.equal(run("sprite", dir).status, 0);
  assert.deepEqual(iconFiles(dir), ["arrow-left.svg", "home.svg"]);
  assert.equal((fs.readFileSync(path.join(dir, "icons.svg"), "utf8").match(/<symbol /g) || []).length, 2);
  const sheet = run("sheet", dir, path.join(d, "brand.md"));
  assert.equal(sheet.status, 0);
  assert.match(fs.readFileSync(path.join(dir, "sheet.html"), "utf8"), /Copperwire icons/);
  const empty = path.join(d, "empty");
  fs.mkdirSync(empty);
  assert.equal(run("sprite", empty).status, 2);
  assert.equal(run().status, 2);
});
