// Turns the open fonts of branding/brand.md into @font-face rules with the font embedded as base64 woff2; no dependencies.
//   node embed-fonts.mjs <brand.md> [--out <css file>]     the CSS to stdout, or to the file; one line per font on stderr
// A font is embedded when its licence is open and it has a file under branding/. A .ttf or .otf is wrapped into woff2
// (Brotli, no table transform, so the glyphs are not changed); a .woff2 is used as it is. The file is not subset:
// give a subset file (for example the latin download of the font's page) when the size matters.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

// Table tags that have a one-byte index in the WOFF2 directory (W3C WOFF2, section 5.1).
const KNOWN = ["cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post", "cvt ", "fpgm", "glyf", "loca", "prep", "CFF ", "VORG", "EBDT", "EBLC", "gasp", "hdmx", "kern", "LTSH", "PCLT", "VDMX", "vhea", "vmtx", "BASE", "GDEF", "GPOS", "GSUB", "EBSC", "JSTF", "MATH", "CBDT", "CBLC", "COLR", "CPAL", "SVG ", "sbix", "acnt", "avar", "bdat", "bloc", "bsln", "cvar", "fdsc", "feat", "fmtx", "fvar", "gvar", "hsty", "just", "lcar", "mort", "morx", "opbd", "prop", "trak", "Zapf", "Silf", "Glat", "Gloc", "Feat", "Sill"];
export const LARGE = 200_000; // bytes of base64 above which a font is reported as large

const pad4 = (n) => (n + 3) & ~3;

function base128(n) {
  const out = [n & 0x7f];
  for (n = Math.floor(n / 128); n > 0; n = Math.floor(n / 128)) out.unshift((n & 0x7f) | 0x80);
  return Buffer.from(out);
}

export function readTables(sfnt) {
  const flavor = sfnt.readUInt32BE(0);
  if (flavor !== 0x00010000 && flavor !== 0x4f54544f && flavor !== 0x74727565) throw new Error("not a TrueType or OpenType font (a .ttc collection is not supported)");
  const count = sfnt.readUInt16BE(4);
  const tables = [];
  for (let i = 0; i < count; i++) {
    const at = 12 + 16 * i;
    const tag = sfnt.toString("latin1", at, at + 4);
    const offset = sfnt.readUInt32BE(at + 8);
    const length = sfnt.readUInt32BE(at + 12);
    if (offset + length > sfnt.length) throw new Error(`table "${tag}" runs past the end of the file`);
    tables.push({ tag, data: sfnt.subarray(offset, offset + length) });
  }
  return { flavor, tables };
}

export function toWoff2(sfnt) {
  const { flavor, tables } = readTables(sfnt);
  const dir = [];
  for (const t of tables) {
    const index = KNOWN.indexOf(t.tag);
    // glyf and loca: transform version 3 is the null transform. Every other table: version 0 is no transform.
    const flags = index < 0 ? 0x3f : index | (t.tag === "glyf" || t.tag === "loca" ? 0xc0 : 0);
    dir.push(Buffer.from([flags]), index < 0 ? Buffer.from(t.tag, "latin1") : Buffer.alloc(0), base128(t.data.length));
  }
  const body = Buffer.concat(tables.map((t) => t.data));
  const compressed = zlib.brotliCompressSync(body, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
      [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_FONT,
      [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length,
    },
  });
  const directory = Buffer.concat(dir);
  const totalSfntSize = 12 + 16 * tables.length + tables.reduce((n, t) => n + pad4(t.data.length), 0);
  const length = pad4(48 + directory.length + compressed.length);
  const head = Buffer.alloc(48);
  head.write("wOF2", 0, "latin1");
  head.writeUInt32BE(flavor, 4);
  head.writeUInt32BE(length, 8);
  head.writeUInt16BE(tables.length, 12);
  head.writeUInt32BE(totalSfntSize, 16);
  head.writeUInt32BE(compressed.length, 20);
  return Buffer.concat([head, directory, compressed, Buffer.alloc(length - 48 - directory.length - compressed.length)]);
}

