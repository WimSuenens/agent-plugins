// tokens.mjs: branding/brand.tokens.json from brand.md. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { tokens, EXTENSION_KEY } from "../../plugins/branding/scripts/tokens.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(here, "fixtures/copperwire/brand.md");
const text = fs.readFileSync(FIX, "utf8");
const CLI = path.join(here, "../../plugins/branding/scripts/tokens.mjs");
const t = tokens(parseBrand(text).brand);

test("every colour of brand.md is a DTCG color token under its role, with an exact hex fallback", () => {
  assert.deepEqual(Object.keys(t.color), ["background", "text", "primary", "secondary", "highlight"]);
  assert.deepEqual(t.color.primary, { $type: "color", $value: { colorSpace: "srgb", components: [0.6118, 0.2392, 0.1059], alpha: 1, hex: "#9c3d1b" }, $description: "Copper" });
  for (const c of parseBrand(text).brand.front.colours) assert.equal(t.color[c.role].$value.hex, c.hex.toLowerCase());
});

test("every font is a fontFamily token under its role, and carries its licence", () => {
  assert.deepEqual(t.font.heading, { $type: "fontFamily", $value: ["Fraunces", "serif"], $description: "licence: open" });
  assert.deepEqual(t.font.body.$value, ["Inter", "sans-serif"]);
});

test("a font without a fallback stays the family alone; a fallback outside the generic families is an error", () => {
  const plain = tokens(parseBrand(text.replace("    fallback: serif\n", "")).brand);
  assert.equal(plain.font.heading.$value, "Fraunces");
  const bad = parseBrand(text.replace("fallback: serif", "fallback: Georgia"));
  assert.ok(bad.errors.some((e) => /fallback must be one of/.test(e.message)));
});

test("the root says where the tokens came from, with status and version", () => {
  assert.equal(EXTENSION_KEY, "io.github.wimsuenens.branding");
  assert.deepEqual(t.$extensions[EXTENSION_KEY], { name: "Copperwire", version: 1, status: "draft", source: "branding/brand.md", icons: [{ set: "Lucide", source: "https://lucide.dev", licence: "open" }] });
  assert.deepEqual(Object.keys(t.$extensions), [EXTENSION_KEY]);
  assert.match(t.$description, /Do not edit/);
});

test("the same brand.md gives the same tokens, byte for byte", () => {
  const run = () => spawnSync(process.execPath, [CLI, FIX], { encoding: "utf8" });
  assert.ok(run().stdout.length > 100);
  assert.equal(run().stdout, run().stdout);
  assert.deepEqual(JSON.parse(run().stdout), JSON.parse(JSON.stringify(t)));
});

test("a brand without colours or fonts gives a file without those groups", () => {
  const bare = text.replace(/colours:\n(?:  .*\n)+?fonts:/, "fonts:").replace(/fonts:\n(?:  .*\n)+?icons:/, "icons:");
  const b = tokens(parseBrand(bare).brand);
  assert.equal("color" in b, false);
  assert.equal("font" in b, false);
});

test("--out writes the file; a brand.md with an error writes nothing and exits 2", () => {
  const d = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "tokens-"));
  const out = path.join(d, "brand.tokens.json");
  assert.equal(spawnSync(process.execPath, [CLI, FIX, "--out", out]).status, 0);
  assert.equal(JSON.parse(fs.readFileSync(out, "utf8")).color.text.$value.hex, "#1d1b16");
  const bad = path.join(d, "brand.md");
  fs.writeFileSync(bad, text.replace("## Naming\n", ""));
  const out2 = path.join(d, "tokens2.json");
  assert.equal(spawnSync(process.execPath, [CLI, bad, "--out", out2]).status, 2);
  assert.equal(fs.existsSync(out2), false);
  assert.equal(spawnSync(process.execPath, [CLI]).status, 2);
});
