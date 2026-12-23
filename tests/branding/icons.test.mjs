// The icons key of brand.md, its tokens, and icon-stroke.mjs. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { tokens, EXTENSION_KEY } from "../../plugins/branding/scripts/tokens.mjs";
import { measure, load, prefixOf, describe, OPEN_LICENCES } from "../../plugins/branding/scripts/icon-stroke.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const CLI = path.join(here, "../../plugins/branding/scripts/icon-stroke.mjs");
const ITEM = '  - set: Lucide\n    licence: open\n    source: "https://lucide.dev"\n    size: 24\n    stroke: 2\n';
const withIcons = (block) => text.replace(ITEM, block);
const messages = (t) => parseBrand(t).errors.map((e) => e.message);

test("the fixture's icons item is valid and parsed", () => {
  const r = parseBrand(text);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.brand.front.icons.map(({ _line, ...i }) => i), [{ set: "Lucide", licence: "open", source: "https://lucide.dev", size: "24", stroke: "2" }]);
});

test("a library set needs a licence and a URL; a custom set needs a path and may skip the licence", () => {
  assert.deepEqual(messages(withIcons("  - set: Lucide\n    source: \"https://lucide.dev\"\n")), ['icons item is missing "licence"']);
  assert.deepEqual(messages(withIcons("  - set: Lucide\n    licence: open\n    source: lucide\n")), ['icons source must be a URL or custom, not "lucide"']);
  assert.deepEqual(messages(withIcons("  - set: Lucide\n    licence: free\n    source: \"https://lucide.dev\"\n")), ["licence must be open, licensed or system, not \"free\""]);
  assert.deepEqual(messages(withIcons("  - set: Copperwire icons\n    source: custom\n")), ['a custom icons item needs a "path"']);
  assert.deepEqual(messages(withIcons("  - set: Copperwire icons\n    source: custom\n    path: assets/icons\n")), []);
  assert.deepEqual(messages(withIcons("  - set: Copperwire icons\n    source: custom\n    path: ../icons\n")), ['icons path must stay under branding/, not "../icons"']);
  assert.deepEqual(messages(withIcons(ITEM.replace("stroke: 2", "stroke: thin"))), ['icons stroke must be a number of px, not "thin"']);
  assert.deepEqual(messages(withIcons(ITEM + ITEM)), ['icons has "Lucide" twice']);
});

test("a brand without icons stays valid and gives no icon tokens", () => {
  const bare = text.replace(ITEM, "").replace("icons:\n", "");
  assert.deepEqual(messages(bare), []);
  const t = tokens(parseBrand(bare).brand);
  assert.equal("icon" in t, false);
  assert.equal("icons" in t.$extensions[EXTENSION_KEY], false);
});

test("size and stroke become dimension tokens, and the set is named in $extensions", () => {
  const t = tokens(parseBrand(text).brand);
  assert.deepEqual(t.icon.size, { $type: "dimension", $value: { value: 24, unit: "px" }, $description: "Lucide" });
  assert.deepEqual(t.icon.stroke.$value, { value: 2, unit: "px" });
  assert.deepEqual(t.$extensions[EXTENSION_KEY].icons, [{ set: "Lucide", source: "https://lucide.dev", licence: "open" }]);
  const noSize = tokens(parseBrand(withIcons('  - set: Lucide\n    licence: open\n    source: "https://lucide.dev"\n')).brand);
  assert.equal("icon" in noSize, false);
});

const set = (over = {}) => ({
  info: { name: "Test", license: { spdx: "ISC" } },
  height: 24,
  icons: {
    a: { body: '<path fill="none" stroke="currentColor" stroke-width="2" d="M0 0"/>' },
    b: { body: '<path fill="none" stroke="currentColor" stroke-width="2" d="M1 1"/><path stroke-width="1" d="M2 2"/>' },
    c: { body: '<path fill="none" stroke="currentColor" stroke-width="1.5" d="M3 3"/>' },
    d: { body: '<path fill="currentColor" d="M4 4"/>' },
  },
  ...over,
});