// The weight range a font file offers: the wght axis of a variable font, else the weight class of the OS/2 table.
export function weightOf(sfnt) {
  const { tables } = readTables(sfnt);
  const fvar = tables.find((t) => t.tag === "fvar")?.data;
  if (fvar) {
    const first = fvar.readUInt16BE(4), count = fvar.readUInt16BE(8), size = fvar.readUInt16BE(10);
    for (let i = 0; i < count; i++) {
      const at = first + i * size;
      if (fvar.toString("latin1", at, at + 4) === "wght") return [Math.round(fvar.readInt32BE(at + 4) / 65536), Math.round(fvar.readInt32BE(at + 12) / 65536)];
    }
  }
  const os2 = tables.find((t) => t.tag === "OS/2")?.data;
  const w = os2 && os2.length >= 6 ? os2.readUInt16BE(4) : 400;
  return [w, w];
}

export function fontFace(family, woff2, [lo, hi]) {
  return `@font-face { font-family: "${family}"; font-style: normal; font-weight: ${lo === hi ? lo : `${lo} ${hi}`}; font-display: swap; src: url(data:font/woff2;base64,${woff2.toString("base64")}) format("woff2"); }`;
}

// The CSS for every open font with a file, and a note for every font of the brand: embedded, or why not.
export function embed(brandText, dir) {
  const { brand, errors } = parseBrand(brandText);
  if (errors.length) throw new Error(`brand.md line ${errors[0].line}: ${errors[0].message}`);
  const css = [];
  const notes = [];
  for (const x of Array.isArray(brand.front.fonts) ? brand.front.fonts : []) {
    if (x.licence !== "open") notes.push({ family: x.family, embedded: false, why: x.licence === "licensed" ? "licensed fonts are never embedded" : "a system font needs no file" });
    else if (!x.file) notes.push({ family: x.family, embedded: false, why: "no file in brand.md" });
    else {
      const file = path.resolve(dir, x.file);
      if (path.relative(dir, file).startsWith("..")) throw new Error(`the font file of ${x.family} is outside the branding folder`);
      if (!fs.existsSync(file)) notes.push({ family: x.family, embedded: false, why: `${x.file} does not exist` });
      else {
        const raw = fs.readFileSync(file);
        const ext = path.extname(file).toLowerCase();
        if (ext !== ".woff2" && ext !== ".ttf" && ext !== ".otf") notes.push({ family: x.family, embedded: false, why: `${ext || "this file type"} is not supported; give a .ttf, .otf or .woff2` });
        else {
          const woff2 = ext === ".woff2" ? raw : toWoff2(raw);
          const weight = ext === ".woff2" ? [400, 400] : weightOf(raw);
          css.push(fontFace(x.family, woff2, weight));
          notes.push({ family: x.family, embedded: true, bytes: woff2.length, base64: Math.ceil(woff2.length / 3) * 4, weight, large: Math.ceil(woff2.length / 3) * 4 > LARGE, wrapped: ext !== ".woff2" });
        }
      }
    }
  }
  return { css: css.join("\n"), notes };
}

function main(argv) {
  const out = argv.indexOf("--out");
  const outFile = out >= 0 ? argv[out + 1] : null;
  const file = argv.find((a, i) => !a.startsWith("--") && i !== (out >= 0 ? out + 1 : -1));
  if (!file || (out >= 0 && !outFile)) {
    console.error("usage: node embed-fonts.mjs <brand.md> [--out <css file>]");
    return 2;
  }
  let result;
  try {
    result = embed(fs.readFileSync(file, "utf8"), path.dirname(file));
  } catch (e) {
    console.error(`ERROR  ${e.message}`);
    return 2;
  }
  for (const n of result.notes) {
    if (!n.embedded) console.error(`NOT EMBEDDED  ${n.family}: ${n.why}`);
    else console.error(`EMBEDDED  ${n.family}  ${n.weight[0] === n.weight[1] ? n.weight[0] : n.weight.join("-")}  ${(n.base64 / 1024).toFixed(0)} KB as base64${n.large ? "  LARGE: use a subset file of this font when the size matters" : ""}`);
  }
  if (outFile) fs.writeFileSync(outFile, result.css + "\n");
  else if (result.css) process.stdout.write(result.css + "\n");
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
