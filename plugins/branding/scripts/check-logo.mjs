// Checks a logo SVG against the brand's palette; no dependencies.
//   node check-logo.mjs <logo.svg> <brand.md> [--mono]      exit 1 when a check fails
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

const NEUTRAL = new Set(["none", "currentcolor", "transparent", "inherit"]);

const normalise = (v) => {
  v = v.trim().toLowerCase();
  const m = v.match(/^#([0-9a-f]{3})$/);
  return m ? "#" + [...m[1]].map((c) => c + c).join("") : v;
};

export function colorsIn(svg) {
  const found = [];
  for (const m of svg.matchAll(/\b(?:fill|stroke|stop-color|color)="([^"]*)"/g)) found.push(m[1]);
  for (const m of svg.matchAll(/\b(?:fill|stroke|stop-color|color)\s*:\s*([^;"}]+)/g)) found.push(m[1]);
  return found.map(normalise).filter((v) => v && !v.startsWith("url(#"));
}

export function checkLogo(svg, brandText, { mono = false } = {}) {
  const { brand, errors } = parseBrand(brandText);
  const problems = errors.map((e) => `brand.md line ${e.line}: ${e.message}`);
  if (problems.length) return problems;
  const root = svg.match(/<svg\b[^>]*>/i);
  if (!root) return ["the file has no <svg> element"];
  if (!/\bviewBox="[^"]+"/.test(root[0])) problems.push("the <svg> has no viewBox, so it cannot scale");
  if (!/\brole="img"/.test(root[0]) || !(/\baria-label="[^"]+"/.test(root[0]) || /<title>[^<]+<\/title>/.test(svg))) problems.push('the <svg> needs role="img" and a name (aria-label or <title>)');
  if (/<script\b/i.test(svg) || /\son[a-z]+\s*=/i.test(svg) || /<foreignObject\b/i.test(svg)) problems.push("the logo holds a script, an event handler or a foreignObject");
  if (/(?:href|xlink:href)\s*=\s*["']\s*(?:https?:)?\/\//i.test(svg) || /url\(\s*["']?\s*(?:https?:)?\/\//i.test(svg) || /@import/i.test(svg)) problems.push("the logo points at an external resource");
  for (const t of svg.match(/<text\b[^>]*>/gi) || []) if (!/\btextLength=/.test(t)) problems.push("a <text> has no textLength, so its width depends on the font and the last letter can be cut off");

  const palette = new Set((Array.isArray(brand.front.colours) ? brand.front.colours : []).map((c) => c.hex.toLowerCase()));
  const used = new Set();
  for (const c of colorsIn(svg)) {
    if (NEUTRAL.has(c)) continue;
    used.add(c);
    if (!/^#[0-9a-f]{6}$/.test(c)) problems.push(`colour "${c}" is not a hex value`);
    else if (!palette.has(c)) problems.push(`colour ${c.toUpperCase()} is not in the palette of brand.md`);
  }
  if (used.size === 0) problems.push("the logo names no colour; give every shape an explicit fill or stroke from the palette");
  if (mono && used.size > 1) problems.push(`the one-colour version uses ${used.size} colours`);
  return [...new Set(problems)];
}

function main(argv) {
  const files = argv.filter((a) => !a.startsWith("--"));
  if (files.length !== 2) {
    console.error("usage: node check-logo.mjs <logo.svg> <brand.md> [--mono]");
    return 2;
  }
  const problems = checkLogo(fs.readFileSync(files[0], "utf8"), fs.readFileSync(files[1], "utf8"), { mono: argv.includes("--mono") });
  for (const p of problems) console.log(`FAIL  ${p}`);
  console.log(problems.length ? `FAILED: ${problems.length} problem(s)` : "OK");
  return problems.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
