// The mockup script: what it writes, and what it reads back after the owner has edited the file.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { specErrors, writeMockup, readMockup } from "../../plugins/branding/scripts/mockup.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "../../plugins/branding/scripts/mockup.mjs");

const section = (id) => ({
  id, label: id, width: 16, height: 9,
  blocks: [
    { kind: "title", label: "Title", x: 0.1, y: 0.4, w: 0.6, h: 0.2 },
    { kind: "logo", x: 0.1, y: 0.1, w: 0.2, h: 0.1 },
    { kind: "line", x: 0.1, y: 0.7, w: 0.3, h: 0 },
  ],
});
const spec = { type: "slides", variants: [{ id: "A", name: "Quiet", sections: [section("cover"), section("content")] }, { id: "B", sections: [section("cover")] }] };
const fresh = () => writeMockup(spec);
const el = (file, id) => file.elements.find((e) => e.id === id);
const textIn = (file, id) => file.elements.find((e) => e.containerId === id);
const type = (file, id, value) => Object.assign(textIn(file, id), { text: value, originalText: value });
const section_ = (r, v, s) => r.variants.find((x) => x.id === v).sections.find((x) => x.id === s);

test("an untouched mockup reads back as unanswered, with every section and block as written", () => {
  const r = readMockup(fresh());
  assert.equal(r.type, "slides");
  assert.equal(r.answered, false);
  assert.equal(r.choice, "");
  assert.deepEqual(r.variants.map((v) => [v.id, v.name, v.sections.map((s) => s.id)]), [["A", "Quiet", ["cover", "content"]], ["B", "", ["cover"]]]);
  const blocks = section_(r, "A", "cover").blocks;
  assert.deepEqual(blocks[0], { kind: "title", label: "Title", x: 0.1, y: 0.4, w: 0.6, h: 0.2 });
  assert.equal(blocks.length, 3);
  assert.deepEqual(r.variants.flatMap((v) => v.sections.flatMap((s) => s.changed)), []);
});

test("element ids are unique and every bound text points at its box", () => {
  const f = fresh();
  assert.equal(new Set(f.elements.map((e) => e.id)).size, f.elements.length);
  for (const t of f.elements.filter((e) => e.containerId)) assert.ok(el(f, t.containerId).boundElements.some((b) => b.id === t.id), t.id);
});

test("the choice, the feedback per section and the overall feedback come back without their label", () => {
  const f = fresh();
  type(f, "choice", "Choice: B, with the cover of A");
  type(f, "A-content-feedback", "Feedback:\nmore air\nand a smaller logo");
  type(f, "B-overall-feedback", "too heavy");
  const r = readMockup(f);
  assert.equal(r.choice, "B, with the cover of A");
  assert.equal(section_(r, "A", "content").feedback, "more air\nand a smaller logo");
  assert.equal(section_(r, "A", "cover").feedback, "");
  assert.equal(r.variants[1].overall, "too heavy");
  assert.equal(r.answered, true);
});

test("labels follow the brand language and are stripped on the way back", () => {
  const f = writeMockup({ ...spec, labels: { choice: "Keuze", feedback: "Opmerking", overall: "Algemeen" } });
  assert.equal(textIn(f, "choice").text, "Keuze:");
  type(f, "A-cover-feedback", "Opmerking: groter");
  assert.equal(section_(readMockup(f), "A", "cover").feedback, "groter");
});

test("a moved, resized, relabelled and removed block is each reported, and the current layout is returned", () => {
  const f = fresh();
  const title = el(f, "A-cover-b0");
  title.y -= 40;
  type(f, "A-cover-b0", "Headline");
  el(f, "A-cover-b1").width *= 2;
  el(f, "A-cover-b2").isDeleted = true;
  const s = section_(readMockup(f), "A", "cover");
  assert.deepEqual(s.changed.map((c) => [c.block, c.change]), [[0, "moved"], [0, "relabelled"], [1, "resized"], [2, "removed"]]);
  assert.equal(s.blocks.length, 2);
  assert.equal(s.blocks[0].label, "Headline");
  assert.ok(s.blocks[0].y < 0.4);
});

test("loose text is a note with the section it sits next to, a drawn or duplicated element is reported as added", () => {
  const f = fresh();
  const box = el(f, "A-cover-feedback");
  f.elements.push({ id: "x1", type: "text", x: box.x + 10, y: box.y + 10, width: 50, height: 20, text: "here", originalText: "here", isDeleted: false });
  f.elements.push({ id: "x2", type: "text", x: 5000, y: 5000, width: 50, height: 20, text: "far away", originalText: "far away", isDeleted: false });
  f.elements.push({ ...structuredClone(el(f, "A-content-b1")), id: "x3", boundElements: [] });
  const r = readMockup(f);
  assert.deepEqual(r.notes, [{ text: "here", near: "A/cover" }, { text: "far away", near: null }]);
  assert.deepEqual(r.added, [{ type: "rectangle", near: "A/content" }]);
  assert.equal(section_(r, "A", "content").blocks.length, 3);
});

test("the file as the viewer saves it, standard fields only, still reads", () => {
  const { type: t, version, source, elements, appState, files } = fresh();
  assert.equal(readMockup({ type: t, version, source, elements, appState, files }).type, "slides");
});

test("a bad spec is refused with every reason, and a file that is no mockup is refused", () => {
  assert.deepEqual(specErrors(spec), []);
  const bad = { type: "x", variants: [{ id: "A", sections: [{ id: "overall", width: 1, height: 0, blocks: [{ kind: "video", x: 0.9, y: 0, w: 0.5, h: 0.1 }] }] }] };
  assert.equal(specErrors(bad).length, 4);
  assert.throws(() => writeMockup(bad), /kind "video"/);
  assert.throws(() => readMockup({ type: "excalidraw", elements: [] }), /no mockup pages/);
  assert.throws(() => readMockup({ elements: [] }), /not an Excalidraw file/);
});

test("the command line writes once and never overwrites the owner's answers", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mockup-"));
  const specFile = path.join(dir, "spec.json");
  const out = path.join(dir, "slides-1.excalidraw");
  fs.writeFileSync(specFile, JSON.stringify(spec));
  execFileSync("node", [SCRIPT, "write", specFile, out]);
  const before = fs.readFileSync(out, "utf8");
  assert.throws(() => execFileSync("node", [SCRIPT, "write", specFile, out], { stdio: "pipe" }));
  assert.equal(fs.readFileSync(out, "utf8"), before);
  assert.equal(JSON.parse(execFileSync("node", [SCRIPT, "read", out]).toString()).answered, false);
  fs.rmSync(dir, { recursive: true });
});
