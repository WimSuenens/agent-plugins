// Writes a lo-fi layout mockup as an Excalidraw file and reads the owner's answer back from it; no dependencies.
//   node mockup.mjs write <spec.json> <out.excalidraw>   never overwrites an existing file
//   node mockup.mjs read <file.excalidraw>               JSON to stdout
// The spec is { type, labels?: {choice, feedback, overall}, variants: [{ id, name, sections: [{ id, label, width, height,
// blocks: [{ kind, label?, x, y, w, h }] }] }] }. width and height give the page's proportion; x, y, w, h are fractions of it.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const KINDS = ["title", "text", "logo", "image", "box", "line"];
const PAGE_W = 360;
const PAGE_MAX_H = 640;
const COLUMN_GAP = 100;
const ROW_GAP = 48;
const FEEDBACK_H = 90;
const CHOICE_H = 110;

export function specErrors(spec) {
  const errors = [];
  if (!spec || typeof spec !== "object") return ["the spec is not an object"];
  if (!spec.type) errors.push("type is missing");
  if (!Array.isArray(spec.variants) || spec.variants.length < 1 || spec.variants.length > 3) return [...errors, "variants must hold 1 to 3 variants"];
  const seen = new Set();
  for (const v of spec.variants) {
    if (!/^[\w-]+$/.test(v.id ?? "")) errors.push(`variant id "${v.id}" must be letters, digits, _ or -`);
    if (seen.has(v.id)) errors.push(`variant id "${v.id}" appears twice`);
    seen.add(v.id);
    if (!Array.isArray(v.sections) || !v.sections.length) {
      errors.push(`variant ${v.id} has no sections`);
      continue;
    }
    const sections = new Set();
    for (const s of v.sections) {
      const at = `${v.id}/${s.id}`;
      if (!/^[\w-]+$/.test(s.id ?? "") || s.id === "overall") errors.push(`section id "${s.id}" in variant ${v.id} is not usable`);
      if (sections.has(s.id)) errors.push(`section ${at} appears twice`);
      sections.add(s.id);
      if (!(s.width > 0 && s.height > 0)) errors.push(`section ${at} needs a width and a height above 0`);
      for (const [i, b] of (s.blocks ?? []).entries()) {
        if (!KINDS.includes(b.kind)) errors.push(`${at} block ${i}: kind "${b.kind}" is not one of ${KINDS.join(", ")}`);
        const inside = [b.x, b.y, b.w, b.h].every((n) => typeof n === "number" && n >= 0 && n <= 1) && b.x + b.w <= 1.001 && b.y + b.h <= 1.001;
        if (!inside) errors.push(`${at} block ${i}: x, y, w, h must be fractions that stay inside the page`);
      }
    }
  }
  return errors;
}

function builder() {
  const elements = [];
  let n = 0;
  const base = (id, type, x, y, width, height, mockup, extra = {}) => {
    n += 1;
    const el = {
      id, type, x, y, width, height, angle: 0, strokeColor: "#495057", backgroundColor: "transparent", fillStyle: "solid",
      strokeWidth: 1, strokeStyle: "solid", roughness: 0, opacity: 100, groupIds: [], frameId: null, roundness: null,
      seed: n, version: 1, versionNonce: n, isDeleted: false, boundElements: [], updated: 1, link: null, locked: false,
      customData: { mockup }, ...extra,
    };
    elements.push(el);
    return el;
  };
  const text = (id, value, x, y, width, mockup, { size = 16, align = "left", vertical = "top", containerId = null, locked = false } = {}) => {
    const height = value.split("\n").length * size * 1.25;
    return base(id, "text", x, y, width, height, mockup, {
      text: value, originalText: value, fontSize: size, fontFamily: 2, textAlign: align, verticalAlign: vertical,
      containerId, lineHeight: 1.25, autoResize: true, locked,
    });
  };
  const boxed = (id, x, y, width, height, mockup, label, style = {}, labelStyle = {}) => {
    const box = base(id, "rectangle", x, y, width, height, mockup, style);
    if (label) {
      const size = labelStyle.size ?? (height < 24 ? 10 : 13);
      const top = labelStyle.vertical === "top";
      const t = text(`${id}-label`, label, x + 5, top ? y + 5 : y + (height - size * 1.25) / 2, Math.max(width - 10, 10), { role: "label" },
        { size, align: "center", vertical: labelStyle.vertical ?? "middle", containerId: id });
      t.groupIds = box.groupIds;
      box.boundElements = [...box.boundElements, { type: "text", id: t.id }];
    }
    return box;
  };
  return { elements, base, text, boxed };
}

const pageSize = (s) => {
  const scale = Math.min(PAGE_W / s.width, PAGE_MAX_H / s.height);
  return { w: Math.round(s.width * scale), h: Math.round(s.height * scale) };
};