test("measure counts the widest stroke per icon, the filled icons and the licence", () => {
  const m = measure(set());
  assert.deepEqual(m.strokes, [{ px: 2, icons: 2 }, { px: 1.5, icons: 1 }]);
  assert.equal(m.filled, 1);
  assert.equal(m.total, 4);
  assert.deepEqual([m.spdx, m.licence], ["ISC", "open"]);
  assert.match(describe("test", m, "local package"), /^MEASURED {2}test: 2 px on a 24 px grid for 2 of 4 icons; also 1\.5 px \(1\); 1 filled\. Licence ISC \(open\)\./);
});

test("a set drawn on a larger grid is scaled to 24 px; a set without strokes is called filled; an unknown licence is not open", () => {
  const big = measure({ height: 256, icons: { a: { body: '<path stroke-width="16" d="M0 0"/>' } }, info: { license: { spdx: "CC-BY-4.0" } } });
  assert.deepEqual(big.strokes, [{ px: 1.5, icons: 1 }]);
  assert.equal(big.licence, "licensed");
  const none = measure({ icons: { a: { body: '<path fill="currentColor" d="M0 0"/>' } } });
  assert.deepEqual(none.strokes, []);
  assert.equal(none.licence, null);
  assert.match(describe("x", none, "jsDelivr"), /drawn with filled shapes/);
  assert.deepEqual(OPEN_LICENCES, ["MIT", "ISC", "Apache-2.0", "CC0-1.0"]);
});

test("set names map to Iconify prefixes", () => {
  assert.equal(prefixOf("Phosphor"), "ph");
  assert.equal(prefixOf("Material Symbols"), "material-symbols");
  assert.equal(prefixOf("Some Set"), "some-set");
});

function project() {
  const d = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "icons-"));
  const dir = path.join(d, "node_modules/@iconify-json/test");
  fs.mkdirSync(dir, { recursive: true });
  const { info, ...rest } = set();
  fs.writeFileSync(path.join(dir, "icons.json"), JSON.stringify(rest));
  fs.writeFileSync(path.join(dir, "info.json"), JSON.stringify(info));
  return d;
}

test("load prefers a local package (with its info.json), and never asks the network then", async () => {
  const d = project();
  const never = () => { throw new Error("network used"); };
  const { set: s, from } = await load("test", { dir: d, fetchImpl: never });
  assert.equal(from, "local package");
  assert.equal(s.info.license.spdx, "ISC");
});

test("without a package load asks jsDelivr for the set's name only; --offline, a missing set and no network are reported", async () => {
  const urls = [];
  const ok = async (url) => { urls.push(url); return url.endsWith("info.json") ? { ok: true, json: async () => ({ license: { spdx: "MIT" } }) } : { ok: true, json: async () => ({ icons: {} }) }; };
  const empty = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "icons-"));
  const r = await load("test", { dir: empty, fetchImpl: ok });
  assert.equal(r.from, "jsDelivr");
  assert.deepEqual(urls, ["https://cdn.jsdelivr.net/npm/@iconify-json/test/icons.json", "https://cdn.jsdelivr.net/npm/@iconify-json/test/info.json"]);
  assert.equal(r.set.info.license.spdx, "MIT");
  await assert.rejects(load("test", { dir: empty, offline: true }), /--offline forbids/);
  await assert.rejects(load("nope", { dir: empty, fetchImpl: async () => ({ ok: false, status: 404 }) }), /no Iconify set with the prefix "nope"/);
  await assert.rejects(load("test", { dir: empty, fetchImpl: async () => { throw new Error("offline"); } }), /could not reach jsDelivr \(offline\)/);
});

test("the command measures a local set, says NOT MEASURED with exit 1 when it cannot, and exit 2 without a name", () => {
  const d = project();
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  const ok = run("test", "--dir", d, "--offline");
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /^MEASURED {2}test: 2 px/);
  assert.equal(JSON.parse(run("test", "--dir", d, "--json").stdout).strokes[0].px, 2);
  const bad = run("Lucide", "--dir", d, "--offline");
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /^NOT MEASURED {2}Lucide/);
  assert.equal(run().status, 2);
});

