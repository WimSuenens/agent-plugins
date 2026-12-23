// The feedback on a presentation.html: puts the page's feedback layer in the file, and reads the files readers send
// back. No dependencies.
//   node feedback.mjs add <presentation.html> <brand.md> [--labels <labels.json>]    rewrites the layer in the file
//   node feedback.mjs read <brand.md> <file.json or folder>...                        prints what was said, as JSON
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";
import { visibleText } from "./text.mjs";

const START = "<!-- branding-feedback:start -->";
const END = "<!-- branding-feedback:end -->";

export const LABELS = {
  en: {
    give: "Give feedback", feedback: "Feedback", prev: "Previous", next: "Next", close: "Close", change: "Proposed text", restore: "Restore original", agree: "Agree", remove: "Remove this decision",
    comment: "Comment", slideComment: "Comment on this slide", name: "Your name", general: "General comment", download: "Download feedback", send: "Name and download",
    open: "Open feedback", proposal: "proposal", removeMark: "proposed to remove", earlier: "You wrote this on an earlier text:", closed: "This decision is approved now. You had written:",
    useMine: "Use it on the new text", discard: "Discard it", needName: "Fill in your name before downloading.",
    badFile: "That file is not feedback on this brand.", replaceConfirm: "Opening this file replaces what you filled in here. Continue?",
    noStorage: "This browser does not keep your input. Download your feedback before you close the page.",
  },
  nl: {
    give: "Feedback geven", feedback: "Feedback", prev: "Vorige", next: "Volgende", close: "Sluiten", change: "Voorgestelde tekst", restore: "Origineel herstellen", agree: "Akkoord", remove: "Schrap deze beslissing",
    comment: "Opmerking", slideComment: "Opmerking bij deze slide", name: "Je naam", general: "Algemene opmerking", download: "Feedback downloaden", send: "Naam en download",
    open: "Feedback openen", proposal: "voorstel", removeMark: "voorstel: schrappen", earlier: "Dit schreef je bij een eerdere tekst:", closed: "Deze beslissing is intussen goedgekeurd. Je had geschreven:",
    useMine: "Gebruik het voor de nieuwe tekst", discard: "Gooi het weg", needName: "Vul je naam in voor je downloadt.",
    badFile: "Dat bestand is geen feedback op dit merk.", replaceConfirm: "Dit bestand openen vervangt wat je hier invulde. Doorgaan?",
    noStorage: "Deze browser bewaart je invoer niet. Download je feedback voor je de pagina sluit.",
  },
};

const oneLine = (v) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim();
export const stripLayer = (html) => html.replace(new RegExp(`${START}[\\s\\S]*?${END}\\n?`, "g"), "");
const decisionsOf = (brand) => brand.sections.flatMap((s) => s.decisions.map((d) => ({ id: `D${d.n}`, section: s.heading, status: d.status, text: d.text })));
const occurrences = (text, part) => (part ? text.split(part).length - 1 : 0);