export function writeMockup(spec) {
  const errors = specErrors(spec);
  if (errors.length) throw new Error(errors.join("\n"));
  const labels = { choice: "Choice", feedback: "Feedback", overall: "Overall", ...spec.labels };
  const { elements, base, text, boxed } = builder();
  const width = spec.variants.length * PAGE_W + (spec.variants.length - 1) * COLUMN_GAP;
  const feedback = (id, x, y, variant, section, prefix) =>
    boxed(id, x, y, PAGE_W, FEEDBACK_H, { role: "feedback", variant, section, prefix }, prefix,
      { strokeStyle: "dashed", strokeColor: "#e8590c", backgroundColor: "#fff4e6" }, { vertical: "top", size: 14 });

  // The label sits in the middle of the box: the viewer's toolbar covers the top of the canvas when the file opens.
  boxed("choice", 0, 0, width, CHOICE_H, { role: "choice", prefix: `${labels.choice}:`, type: spec.type }, `${labels.choice}:`,
    { strokeColor: "#1971c2", strokeWidth: 2, backgroundColor: "#e7f5ff" }, { size: 18 });

  spec.variants.forEach((v, column) => {
    const x = column * (PAGE_W + COLUMN_GAP);
    let y = CHOICE_H + ROW_GAP;
    text(`${v.id}-heading`, v.name ? `${v.id}. ${v.name}` : v.id, x, y, PAGE_W, { role: "heading", variant: v.id, name: v.name ?? "" }, { size: 24, locked: true });
    y += 48;
    for (const s of v.sections) {
      const { w, h } = pageSize(s);
      text(`${v.id}-${s.id}-title`, s.label ?? s.id, x, y, PAGE_W, { role: "heading" }, { size: 14, locked: true });
      y += 24;
      base(`${v.id}-${s.id}-page`, "rectangle", x, y, w, h, { role: "page", variant: v.id, section: s.id, label: s.label ?? s.id }, { backgroundColor: "#ffffff", locked: true });
      (s.blocks ?? []).forEach((b, i) => {
        const id = `${v.id}-${s.id}-b${i}`;
        const at = [x + b.x * w, y + b.y * h, b.w * w, b.h * h];
        const label = b.label ?? (b.kind === "line" ? "" : b.kind);
        const mockup = { role: "block", variant: v.id, section: s.id, block: i, kind: b.kind, orig: { x: b.x, y: b.y, w: b.w, h: b.h, label } };
        if (b.kind === "line") {
          base(id, "line", at[0], at[1], at[2], at[3], mockup, { points: [[0, 0], [at[2], at[3]]], strokeWidth: 2 });
          return;
        }
        const style = {
          title: { backgroundColor: "#ced4da" },
          text: { backgroundColor: "#f1f3f5" },
          logo: { strokeStyle: "dashed", strokeWidth: 2 },
          image: { backgroundColor: "#e9ecef" },
          box: {},
        }[b.kind];
        boxed(id, ...at, mockup, label, { ...style, groupIds: [`g-${id}`] });
      });
      y += h + 12;
      feedback(`${v.id}-${s.id}-feedback`, x, y, v.id, s.id, `${labels.feedback}:`);
      y += FEEDBACK_H + ROW_GAP;
    }
    text(`${v.id}-overall-title`, labels.overall, x, y, PAGE_W, { role: "heading" }, { size: 14, locked: true });
    feedback(`${v.id}-overall-feedback`, x, y + 24, v.id, "overall", `${labels.feedback}:`);
  });

  return { type: "excalidraw", version: 2, source: "branding/mockup.mjs", elements, appState: { viewBackgroundColor: "#ffffff", gridSize: null }, files: {} };
}

const expectedId = (m) => {
  if (m.role === "choice") return "choice";
  if (m.role === "feedback") return `${m.variant}-${m.section}-feedback`;
  if (m.role === "page") return `${m.variant}-${m.section}-page`;
  if (m.role === "block") return `${m.variant}-${m.section}-b${m.block}`;
  return null;
};

const strip = (value, prefix) => {
  const t = value.trim();
  return (t.toLowerCase().startsWith(prefix.toLowerCase()) ? t.slice(prefix.length) : t).trim();
};

const round = (n) => Math.round(n * 100) / 100;

function distance(el, box) {
  const cx = el.x + (el.width ?? 0) / 2;
  const cy = el.y + (el.height ?? 0) / 2;
  const dx = Math.max(box.x - cx, 0, cx - box.x - box.width);
  const dy = Math.max(box.y - cy, 0, cy - box.y - box.height);
  return Math.hypot(dx, dy);
}

