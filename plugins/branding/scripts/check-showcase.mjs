// Checks a presentation.html or a style-guide.html against its brand.md (references/format.md, last section); no dependencies.
//   node check-showcase.mjs <presentation.html> <brand.md>            exit 1 when a check fails
//   node check-showcase.mjs <style-guide.html> <brand.md> --guide     the extra checks of the style guide
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";
import { pairs } from "./contrast.mjs";
import { layerProblems, stripLayer } from "./feedback.mjs";
import { visibleText } from "./text.mjs";
import { licenceFile } from "./icon-specimens.mjs";

export { visibleText };

export const GUIDE_SECTIONS = ["essence", "voice", "logo", "colour", "type", "imagery", "applications", "checklist", "governance"];

export function checkShowcase(html, brandText, { guide = false, dir = null } = {}) {
  const { brand, errors: brandErrors } = parseBrand(brandText);
  const problems = brandErrors.map((e) => `brand.md line ${e.line}: ${e.message}`);
  if (problems.length) return problems;
  const f = brand.front;
  const lang = html.match(/<html[^>]*\slang=["']([^"']+)["']/i);
  if (!lang) problems.push("the <html> element has no lang attribute");
  else if (lang[1] !== f.language) problems.push(`lang is "${lang[1]}" but brand.md says language "${f.language}"`);
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) problems.push("there is no viewport meta tag");
  if (!/@media\s+print/i.test(stripLayer(html))) problems.push("there is no @media print rule");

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
  for (const m of html.matchAll(/<svg\b([^>]*)>\s*<use\b([^>]*)>/gi)) {
    if (!/\bviewBox\s*=/i.test(m[1])) problems.push("an <svg> that holds a <use> has no viewBox, so its height falls back to 150 px");
    if (!/\bwidth\s*=/i.test(m[2]) || !/\bheight\s*=/i.test(m[2])) problems.push("a <use> has no width and height, so the symbol does not scale to its <svg>");
  }
  problems.push(...iconProblems(html, Array.isArray(f.icons) ? f.icons : [], text, guide, dir));
  if (guide) problems.push(...checkGuide(html, brand, text, dir));
  else {
    problems.push(...layerProblems(html, brand));
    // The layer wraps each data-d span in a div, so a rule that takes the span as a direct child stops matching.
    const css = [...stripLayer(html).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
    for (const m of css.matchAll(/>\s*[\w.#-]*\[data-d\b[^\]]*\]/g)) problems.push(`a CSS rule selects a data-d span as a direct child (${m[0].trim()}); the feedback layer wraps it in div.brf-wrap`);
  }
  return problems;
}

const rx = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Icons on the page: the set is named, a copied library icon carries its credit line and licence file, a licensed set is never copied.
function iconProblems(html, icons, text, guide, dir) {
  const problems = [];
  for (const i of icons) {
    if (!text.includes(i.set)) problems.push(`the page does not name the icon set "${i.set}"`);
    if (guide && i.stroke && !text.includes(`${i.stroke} px`)) problems.push(`the guide does not state the icon stroke of ${i.stroke} px`);
    if (guide && i.size && !text.includes(`${i.size} px`)) problems.push(`the guide does not state the icon size of ${i.size} px`);
  }
  const shown = new Set([...html.matchAll(/<svg\b[^>]*\bdata-icon-set="([^"]*)"/g)].map((m) => m[1]));
  for (const name of shown) {
    const item = icons.find((i) => i.set === name);
    if (!item) problems.push(`an icon specimen names the set "${name}", which brand.md does not list under icons`);
    else if (item.source === "custom") continue;
    else if (item.licence === "licensed") problems.push(`the set "${name}" is licensed: its icons are never copied into a file`);
    else {
      if (!new RegExp(`Icons: ${rx(name)}, [^,\\n]+, ${rx(item.source)}`).test(text)) problems.push(`icons of "${name}" are shown without the line "Icons: ${name}, <licence>, ${item.source}"`);
      if (dir && !fs.existsSync(path.join(dir, "assets", "icons", licenceFile(name)))) problems.push(`icons of "${name}" are shown without assets/icons/${licenceFile(name)}`);
    }
  }
  return problems;
}

function checkGuide(html, brand, text, dir) {
  const f = brand.front;
  const problems = [];
  if (f.status !== "approved") problems.push("the style guide is made only from an approved brand; brand.md says status " + f.status);
  const root = html.match(/<html\b[^>]*>/i)?.[0] ?? "";
  if (!new RegExp(`data-brand-version="${f.version}"`).test(root)) problems.push(`the <html> element needs data-brand-version="${f.version}"`);
  if (!/data-brand-status="approved"/.test(root)) problems.push('the <html> element needs data-brand-status="approved"');
  for (const id of GUIDE_SECTIONS) if (!new RegExp(`\\bid="${id}"`).test(html)) problems.push(`the section id="${id}" is missing`);
  const colours = Array.isArray(f.colours) ? f.colours : [];
  for (const c of colours) {
    if (!text.toLowerCase().includes(c.hex.toLowerCase())) problems.push(`colour ${c.hex} does not appear`);
    if (!text.includes(c.name)) problems.push(`colour name "${c.name}" does not appear`);
  }
  for (const x of Array.isArray(f.fonts) ? f.fonts : []) if (!text.includes(x.family)) problems.push(`font "${x.family}" does not appear`);
  if (colours.length > 1) for (const r of pairs(colours)) if (!text.includes(`${r.ratio.toFixed(2)}:1`)) problems.push(`the contrast of ${r.a} on ${r.b} (${r.ratio.toFixed(2)}:1) does not appear`);
  const check = html.match(/<(?:section|div)\b[^>]*\bid="checklist"[\s\S]*?(?=<(?:section|div)\b[^>]*\bid="governance")/i)?.[0] ?? "";
  for (const s of brand.sections) for (const d of s.decisions) if (!new RegExp(`data-decision="D${d.n}"`).test(check)) problems.push(`the checklist has no question for D${d.n}`);
  if (dir) for (const m of html.matchAll(/\bhref="([^"#][^"]*)"/g)) if (!/^[a-z][a-z0-9+.-]*:/i.test(m[1]) && !fs.existsSync(path.resolve(dir, m[1]))) problems.push(`the link ${m[1]} points at a file that does not exist`);
  return problems;
}

function main(argv) {
  const [htmlFile, brandFile] = argv.filter((a) => !a.startsWith("--"));
  if (!htmlFile || !brandFile) {
    console.error("usage: node check-showcase.mjs <file.html> <brand.md> [--guide]");
    return 2;
  }
  const problems = checkShowcase(fs.readFileSync(htmlFile, "utf8"), fs.readFileSync(brandFile, "utf8"), { guide: argv.includes("--guide"), dir: path.dirname(htmlFile) });
  for (const p of problems) console.log(`FAIL  ${p}`);
  console.log(problems.length ? `FAILED: ${problems.length} problem(s)` : "OK");
  return problems.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
