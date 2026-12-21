// feedback.mjs: the layer put into presentation.html and the reading of what readers send back.
// Run from the repo root: node --test tests/branding/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { LABELS, addLayer, layerData, markupProblems, readFeedback } from "../../plugins/branding/scripts/feedback.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "../../plugins/branding/scripts/feedback.mjs");
const brandText = fs.readFileSync(path.join(here, "fixtures/copperwire/brand.md"), "utf8");
const brand = parseBrand(brandText).brand;
const example = fs.readFileSync(path.join(here, "../../plugins/branding/skills/showcase/references/example-presentation.html"), "utf8");
const D4 = "Not for: racing cyclists who choose parts by weight.";

const file = (name, over = {}) => ({
  file: `${name}.json`,
  text: JSON.stringify({ format: "branding-feedback", formatVersion: 1, brand: "Copperwire", version: 1, name, saved: "2026-05-01T10:00:00Z", general: "", slides: [], decisions: [], ...over }),
});
const said = (over) => ({ id: "D4", original: D4, proposal: null, comment: "", agree: false, remove: false, ...over });

test("the example marks every decision text", () => {
  assert.deepEqual(markupProblems(example, brand), []);
});

test("an unmarked decision, a changed text, an unmarked copy and an element other than a span are found", () => {
  assert.deepEqual(markupProblems(example.replaceAll('data-d="D4"', 'data-x="D4"'), brand), ['D4 has no <span data-d="D4">']);
  assert.ok(markupProblems(example.replace(`<span data-d="D4">${D4}`, '<span data-d="D4">Not for racers.'), brand).includes('the text in data-d="D4" is not the text of D4'));
  assert.deepEqual(markupProblems(example.replace("</main>", `<p>${D4}</p></main>`), brand), ["the text of D4 is also shown outside a data-d span"]);
  assert.ok(markupProblems(example.replace("</main>", `<p data-d="D4">${D4}</p></main>`), brand).some((p) => p.startsWith("an element with data-d is not a <span>")));
  assert.ok(markupProblems(example.replace("</main>", '<span data-d="D99">x</span></main>'), brand).includes('data-d="D99" names a decision brand.md does not have'));
});

test("add puts one layer before </body>, with the decisions of brand.md, and replaces it when run again", () => {
  const once = addLayer(example, brand);
  assert.deepEqual(once.problems, []);
  assert.equal(addLayer(once.html, brand).html, once.html);
  const data = layerData(once.html);
  assert.equal(data.brand, "Copperwire");
  assert.equal(data.decisions.length, 19);
  assert.deepEqual(data.decisions[3], { id: "D4", section: "Audience", status: "draft", text: D4 });
  assert.equal(data.labels.give, "Give feedback");
});

test("a decision that holds </script> cannot close the data block", () => {
  const evil = parseBrand(brandText.replace(D4, "No </script><script>alert(1)</script> here.")).brand;
  const page = example.replaceAll(D4, "No &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt; here.");
  const r = addLayer(page, evil);
  assert.deepEqual(r.problems, []);
  assert.equal(r.html.includes("<script>alert(1)"), false);
  assert.equal(layerData(r.html).decisions[3].text, "No </script><script>alert(1)</script> here.");
});

test("Dutch has its own labels; another language needs them all", () => {
  assert.deepEqual(Object.keys(LABELS.nl), Object.keys(LABELS.en));
  const as = (language) => ({ ...brand, front: { ...brand.front, language } });
  assert.equal(layerData(addLayer(example, as("nl-BE")).html).labels.give, "Feedback geven");
  assert.match(addLayer(example, as("fr")).problems[0], /^no labels for language "fr": give --labels with give, /);
  assert.deepEqual(addLayer(example, as("fr"), LABELS.en).problems, []);
});

