// embed-fonts.mjs: open fonts of brand.md as base64 woff2. Run: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { embed, toWoff2, weightOf, readTables } from "../../plugins/branding/scripts/embed-fonts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(here, "../../plugins/branding/scripts/embed-fonts.mjs");
const brandText = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");

// A font made of arbitrary table bytes: enough for the wrapper, which never reads the glyphs.
function sfnt(tables, flavor = 0x00010000) {
  const head = Buffer.alloc(12 + 16 * tables.length);
  head.writeUInt32BE(flavor, 0);
  head.writeUInt16BE(tables.length, 4);
  let offset = head.length;
  const body = [];
  tables.forEach((t, i) => {
    head.write(t.tag, 12 + 16 * i, "latin1");
    head.writeUInt32BE(offset, 12 + 16 * i + 8);
    head.writeUInt32BE(t.data.length, 12 + 16 * i + 12);
    const padded = Buffer.concat([t.data, Buffer.alloc((4 - (t.data.length % 4)) % 4)]);
    body.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([head, ...body]);
}
const bytes = (n, seed) => Buffer.from(Array.from({ length: n }, (_, i) => (i * 7 + seed) & 255));
function fvar(min, max) {
  const b = Buffer.alloc(16 + 20);
  b.writeUInt16BE(1, 0); b.writeUInt16BE(16, 4); b.writeUInt16BE(1, 8); b.writeUInt16BE(20, 10);
  b.write("wght", 16, "latin1");
  b.writeInt32BE(min * 65536, 20); b.writeInt32BE(min * 65536, 24); b.writeInt32BE(max * 65536, 28);
  return b;
}
const os2 = (w) => { const b = Buffer.alloc(78); b.writeUInt16BE(w, 4); return b; };
const TABLES = [{ tag: "OS/2", data: os2(700) }, { tag: "TEST", data: bytes(33, 1) }, { tag: "glyf", data: bytes(1001, 2) }, { tag: "head", data: bytes(54, 3) }, { tag: "loca", data: bytes(40, 4) }];

test("the woff2 holds every table of the font unchanged, in the order of the file", () => {
  const src = sfnt(TABLES);
  const w = toWoff2(src);
  assert.equal(w.toString("latin1", 0, 4), "wOF2");
  assert.equal(w.readUInt32BE(4), 0x00010000);
  assert.equal(w.readUInt32BE(8), w.length);
  assert.equal(w.length % 4, 0);
  assert.equal(w.readUInt16BE(12), TABLES.length);
  assert.equal(w.readUInt32BE(16), src.length);
  // directory: OS/2 is index 6, an unknown tag is 0x3f plus its tag, glyf and loca carry the null transform (version 3).
  let at = 48;
  const flags = [];
  for (const t of TABLES) {
    const f = w[at++];
    flags.push(f);
    if ((f & 0x3f) === 0x3f) assert.equal(w.toString("latin1", at, (at += 4)), t.tag);
    while (w[at++] & 0x80); // UIntBase128 origLength
  }
  assert.deepEqual(flags, [6, 0x3f, 10 | 0xc0, 1, 11 | 0xc0]);
  const stream = w.subarray(at, at + w.readUInt32BE(20));
  assert.deepEqual(zlib.brotliDecompressSync(stream), Buffer.concat(TABLES.map((t) => t.data)));
});

test("a variable font gives its weight axis, a static one its weight class, a CFF font keeps its flavor", () => {
  assert.deepEqual(weightOf(sfnt([...TABLES, { tag: "fvar", data: fvar(100, 900) }])), [100, 900]);
  assert.deepEqual(weightOf(sfnt(TABLES)), [700, 700]);
  assert.deepEqual(weightOf(sfnt([{ tag: "head", data: bytes(54, 3) }])), [400, 400]);
  assert.equal(toWoff2(sfnt(TABLES, 0x4f54544f)).readUInt32BE(4), 0x4f54544f);
  assert.equal(readTables(sfnt(TABLES)).tables.length, 5);
  assert.throws(() => toWoff2(Buffer.from("not a font at all, really")), /not a TrueType or OpenType font/);
});

function project(fontsBlock, files = {}) {
  const d = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "embed-"));
  fs.mkdirSync(path.join(d, "assets/fonts"), { recursive: true });
  for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(d, name), data);
  const text = brandText.replace(/fonts:\n(?:  .*\n)+?icons:/, `fonts:\n${fontsBlock}icons:`);
  fs.writeFileSync(path.join(d, "brand.md"), text);
  return d;
}
const FONTS = "  - role: heading\n    family: Fraunces\n    licence: open\n    file: assets/fonts/F.ttf\n  - role: body\n    family: Inter\n    licence: licensed\n";