export function readMockup(file) {
  if (file?.type !== "excalidraw" || !Array.isArray(file.elements)) throw new Error("not an Excalidraw file");
  const live = file.elements.filter((e) => !e.isDeleted);
  const role = (e) => e.customData?.mockup?.role;
  const original = (e) => e.customData?.mockup && e.id === expectedId(e.customData.mockup);
  const boundText = (box) => live.filter((t) => t.type === "text" && t.containerId === box.id).map((t) => t.originalText ?? t.text).join("\n");

  const pages = live.filter((e) => role(e) === "page" && original(e));
  if (!pages.length) throw new Error("no mockup pages in this file: it was not written by mockup.mjs, or every page was deleted");
  const feedbackBoxes = live.filter((e) => role(e) === "feedback" && original(e));
  const near = (el) => {
    let best = null;
    for (const box of [...pages, ...feedbackBoxes]) {
      const d = distance(el, box);
      if (d < 120 && (!best || d < best.d)) best = { d, at: `${box.customData.mockup.variant}/${box.customData.mockup.section}` };
    }
    return best?.at ?? null;
  };

  const answer = (box) => (box ? strip(boundText(box), box.customData.mockup.prefix) : "");
  const choiceBox = live.find((e) => role(e) === "choice" && original(e));
  // Excalidraw saves the standard fields only, so what the script needs later rides on the elements.
  const result = { type: choiceBox?.customData.mockup.type ?? null, choice: answer(choiceBox), variants: [], notes: [], added: [] };

  // Every page the file was written with, deleted ones included, so a removed block is still reported.
  for (const page of file.elements.filter((e) => role(e) === "page" && original(e))) {
    const { variant, section, label } = page.customData.mockup;
    let v = result.variants.find((x) => x.id === variant);
    if (!v) {
      const heading = file.elements.find((e) => e.id === `${variant}-heading`);
      const overall = feedbackBoxes.find((e) => e.id === `${variant}-overall-feedback`);
      v = { id: variant, name: heading?.customData?.mockup?.name ?? "", overall: answer(overall), sections: [] };
      result.variants.push(v);
    }
    const blocks = [];
    const changed = [];
    for (const b of file.elements.filter((e) => role(e) === "block" && original(e) && e.customData.mockup.variant === variant && e.customData.mockup.section === section)) {
      const { orig, kind, block } = b.customData.mockup;
      if (b.isDeleted || page.isDeleted) {
        changed.push({ block, label: orig.label, change: "removed" });
        continue;
      }
      const now = { x: round((b.x - page.x) / page.width), y: round((b.y - page.y) / page.height), w: round(b.width / page.width), h: round(b.height / page.height) };
      const text = b.type === "line" ? "" : boundText(b).replace(/\s*\n\s*/g, " ").trim();
      blocks.push({ kind, label: text, ...now });
      const off = (a, c) => Math.abs(a - c) > 0.02;
      if (off(now.x, orig.x) || off(now.y, orig.y)) changed.push({ block, label: orig.label, change: "moved" });
      if (off(now.w, orig.w) || off(now.h, orig.h)) changed.push({ block, label: orig.label, change: "resized" });
      if (b.type !== "line" && text !== orig.label.trim()) changed.push({ block, label: orig.label, change: "relabelled", to: text });
    }
    v.sections.push({ id: section, label, feedback: answer(feedbackBoxes.find((e) => e.id === `${variant}-${section}-feedback`)), blocks, changed });
  }

  // What the owner added: free text is a note, any other new element is reported with where it sits.
  const known = new Set(live.filter(original).map((e) => e.id));
  for (const e of live) {
    if (original(e) || role(e) === "heading" || role(e) === "deco") continue;
    if (e.type === "text") {
      if (e.containerId && known.has(e.containerId)) continue;
      const value = (e.originalText ?? e.text ?? "").trim();
      if (value) result.notes.push({ text: value, near: near(e) });
    } else {
      result.added.push({ type: e.type, near: near(e) });
    }
  }
  result.answered = Boolean(
    result.choice || result.notes.length || result.added.length ||
    result.variants.some((v) => v.overall || v.sections.some((s) => s.feedback || s.changed.length)));
  return result;
}

function main(argv) {
  const [command, a, b] = argv;
  try {
    if (command === "write" && a && b) {
      if (fs.existsSync(b)) {
        console.error(`${b} exists; a new round gets a new file, so the owner's answers are kept`);
        return 1;
      }
      fs.writeFileSync(b, JSON.stringify(writeMockup(JSON.parse(fs.readFileSync(a, "utf8"))), null, 2) + "\n");
      console.log(`OK ${b}`);
      return 0;
    }
    if (command === "read" && a) {
      console.log(JSON.stringify(readMockup(JSON.parse(fs.readFileSync(a, "utf8"))), null, 2));
      return 0;
    }
  } catch (error) {
    console.error(error.message);
    return 1;
  }
  console.error("usage: node mockup.mjs write <spec.json> <out.excalidraw> | read <file.excalidraw>");
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
