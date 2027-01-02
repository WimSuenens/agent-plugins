// Reads and checks branding/brand.md. The format is contracts/471-brand-format.md; no dependencies.
//   node brand.mjs check <brand.md>    errors and warnings with line numbers; exit 1 on an error
//   node brand.mjs parse <brand.md>    the parsed brand as JSON
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HEADINGS = ["Purpose", "Audience", "Positioning", "Personality and tone", "Core message", "Rules", "Naming", "Logo", "Colour", "Type", "Imagery", "Changes"];
export const STATUSES = ["draft", "approved"];
export const DECISION_STATUSES = ["draft", "assumption", "approved"];
export const LICENCES = ["open", "licensed", "system"];
export const FALLBACKS = ["serif", "sans-serif", "monospace", "system-ui", "cursive", "fantasy"];
export const LOGO_STATUSES = ["concept", "final"];
const SCALARS = ["format", "status", "version", "language", "name", "logo_status"];
const LISTS = { colours: ["role", "name", "hex"], fonts: ["role", "family", "licence"], logo: ["variant", "path"], icons: ["set", "source"] };
const OPTIONAL = { colours: [], fonts: ["file", "fallback"], logo: [], icons: ["licence", "path", "size", "stroke"] };

function unquote(v) {
  v = v.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1).replace(/\\"/g, '"');
  return v;
}

// An icons item: a library set names its licence and a URL; a custom set names its folder under branding/.
function iconProblems(it, err) {
  const custom = it.source === "custom";
  if (it.source && !custom && !/^https?:\/\/\S+$/.test(it.source)) err(it._line, `icons source must be a URL or custom, not "${it.source}"`);
  if (!custom && !it.licence) err(it._line, 'icons item is missing "licence"');
  if (it.licence && !LICENCES.includes(it.licence)) err(it._line, `licence must be open, licensed or system, not "${it.licence}"`);
  if (custom && !it.path) err(it._line, 'a custom icons item needs a "path"');
  if (it.path && (path.isAbsolute(it.path) || it.path.split(/[\\/]/).includes(".."))) err(it._line, `icons path must stay under branding/, not "${it.path}"`);
  for (const k of ["size", "stroke"]) if (it[k] !== undefined && !/^\d+(\.\d+)?$/.test(it[k])) err(it._line, `icons ${k} must be a number of px, not "${it[k]}"`);
}

function parseFront(lines, firstLine, errors) {
  const data = {};
  let list = null;
  let item = null;
  lines.forEach((raw, i) => {
    const n = firstLine + i;
    if (raw.trim() === "" || raw.trim().startsWith("#")) return;
    let m;
    if ((m = raw.match(/^([a-z_]+):(?:\s+(.*))?$/))) {
      list = null;
      item = null;
      if (m[2] === undefined || m[2] === "") {
        data[m[1]] = [];
        list = m[1];
      } else data[m[1]] = unquote(m[2]);
    } else if (list && (m = raw.match(/^ {2}- ([a-z_]+):\s*(.*)$/))) {
      item = { _line: n, [m[1]]: unquote(m[2]) };
      data[list].push(item);
    } else if (list && item && (m = raw.match(/^ {4}([a-z_]+):\s*(.*)$/))) {
      item[m[1]] = unquote(m[2]);
    } else errors.push({ line: n, message: "front matter line is outside the supported subset" });
  });
  return data;
}

