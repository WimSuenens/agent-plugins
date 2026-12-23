// Generates branding/brand.tokens.json (Design Tokens Community Group format, 2025.10) from branding/brand.md; no dependencies.
//   node tokens.mjs <brand.md> [--out <brand.tokens.json>]     JSON to stdout, or to the file
// The tokens are made from the brand file and never edited back into it.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

// The vendor key of $extensions: reverse domain notation, as the format recommends against clashes.
export const EXTENSION_KEY = "io.github.wimsuenens.branding";

export function tokens(brand) {
  const f = brand.front;
  const out = {
    $description: `Generated from branding/brand.md (${f.name}, version ${f.version}, ${f.status}). Do not edit: run the generator again.`,
    $extensions: { [EXTENSION_KEY]: { name: f.name, version: Number(f.version), status: f.status, source: "branding/brand.md" } },
  };
  const colours = Array.isArray(f.colours) ? f.colours : [];
  if (colours.length) {
    out.color = {};
    for (const c of colours) {
      const n = parseInt(c.hex.slice(1), 16);
      const comps = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Number((v / 255).toFixed(4)));
      out.color[c.role] = { $type: "color", $value: { colorSpace: "srgb", components: comps, alpha: 1, hex: c.hex.toLowerCase() }, $description: c.name };
    }
  }
  const icons = Array.isArray(f.icons) ? f.icons : [];
  if (icons.length) {
    out.$extensions[EXTENSION_KEY].icons = icons.map((i) => ({ set: i.set, source: i.source, ...(i.licence ? { licence: i.licence } : {}) }));
    const sized = icons.find((i) => i.size || i.stroke);
    if (sized) {
      out.icon = {};
      for (const k of ["size", "stroke"]) if (sized[k]) out.icon[k] = { $type: "dimension", $value: { value: Number(sized[k]), unit: "px" }, $description: `${sized.set}` };
    }
  }
  const fonts = Array.isArray(f.fonts) ? f.fonts : [];
  if (fonts.length) {
    out.font = {};
    for (const x of fonts) out.font[x.role] = { $type: "fontFamily", $value: x.fallback ? [x.family, x.fallback] : x.family, $description: `licence: ${x.licence}` };
  }
  return out;
}

function main(argv) {
  const out = argv.indexOf("--out");
  const outFile = out >= 0 ? argv[out + 1] : null;
  const skip = out >= 0 ? out + 1 : -1;
  const file = argv.find((a, i) => !a.startsWith("--") && i !== skip);
  if (!file || (out >= 0 && !outFile)) {
    console.error("usage: node tokens.mjs <brand.md> [--out <brand.tokens.json>]");
    return 2;
  }
  const { brand, errors } = parseBrand(fs.readFileSync(file, "utf8"));
  if (errors.length) {
    for (const e of errors) console.error(`ERROR  line ${e.line}: ${e.message}`);
    return 2;
  }
  const json = JSON.stringify(tokens(brand), null, 2) + "\n";
  if (outFile) fs.writeFileSync(outFile, json);
  else process.stdout.write(json);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
