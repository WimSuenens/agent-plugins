// WCAG contrast ratios for every pair of colours in branding/brand.md; no dependencies.
//   node contrast.mjs <brand.md> [--json]
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

const lin = (c) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

export function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// 7 AAA, 4.5 AA (body text), 3 AA-large (large text and interface parts), below that fail. Graded on the exact ratio.
export const grade = (r) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA-large" : "fail");

// A shown ratio never rounds up across a threshold: 4.499 shows as 4.49.
export const shown = (r) => Math.floor(r * 100) / 100;

export function pairs(colours) {
  const out = [];
  for (let i = 0; i < colours.length; i++)
    for (let j = i + 1; j < colours.length; j++) {
      const r = ratio(colours[i].hex, colours[j].hex);
      out.push({ a: colours[i].role, b: colours[j].role, aHex: colours[i].hex, bHex: colours[j].hex, ratio: shown(r), grade: grade(r) });
    }
  return out;
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error("usage: node contrast.mjs <brand.md> [--json]");
    return 2;
  }
  const { brand, errors } = parseBrand(fs.readFileSync(file, "utf8"));
  if (errors.length) {
    for (const e of errors) console.error(`ERROR  line ${e.line}: ${e.message}`);
    return 2;
  }
  const colours = Array.isArray(brand.front.colours) ? brand.front.colours : [];
  if (colours.length < 2) {
    console.error("brand.md has fewer than two colours; nothing to compare");
    return 2;
  }
  const rows = pairs(colours);
  if (argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
  else for (const r of rows) console.log(`${r.a.padEnd(12)} ${r.aHex}  on  ${r.b.padEnd(12)} ${r.bHex}  ${r.ratio.toFixed(2).padStart(5)}:1  ${r.grade}`);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