export function parseBrand(text) {
  const errors = [];
  const warnings = [];
  const err = (line, message) => errors.push({ line, message });
  const warn = (line, message) => warnings.push({ line, message });
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const brand = { front: {}, sections: [], changes: [] };
  const end = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  if (end < 0) {
    err(1, "the file must start with a front matter between two --- lines");
    return { brand, errors, warnings };
  }
  const f = parseFront(lines.slice(1, end), 2, errors);
  brand.front = f;

  for (const k of SCALARS.filter((k) => !["logo_status"].includes(k))) {
    if (typeof f[k] !== "string" || f[k] === "") err(1, `front matter key "${k}" is missing`);
  }
  if (typeof f.format === "string" && f.format !== "1") err(1, `format must be 1, not "${f.format}"`);
  if (typeof f.status === "string" && !STATUSES.includes(f.status)) err(1, `status must be draft or approved, not "${f.status}"`);
  if (typeof f.version === "string" && !/^[1-9]\d*$/.test(f.version)) err(1, `version must be a whole number of at least 1, not "${f.version}"`);
  if (typeof f.language === "string" && f.language !== "" && !/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(f.language)) err(1, `language must be a code like nl or pt-BR, not "${f.language}"`);
  for (const k of Object.keys(f)) {
    if (!SCALARS.includes(k) && !(k in LISTS)) warn(1, `unknown front matter key "${k}" is ignored`);
    if (SCALARS.includes(k) && Array.isArray(f[k])) err(1, `"${k}" must be a single value`);
    if (k in LISTS && !Array.isArray(f[k])) err(1, `"${k}" must be a list`);
  }

  for (const [key, required] of Object.entries(LISTS)) {
    const items = Array.isArray(f[key]) ? f[key] : [];
    const seen = new Set();
    for (const it of items) {
      for (const r of required) if (!it[r]) err(it._line, `${key} item is missing "${r}"`);
      for (const k of Object.keys(it)) if (k !== "_line" && !required.includes(k) && !OPTIONAL[key].includes(k)) warn(it._line, `unknown key "${k}" in ${key} item is ignored`);
      const id = key === "logo" ? it.variant : key === "icons" ? it.set : it.role;
      if (id) {
        if (seen.has(id)) err(it._line, `${key} has "${id}" twice`);
        seen.add(id);
      }
      if (key === "colours" && it.hex && !/^#[0-9A-Fa-f]{6}$/.test(it.hex)) err(it._line, `hex must be #RRGGBB, not "${it.hex}"`);
      if (key === "fonts" && it.licence && !LICENCES.includes(it.licence)) err(it._line, `licence must be open, licensed or system, not "${it.licence}"`);
      if (key === "icons") iconProblems(it, err);
      if (key === "fonts" && it.fallback && !FALLBACKS.includes(it.fallback)) err(it._line, `fallback must be one of ${FALLBACKS.join(", ")}, not "${it.fallback}"`);
    }
  }
  const colours = Array.isArray(f.colours) ? f.colours : [];
  if (colours.length) for (const role of ["background", "text"]) if (!colours.some((c) => c.role === role)) err(1, `colours needs a "${role}" role`);
  const logos = Array.isArray(f.logo) ? f.logo : [];
  if (logos.length && !LOGO_STATUSES.includes(f.logo_status)) err(1, "logo_status must be concept or final when logo has an item");
  if (f.logo_status !== undefined && !LOGO_STATUSES.includes(f.logo_status)) err(1, `logo_status must be concept or final, not "${f.logo_status}"`);

  // body
  let current = null;
  const seenHeadings = [];
  const seenNumbers = new Set();
  lines.slice(end + 1).forEach((raw, i) => {
    const n = end + 2 + i;
    let m;
    if ((m = raw.match(/^## (.+?)\s*$/))) {
      const heading = m[1];
      if (HEADINGS.includes(heading)) {
        if (seenHeadings.includes(heading)) err(n, `heading "${heading}" appears twice`);
        seenHeadings.push(heading);
        current = { heading, decisions: [] };
        brand.sections.push(current);
      } else {
        warn(n, `extra heading "${heading}" is ignored`);
        current = null;
      }
      return;
    }
    if (/^- D\d/.test(raw)) {
      const d = raw.match(/^- D(\d+) \[(draft|assumption|approved)\] (\S.*)$/);
      if (!d) return err(n, "malformed decision line; expected: - D<n> [draft|assumption|approved] <text>");
      if (!current || current.heading === "Changes") return err(n, `decision D${d[1]} is not under one of the ${HEADINGS.length - 1} sections above Changes`);
      const num = Number(d[1]);
      if (seenNumbers.has(num)) err(n, `decision D${num} appears twice`);
      seenNumbers.add(num);
      current.decisions.push({ n: num, status: d[2], text: d[3].trim(), line: n });
    } else if (/^- confirmed\b/.test(raw)) {
      const c = raw.match(/^- confirmed \((\d{4}-\d{2}-\d{2})\): D(\d+) (\S.*)$/);
      if (!c) return err(n, "malformed confirmation line; expected: - confirmed (<YYYY-MM-DD>): D<n> <how>");
      if (!current || current.heading !== "Changes") return err(n, "a confirmation line belongs under the Changes heading");
    } else if (/^- v\d/.test(raw)) {
      const c = raw.match(/^- v(\d+) \((\d{4}-\d{2}-\d{2})\): (\S.*)$/);
      if (!c) return err(n, "malformed change line; expected: - v<n> (<YYYY-MM-DD>): <text>");
      if (!current || current.heading !== "Changes") return err(n, "a change line belongs under the Changes heading");
      brand.changes.push({ version: Number(c[1]), date: c[2], text: c[3].trim(), line: n });
    }
  });

  const expected = HEADINGS.filter((h) => seenHeadings.includes(h));
  for (const h of HEADINGS) if (!seenHeadings.includes(h)) err(1, `heading "## ${h}" is missing`);
  if (seenHeadings.filter((h) => HEADINGS.includes(h)).join("|") !== expected.join("|")) err(1, `headings are out of order; the order is ${HEADINGS.join(", ")}`);

  // status mirror
  const body = brand.sections.filter((s) => s.heading !== "Changes");
  const decisions = body.flatMap((s) => s.decisions);
  const empty = body.filter((s) => s.decisions.length === 0).map((s) => s.heading);
  const allApproved = decisions.length > 0 && empty.length === 0 && decisions.every((d) => d.status !== "draft");
  if (f.status === "approved" && !allApproved) {
    for (const d of decisions.filter((d) => d.status === "draft")) err(d.line, `status is approved but D${d.n} is draft`);
    for (const h of empty) err(1, `status is approved but "${h}" has no decision`);
    if (decisions.length === 0) err(1, "status is approved but there is no decision");
  }
  if (f.status === "draft" && allApproved) err(1, "every decision is approved, so status must be approved");
  if (f.status === "draft") for (const h of empty) warn(1, `"${h}" has no decision yet`);

  // version and changes
  const v = Number(f.version);
  let prev = 1;
  for (const c of brand.changes) {
    if (c.version <= prev) err(c.line, `change v${c.version} does not increase (the last was v${prev})`);
    prev = Math.max(prev, c.version);
  }
  if (v > 1 && (brand.changes.length === 0 || brand.changes[brand.changes.length - 1].version !== v)) err(1, `version is ${v}, so the last line under Changes must be v${v}`);

  return { brand, errors, warnings };
}

export const checkBrand = parseBrand;

function main(argv) {
  const [cmd, file] = argv;
  if (!["check", "parse"].includes(cmd) || !file) {
    console.error("usage: node brand.mjs check|parse <brand.md>");
    return 2;
  }
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (e) {
    console.error(`cannot read ${file}: ${e.code}`);
    return 2;
  }
  const { brand, errors, warnings } = parseBrand(text);
  if (cmd === "parse") {
    console.log(JSON.stringify({ ...brand, errors, warnings }, null, 2));
    return errors.length ? 1 : 0;
  }
  for (const e of errors) console.log(`ERROR  line ${e.line}: ${e.message}`);
  for (const w of warnings) console.log(`WARN   line ${w.line}: ${w.message}`);
  const body = brand.sections.filter((s) => s.heading !== "Changes");
  const count = body.reduce((a, s) => a + s.decisions.length, 0);
  const approved = body.reduce((a, s) => a + s.decisions.filter((d) => d.status === "approved").length, 0);
  const assumed = body.reduce((a, s) => a + s.decisions.filter((d) => d.status === "assumption").length, 0);
  const tail = assumed ? `, ${assumed} ${assumed === 1 ? "assumption" : "assumptions"}` : "";
  console.log(errors.length ? `FAILED: ${errors.length} error(s)` : `OK: ${count} decisions (${approved} approved${tail}), ${body.filter((s) => s.decisions.length).length} of ${body.length} sections filled`);
  return errors.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
