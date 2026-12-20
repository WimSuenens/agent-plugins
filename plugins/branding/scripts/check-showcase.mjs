// Checks a presentation.html against its brand.md (contracts/471-brand-format.md, section 7); no dependencies.
//   node check-showcase.mjs <presentation.html> <brand.md>      exit 1 when a check fails
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", ndash: "–", mdash: "—", hellip: "…", laquo: "«", raquo: "»" };

export function visibleText(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

export function checkShowcase(html, brandText) {
  const { brand, errors: brandErrors } = parseBrand(brandText);
  const problems = brandErrors.map((e) => `brand.md line ${e.line}: ${e.message}`);
  if (problems.length) return problems;
  const f = brand.front;
  const lang = html.match(/<html[^>]*\slang=["']([^"']+)["']/i);
  if (!lang) problems.push("the <html> element has no lang attribute");
  else if (lang[1] !== f.language) problems.push(`lang is "${lang[1]}" but brand.md says language "${f.language}"`);
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) problems.push("there is no viewport meta tag");
  if (!/@media\s+print/i.test(html)) problems.push("there is no @media print rule");

  const external = [
    ...html.matchAll(/\b(?:src|href|poster|action)\s*=\s*["']\s*(?:https?:)?\/\/[^"']*/gi),
    ...html.matchAll(/url\(\s*["']?\s*(?:https?:)?\/\/[^)]*/gi),
    ...html.matchAll(/@import\s+(?:url\()?["']?\s*(?:https?:)?\/\//gi),
  ].map((m) => m[0].slice(0, 60));
  for (const e of external) problems.push(`external resource: ${e}`);

  const text = visibleText(html);
  for (const s of brand.sections) for (const d of s.decisions) if (!text.includes(d.text)) problems.push(`D${d.n} does not appear verbatim`);

  if (Array.isArray(f.logo) && f.logo.length) {
    const m = html.match(/data-logo-status=["']([^"']+)["']/);
    if (!m) problems.push("no element carries data-logo-status");
    else if (m[1] !== f.logo_status) problems.push(`data-logo-status is "${m[1]}" but brand.md says "${f.logo_status}"`);
    if (!/<svg[\s>]/i.test(html)) problems.push("the logo is not an inline <svg>");
  }
  return problems;
}

function main(argv) {
  const [htmlFile, brandFile] = argv;
  if (!htmlFile || !brandFile) {
    console.error("usage: node check-showcase.mjs <presentation.html> <brand.md>");
    return 2;
  }
  const problems = checkShowcase(fs.readFileSync(htmlFile, "utf8"), fs.readFileSync(brandFile, "utf8"));
  for (const p of problems) console.log(`FAIL  ${p}`);
  console.log(problems.length ? `FAILED: ${problems.length} problem(s)` : "OK");
  return problems.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