test("an open font with a file becomes an @font-face with base64 woff2; a licensed one is never embedded", () => {
  const d = project(FONTS, { "assets/fonts/F.ttf": sfnt([...TABLES, { tag: "fvar", data: fvar(300, 800) }]) });
  const { css, notes } = embed(fs.readFileSync(path.join(d, "brand.md"), "utf8"), d);
  assert.match(css, /^@font-face \{ font-family: "Fraunces"; font-style: normal; font-weight: 300 800; font-display: swap; src: url\(data:font\/woff2;base64,[A-Za-z0-9+/=]+\) format\("woff2"\); \}$/);
  assert.equal(css.includes("Inter"), false);
  assert.deepEqual(notes.map((n) => [n.family, n.embedded]), [["Fraunces", true], ["Inter", false]]);
  assert.match(notes[1].why, /never embedded/);
  assert.equal(Buffer.from(css.match(/base64,([^)]+)\)/)[1], "base64").toString("latin1", 0, 4), "wOF2");
});

test("a missing file, an unknown type, a woff2 file and a path outside the folder are each handled", () => {
  const woff2 = toWoff2(sfnt(TABLES));
  let d = project(FONTS);
  assert.match(embed(fs.readFileSync(path.join(d, "brand.md"), "utf8"), d).notes[0].why, /does not exist/);
  d = project(FONTS.replace("F.ttf", "F.woff2"), { "assets/fonts/F.woff2": woff2 });
  assert.equal(embed(fs.readFileSync(path.join(d, "brand.md"), "utf8"), d).notes[0].embedded, true);
  d = project(FONTS.replace("F.ttf", "F.eot"), { "assets/fonts/F.eot": "x" });
  assert.match(embed(fs.readFileSync(path.join(d, "brand.md"), "utf8"), d).notes[0].why, /not supported/);
  d = project(FONTS.replace("assets/fonts/F.ttf", "../F.ttf"));
  assert.throws(() => embed(fs.readFileSync(path.join(d, "brand.md"), "utf8"), d), /outside the branding folder/);
});

test("the command writes the CSS to a file or to stdout, reports each font on stderr, and exits 2 on a broken brand.md", () => {
  const d = project(FONTS, { "assets/fonts/F.ttf": sfnt(TABLES) });
  const out = path.join(d, "fonts.css");
  const r = spawnSync(process.execPath, [CLI, path.join(d, "brand.md"), "--out", out], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stderr, /EMBEDDED {2}Fraunces/);
  assert.match(r.stderr, /NOT EMBEDDED {2}Inter: licensed fonts are never embedded/);
  assert.match(fs.readFileSync(out, "utf8"), /^@font-face/);
  assert.equal(spawnSync(process.execPath, [CLI, path.join(d, "brand.md")], { encoding: "utf8" }).stdout, fs.readFileSync(out, "utf8"));
  fs.writeFileSync(path.join(d, "bad.md"), brandText.replace("## Naming\n", ""));
  assert.equal(spawnSync(process.execPath, [CLI, path.join(d, "bad.md")]).status, 2);
  assert.equal(spawnSync(process.execPath, [CLI]).status, 2);
});