import { specimen, slug, licenceFile, creditLine, licenceText } from "../../plugins/branding/scripts/icon-specimens.mjs";
const SPECIMEN_CLI = path.join(here, "../../plugins/branding/scripts/icon-specimens.mjs");

test("a specimen is an inline svg that names its icon and its set; a missing icon gives nothing", () => {
  const s = specimen({ width: 24, height: 24, icons: { wrench: { body: '<path d="M0 0"/>' } } }, "Lucide", "wrench");
  assert.equal(s, '<svg class="icon" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="wrench" data-icon="wrench" data-icon-set="Lucide"><path d="M0 0"/></svg>');
  assert.equal(specimen({ icons: {} }, "Lucide", "nope"), null);
  assert.equal(slug("Material Symbols"), "material-symbols");
  assert.equal(licenceFile("Lucide"), "LICENSE-lucide.txt");
  assert.equal(creditLine({ set: "Lucide", spdx: "ISC", source: "https://lucide.dev" }), "Icons: Lucide, ISC, https://lucide.dev");
});

test("the licence text comes from the repository the set names, through jsDelivr, and says where it is from", async () => {
  const info = { name: "Lucide", license: { spdx: "ISC", url: "https://github.com/lucide-icons/lucide/blob/main/LICENSE" } };
  const urls = [];
  const text = await licenceText(info, { fetchImpl: async (u) => { urls.push(u); return { ok: true, text: async () => "ISC License\n\nCopyright (c) Lucide\n" }; } });
  assert.deepEqual(urls, ["https://cdn.jsdelivr.net/gh/lucide-icons/lucide@main/LICENSE"]);
  assert.match(text, /^Lucide icons, licence ISC\. Copied from https:\/\/github\.com\/lucide-icons\/lucide\/blob\/main\/LICENSE\n\nISC License/);
  await assert.rejects(licenceText(info, { offline: true }), /--offline forbids.*copy it from https:\/\/github\.com/);
  await assert.rejects(licenceText({ license: { url: "https://example.com/x" } }), /cannot be fetched: copy it from https:\/\/example\.com\/x/);
  await assert.rejects(licenceText({}), /names no licence file/);
  await assert.rejects(licenceText(info, { fetchImpl: async () => ({ ok: false, status: 404 }) }), /answered 404/);
});

test("the specimen command prints svgs and the credit line from a local package, refuses a licensed or custom set, and needs --brand", () => {
  const d = project();
  const brandFile = path.join(d, "brand.md");
  fs.writeFileSync(brandFile, text.replace('  - set: Lucide\n    licence: open\n    source: "https://lucide.dev"', '  - set: Test\n    licence: open\n    source: "https://example.org"'));
  const run = (...a) => spawnSync(process.execPath, [SPECIMEN_CLI, ...a], { encoding: "utf8" });
  const ok = run("Test", "a,c", "--brand", brandFile, "--dir", d);
  assert.equal(ok.status, 0);
  const lines = ok.stdout.trim().split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[0], /^<svg class="icon" viewBox="0 0 24 24".*data-icon="a" data-icon-set="Test"/);
  assert.equal(lines[2], "<!-- Icons: Test, ISC, https://example.org -->");
  assert.equal(run("Test", "zzz", "--brand", brandFile, "--dir", d).status, 1);
  fs.writeFileSync(brandFile, text.replace("    licence: open\n    source: \"https://lucide.dev\"", "    licence: licensed\n    source: \"https://lucide.dev\""));
  assert.match(run("Lucide", "a", "--brand", brandFile, "--dir", d).stderr, /licensed set: its icons are never copied/);
  fs.writeFileSync(brandFile, text.replace('  - set: Lucide\n    licence: open\n    source: "https://lucide.dev"', "  - set: Own\n    source: custom\n    path: assets/icons"));
  assert.match(run("Own", "a", "--brand", brandFile).stderr, /custom set: show its own files/);
  assert.equal(run("Test", "a").status, 2);
});