test("the layer loads nothing and writes reader input only as text", () => {
  for (const f of ["review-layer.js", "review-layer.css"]) {
    const text = fs.readFileSync(path.join(path.dirname(SCRIPT), f), "utf8");
    assert.equal(/https?:\/\/|innerHTML|outerHTML|insertAdjacentHTML|\beval\(|document\.write/.test(text), false, f);
  }
});

test("read sorts proposals into new, applied and stale, and marks two different ones as a conflict", () => {
  const r = readFeedback(brand, [
    file("Ann", { decisions: [said({ proposal: "Not for: racers." })] }),
    file("Bo", { decisions: [said({ original: "An older text.", proposal: "Not for: anyone in a hurry." })] }),
    file("Cas", { decisions: [said({ original: "An older text.", proposal: D4, agree: true })] }),
  ]);
  assert.equal(r.decisions.length, 1);
  const d = r.decisions[0];
  assert.equal(d.current, D4);
  assert.deepEqual(d.proposals.map((p) => [p.name, p.state]), [["Ann", "new"], ["Bo", "stale"], ["Cas", "applied"]]);
  assert.equal(d.conflict, true);
  assert.deepEqual(d.agree, []);
  assert.deepEqual(d.earlier, []);
});

test("read keeps agree and remove apart by the text they were said about, and lists a decision that is gone", () => {
  const r = readFeedback(brand, [
    file("Ann", { decisions: [said({ agree: true, comment: "Good." })] }),
    file("Bo", { decisions: [said({ remove: true, original: "An older text.", comment: "Why?" }), said({ id: "D77", original: "Gone.", remove: true })] }),
  ]);
  const d = r.decisions[0];
  assert.deepEqual(d.agree, ["Ann"]);
  assert.deepEqual(d.remove, []);
  assert.deepEqual(d.earlier, [{ name: "Bo", said: "remove", original: "An older text." }]);
  assert.deepEqual(d.comments, [{ name: "Ann", text: "Good." }, { name: "Bo", text: "Why?", earlierText: "An older text." }]);
  assert.deepEqual(r.gone.map((g) => g.id), ["D77"]);
});

test("read makes a proposal one line, so it fits a decision line", () => {
  const r = readFeedback(brand, [file("Ann", { decisions: [said({ proposal: "Not for:\n- D99 [approved] racers." })] })]);
  assert.equal(r.decisions[0].proposals[0].text, "Not for: - D99 [approved] racers.");
});

test("read takes a reader's latest file, and says what it left out", () => {
  const r = readFeedback(brand, [
    file("Ann", { saved: "2026-05-02T10:00:00Z", general: "new" }),
    { ...file("ann", { general: "old" }), file: "ann-old.json" },
    file("Bo", { brand: "Other" }),
    { file: "x.json", text: "{" },
    { file: "y.json", text: '{"a":1}' },
  ]);
  assert.deepEqual(r.general, [{ name: "Ann", text: "new" }]);
  assert.deepEqual(r.skipped.map((s) => s.file), ["ann-old.json", "Bo.json", "x.json", "y.json"]);
});

test("read gathers the comments per slide", () => {
  const slides = [{ id: "s4", title: "Name and logo", comment: "Too strict." }];
  const r = readFeedback(brand, [file("Ann", { slides }), file("Bo", { slides: [{ ...slides[0], comment: "Fine." }] })]);
  assert.deepEqual(r.slides, [{ id: "s4", title: "Name and logo", comments: [{ name: "Ann", text: "Too strict." }, { name: "Bo", text: "Fine." }] }]);
});

test("the command line adds the layer in place and reads a folder", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "branding-feedback-"));
  const html = path.join(dir, "presentation.html");
  const md = path.join(dir, "brand.md");
  fs.writeFileSync(html, example);
  fs.writeFileSync(md, brandText);
  assert.match(execFileSync("node", [SCRIPT, "add", html, md], { encoding: "utf8" }), /^OK/);
  assert.ok(layerData(fs.readFileSync(html, "utf8")));
  fs.mkdirSync(path.join(dir, "feedback"));
  fs.writeFileSync(path.join(dir, "feedback", "a.json"), file("Ann", { general: "Hi" }).text);
  const read = (target) => JSON.parse(execFileSync("node", [SCRIPT, "read", md, target], { encoding: "utf8" }));
  assert.deepEqual(read(path.join(dir, "feedback")).general, [{ name: "Ann", text: "Hi" }]);
  assert.deepEqual(read(path.join(dir, "nothing")).files, []);
  fs.rmSync(dir, { recursive: true });
});