// What the page must carry for the layer to work: every shown decision text in its own <span data-d="D<n>">.
export function markupProblems(html, brand) {
  const page = stripLayer(html);
  const decisions = decisionsOf(brand);
  const byId = new Map(decisions.map((d) => [d.id, d]));
  const marked = new Map();
  const problems = [];
  const spans = [...page.matchAll(/<span\b[^>]*?\sdata-d=["'](D\d+)["'][^>]*>([^<]*)<\/span>/g)];
  const attributes = page.match(/<[^>]*\sdata-d=["'][^"']*["'][^>]*>/g) || [];
  if (attributes.length > spans.length) problems.push("an element with data-d is not a <span> that holds only the decision's text");
  for (const [, id, inner] of spans) {
    const d = byId.get(id);
    if (!d) problems.push(`data-d="${id}" names a decision brand.md does not have`);
    else if (visibleText(inner) !== oneLine(d.text)) problems.push(`the text in data-d="${id}" is not the text of ${id}`);
    marked.set(id, (marked.get(id) || 0) + 1);
  }
  const text = visibleText(page);
  for (const d of decisions) {
    if (!marked.has(d.id)) problems.push(`${d.id} has no <span data-d="${d.id}">`);
    const own = oneLine(d.text);
    const inMarks = decisions.reduce((n, e) => n + (marked.get(e.id) || 0) * occurrences(oneLine(e.text), own), 0);
    if (marked.has(d.id) && occurrences(text, own) > inMarks) problems.push(`the text of ${d.id} is also shown outside a data-d span`);
  }
  if (!/<main[\s>][\s\S]*<section\b[^>]*\sid=/i.test(page)) problems.push("there is no <section id> inside <main> to comment on");
  return problems;
}

export function layerData(html) {
  const m = html.match(/<script type="application\/json" id="brf-data">([\s\S]*?)<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

// The problems of a finished presentation: its markup, and a layer that carries the decisions brand.md has now.
export function layerProblems(html, brand) {
  const problems = markupProblems(html, brand);
  const data = layerData(html);
  if (!data) problems.push("there is no feedback layer; run feedback.mjs add");
  else if (data.version !== Number(brand.front.version) || JSON.stringify(data.decisions) !== JSON.stringify(decisionsOf(brand))) problems.push("the feedback layer is older than brand.md; run feedback.mjs add");
  return problems;
}

export function addLayer(html, brand, labels = {}) {
  const language = String(brand.front.language);
  const own = { ...(LABELS[language.split("-")[0]] || {}), ...labels };
  const missing = Object.keys(LABELS.en).filter((k) => !own[k]);
  if (missing.length) return { problems: [`no labels for language "${language}": give --labels with ${missing.join(", ")}`] };
  const problems = markupProblems(html, brand);
  const page = stripLayer(html);
  const end = page.lastIndexOf("</body>");
  if (end < 0) problems.push("there is no </body>");
  if (problems.length) return { problems };
  const data = { brand: brand.front.name, version: Number(brand.front.version), language, labels: own, decisions: decisionsOf(brand) };
  const file = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8");
  const layer = [
    START,
    `<style id="brf-style">\n${file("./review-layer.css")}</style>`,
    `<script type="application/json" id="brf-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`,
    `<script id="brf-script">\n${file("./review-layer.js")}</script>`,
    END,
  ].join("\n");
  return { problems: [], html: `${page.slice(0, end)}${layer}\n${page.slice(end)}` };
}

// Puts the files readers sent next to brand.md. `files` is [{ file, text }].
export function readFeedback(brand, files) {
  const current = new Map(decisionsOf(brand).map((d) => [d.id, d]));
  const skipped = [];
  const latest = new Map();
  for (const { file, text } of files) {
    let f;
    try {
      f = JSON.parse(text);
    } catch {
      skipped.push({ file, reason: "not JSON" });
      continue;
    }
    if (f?.format !== "branding-feedback" || f.formatVersion !== 1) skipped.push({ file, reason: "not a feedback file of format 1" });
    else if (f.brand !== brand.front.name) skipped.push({ file, reason: `feedback on "${oneLine(f.brand)}", not on "${brand.front.name}"` });
    else {
      const name = oneLine(f.name) || file;
      const key = name.toLowerCase();
      const other = latest.get(key);
      const newer = !other || String(f.saved) > String(other.f.saved);
      if (other) skipped.push({ file: newer ? other.file : file, reason: `an older file of ${name}` });
      if (newer) latest.set(key, { file, name, f });
    }
  }

  const found = new Map();
  const slides = new Map();
  const general = [];
  const gone = [];
  for (const { name, f } of latest.values()) {
    if (oneLine(f.general)) general.push({ name, text: f.general.trim() });
    for (const s of Array.isArray(f.slides) ? f.slides : []) {
      if (!oneLine(s?.comment)) continue;
      const id = oneLine(s.id);
      if (!slides.has(id)) slides.set(id, { id, title: oneLine(s.title), comments: [] });
      slides.get(id).comments.push({ name, text: s.comment.trim() });
    }
    for (const e of Array.isArray(f.decisions) ? f.decisions : []) {
      if (!e || !/^D\d+$/.test(e.id)) continue;
      const original = oneLine(e.original);
      const proposal = oneLine(e.proposal) || null;
      const comment = typeof e.comment === "string" ? e.comment.trim() : "";
      const d = current.get(e.id);
      if (!d) {
        gone.push({ id: e.id, name, original, proposal, comment, agree: e.agree === true, remove: e.remove === true });
        continue;
      }
      if (!found.has(e.id)) found.set(e.id, { id: d.id, section: d.section, status: d.status, current: d.text, proposals: [], conflict: false, comments: [], agree: [], remove: [], earlier: [] });
      const out = found.get(e.id);
      const same = original === oneLine(d.text);
      const applied = proposal !== null && proposal === oneLine(d.text);
      if (proposal !== null) out.proposals.push({ name, text: proposal, original, state: applied ? "applied" : same ? "new" : "stale" });
      if (comment) out.comments.push(same ? { name, text: comment } : { name, text: comment, earlierText: original });
      for (const k of ["agree", "remove"]) {
        if (e[k] !== true || applied) continue;
        if (same) out[k].push(name);
        else out.earlier.push({ name, said: k, original });
      }
    }
  }
  const decisions = [...found.values()].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  for (const d of decisions) d.conflict = new Set(d.proposals.filter((p) => p.state !== "applied").map((p) => p.text)).size > 1;
  return {
    brand: brand.front.name,
    version: Number(brand.front.version),
    files: [...latest.values()].map(({ file, name, f }) => ({ file, name, version: f.version, saved: f.saved })),
    skipped,
    decisions,
    slides: [...slides.values()],
    general,
    gone,
  };
}

function loadBrand(file) {
  const { brand, errors } = parseBrand(fs.readFileSync(file, "utf8"));
  for (const e of errors) console.error(`brand.md line ${e.line}: ${e.message}`);
  return errors.length ? null : brand;
}

function main(argv) {
  const [command, ...rest] = argv;
  if (command === "add") {
    const at = rest.indexOf("--labels");
    const labels = at < 0 ? {} : JSON.parse(fs.readFileSync(rest.splice(at, 2)[1], "utf8"));
    const [htmlFile, brandFile] = rest;
    if (htmlFile && brandFile) {
      const brand = loadBrand(brandFile);
      if (!brand) return 1;
      const r = addLayer(fs.readFileSync(htmlFile, "utf8"), brand, labels);
      for (const p of r.problems) console.log(`FAIL  ${p}`);
      if (r.problems.length) return 1;
      fs.writeFileSync(htmlFile, r.html);
      console.log("OK: the feedback layer is in the file");
      return 0;
    }
  }
  if (command === "read" && rest.length > 1) {
    const [brandFile, ...targets] = rest;
    const brand = loadBrand(brandFile);
    if (!brand) return 1;
    const files = targets
      .flatMap((t) => (!fs.existsSync(t) ? [] : fs.statSync(t).isDirectory() ? fs.readdirSync(t).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(t, f)) : [t]))
      .map((file) => ({ file, text: fs.readFileSync(file, "utf8") }));
    console.log(JSON.stringify(readFeedback(brand, files), null, 2));
    return 0;
  }
  console.error("usage: node feedback.mjs add <presentation.html> <brand.md> [--labels <labels.json>]\n       node feedback.mjs read <brand.md> <file.json or folder>...");
  return 2;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
