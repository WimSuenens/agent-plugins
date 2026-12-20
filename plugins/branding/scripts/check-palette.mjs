// Checks that a template uses only the brand's colours (and, for HTML, only its fonts); no dependencies.
//   node check-palette.mjs <file> <brand.md>     .html .htm .svg .css, or .pptx .docx (read with the unzip tool)
// Exit 1 on a problem; warnings (a default Office theme colour that nothing uses) do not fail.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

const NAMED = ["white", "black", "red", "blue", "green", "gray", "grey", "silver", "navy", "orange", "yellow", "purple", "pink", "brown", "teal"];
const COLOR_PROPS = "--[\\w-]+|color|background(?:-color|-image)?|border(?:-[a-z]+)*|outline(?:-color)?|fill|stroke|stop-color|box-shadow|text-shadow|caret-color|accent-color|bgcolor";

const norm = (h) => {
  h = h.toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(h)) return "#" + [...h.slice(1)].map((c) => c + c).join("");
  return h;
};

// Colour values in the declarations and attributes of HTML, SVG and CSS. Anchors such as href="#add" are not colours.
export function webColours(text) {
  const out = [];
  const re = new RegExp(`(?:^|[;{\\s"'])(${COLOR_PROPS})\\s*[:=]\\s*["']?([^;}"'<>]*)`, "gi");
  for (const m of text.matchAll(re)) {
    const value = m[2];
    for (const h of value.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) out.push({ kind: "hex", value: norm(h[0]) });
    for (const f of value.matchAll(/\b(rgba?|hsla?)\(/gi)) out.push({ kind: "function", value: f[1].toLowerCase() + "()" });
    for (const w of value.matchAll(/\b([a-z]+)\b/gi)) if (NAMED.includes(w[1].toLowerCase()) && !/^--/.test(m[1])) out.push({ kind: "name", value: w[1].toLowerCase() });
  }
  return out;
}

export function webFonts(text) {
  const out = [];
  for (const m of text.matchAll(/(?:^|[;{\s"'])font-family\s*:\s*([^;}<]*)/gi)) {
    const v = m[1].trim();
    const first = /^["']/.test(v) ? v.slice(1).split(v[0])[0].trim() : v.split(/[,"']/)[0].trim();
    if (first && !/^(inherit|initial|unset|var\()/i.test(first)) out.push(first);
  }
  return out;
}

// Colours in the XML parts of an Office file, by the elements and attributes that hold a colour.
export function officeColours(xml) {
  const out = [];
  for (const m of xml.matchAll(/<a:srgbClr\s+val="([0-9A-Fa-f]{6})"/g)) out.push("#" + m[1].toLowerCase());
  for (const m of xml.matchAll(/<w:color\b[^>]*\bw:val="([0-9A-Fa-f]{6})"/g)) out.push("#" + m[1].toLowerCase());
  for (const m of xml.matchAll(/\bw:(?:fill|color)="([0-9A-Fa-f]{6})"/g)) out.push("#" + m[1].toLowerCase());
  return out;
}

function zipParts(file) {
  const names = execFileSync("unzip", ["-Z1", file], { encoding: "utf8" }).split("\n").filter((n) => n.endsWith(".xml"));
  return names.map((n) => ({ name: n, xml: execFileSync("unzip", ["-p", file, n], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }) }));
}

export function checkPalette(file, brandText) {
  const { brand, errors } = parseBrand(brandText);
  if (errors.length) return { problems: errors.map((e) => `brand.md line ${e.line}: ${e.message}`), warnings: [], notChecked: [] };
  const palette = new Set((Array.isArray(brand.front.colours) ? brand.front.colours : []).map((c) => c.hex.toLowerCase()));
  const families = (Array.isArray(brand.front.fonts) ? brand.front.fonts : []).map((f) => f.family.toLowerCase());
  const problems = [];
  const warnings = [];
  const notChecked = [];
  if (palette.size === 0) return { problems: ["brand.md has no colours; run /branding:identity first"], warnings, notChecked };
  const ext = path.extname(file).toLowerCase();
  const seen = new Set();
  const note = (list, msg) => { if (!seen.has(msg)) { seen.add(msg); list.push(msg); } };

  if ([".html", ".htm", ".svg", ".css"].includes(ext)) {
    const text = fs.readFileSync(file, "utf8");
    for (const c of webColours(text)) {
      if (c.kind === "hex" && !palette.has(c.value) && !(c.value.length === 9 && palette.has(c.value.slice(0, 7)))) note(problems, `colour ${c.value.toUpperCase()} is not in the palette`);
      if (c.kind === "function") note(problems, `${c.value} is not checked; write the palette hex instead`);
      if (c.kind === "name") note(problems, `the colour name "${c.value}" is not in the palette; write the palette hex`);
    }
    if (ext !== ".svg" && ext !== ".css") {
      for (const f of webFonts(text)) if (!families.includes(f.toLowerCase())) note(problems, `font "${f}" leads a font-family but is not one of the brand fonts`);
    } else notChecked.push("fonts");
  } else if ([".pptx", ".docx"].includes(ext)) {
    let parts;
    try {
      parts = zipParts(file);
    } catch (e) {
      return { problems: [`cannot read ${path.basename(file)} with the unzip tool (${e.code || "failed"})`], warnings, notChecked };
    }
    for (const p of parts) {
      const isTheme = /\/theme\//.test(p.name);
      for (const c of officeColours(p.xml)) if (!palette.has(c)) note(isTheme ? warnings : problems, `${isTheme ? "theme " : ""}colour ${c.toUpperCase()} (${p.name}) is not in the palette`);
    }
    notChecked.push("fonts");
  } else {
    return { problems: [`no check for ${ext || "this file type"}`], warnings, notChecked };
  }
  return { problems, warnings, notChecked };
}

function main(argv) {
  const [file, brandFile] = argv;
  if (!file || !brandFile) {
    console.error("usage: node check-palette.mjs <file> <brand.md>");
    return 2;
  }
  const r = checkPalette(file, fs.readFileSync(brandFile, "utf8"));
  for (const p of r.problems) console.log(`FAIL  ${p}`);
  for (const w of r.warnings) console.log(`WARN  ${w}`);
  if (r.notChecked.length) console.log(`NOTE  not checked: ${r.notChecked.join(", ")}`);
  console.log(r.problems.length ? `FAILED: ${r.problems.length} problem(s)` : "OK");
  return r.problems.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
