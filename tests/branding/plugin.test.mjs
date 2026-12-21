// The shape of the branding plugin: manifest, skills, the skeleton a new brand.md starts from.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { specErrors, writeMockup } from "../../plugins/branding/scripts/mockup.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.join(here, "../../plugins/branding");
const read = (...p) => fs.readFileSync(path.join(PLUGIN, ...p), "utf8");
const skills = fs.readdirSync(path.join(PLUGIN, "skills"));

test("plugin.json names the plugin and carries no version", () => {
  const m = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.equal(m.name, "branding");
  assert.equal("version" in m, false);
  assert.ok(m.description.length > 20);
});

test("plugin.json carries the domain sentence the factory reads (contract 119)", () => {
  const m = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.ok(m.domain.length > 20 && m.domain.endsWith("."));
});

test("every skill folder holds a SKILL.md whose name is the folder name", () => {
  assert.ok(skills.length >= 2);
  for (const s of skills) {
    const text = read("skills", s, "SKILL.md");
    const front = text.split("\n---\n")[0];
    assert.match(front, new RegExp(`^---\\nname: ${s}\\n`), s);
    assert.match(front, /\ndescription: \S/, s);
    assert.equal(/description: .*: /.test(front), false, `${s}: an unquoted ": " in the description breaks strict YAML`);
  }
});

test("the skills the owner starts are user-invoked", () => {
  for (const s of ["strategy", "identity", "showcase", "templates", "tokens", "help"]) assert.match(read("skills", s, "SKILL.md"), /\ndisable-model-invocation: true\n/);
});

test("every relative path a skill names exists", () => {
  for (const s of skills) {
    const text = read("skills", s, "SKILL.md");
    for (const m of text.matchAll(/`((?:\.\.\/\.\.\/|references\/)[\w./-]+)`/g)) assert.ok(fs.existsSync(path.join(PLUGIN, "skills", s, m[1])), `${s}: ${m[1]}`);
  }
});

test("the skeleton of a new brand.md has no error and one warning per empty section", () => {
  const block = read("skills/strategy/references/skeleton.md").match(/```markdown\n([\s\S]*?)```/)[1];
  const filled = block.replace("<code, e.g. en or nl>", "en").replace("<the brand's name, or the working name>", "Copperwire").replace("# <name>", "# Copperwire");
  const r = parseBrand(filled);
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings.length, 11);
});

test("the shipped format text names every heading the checker requires", () => {
  const format = read("references/format.md");
  for (const h of ["Purpose", "Audience", "Positioning", "Personality and tone", "Core message", "Rules", "Naming", "Logo", "Colour", "Type", "Imagery", "Changes"]) assert.ok(format.includes("`" + h + "`"), h);
});

test("the scripts import nothing outside the plugin and no package", () => {
  for (const f of fs.readdirSync(path.join(PLUGIN, "scripts"))) {
    const text = read("scripts", f);
    for (const m of text.matchAll(/^import .* from "([^"]+)"/gm)) assert.ok(m[1].startsWith("node:") || m[1].startsWith("./"), `${f}: ${m[1]}`);
  }
});

test("the design skills that bind to a brand file say when: an approved branding/brand.md of format 1", () => {
  for (const f of ["direction", "design-system"]) {
    const text = fs.readFileSync(path.join(PLUGIN, "../design/skills", f, "SKILL.md"), "utf8");
    assert.ok(text.includes("`branding/brand.md`"), f);
    assert.ok(text.includes("`status: approved`") && text.includes("`format: 1`"), f);
    assert.ok(text.includes("/branding:identity"), `${f}: a brand decision changes through identity, not through design`);
  }
});

test("review and principles are model-invoked: they carry no disable-model-invocation and a trigger in the description", () => {
  for (const s of ["review", "principles"]) {
    const text = read("skills", s, "SKILL.md");
    assert.equal(/disable-model-invocation/.test(text.split("\n---\n")[0]), false, s);
    assert.match(text.split("\n---\n")[0], /Use when/, s);
  }
});

test("review and the style guide share one checklist reference", () => {
  assert.ok(fs.existsSync(path.join(PLUGIN, "references/checklist.md")));
  assert.match(read("skills/review/SKILL.md"), /references\/checklist\.md/);
});

test("principles grades every entry and quotes no percentage", () => {
  const text = read("skills/principles/SKILL.md");
  const entries = text.split("\n").filter((l) => l.startsWith("- **") && !l.startsWith("- **replicated") && !l.startsWith("- **contested") && !l.startsWith("- **folklore"));
  assert.ok(entries.length >= 12);
  for (const e of entries) assert.match(e, /\((replicated|contested|folklore|a standard|a convention)/, e.slice(0, 50));
  const body = text.split("## Claims that quote a figure")[0];
  assert.equal(/\d\s*%/.test(body), false, "a percentage in the glossary");
});

test("grilling is a declared dependency from this marketplace, and the three interviews run on it with no maximum", () => {
  const m = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.deepEqual(m.dependencies, ["mattpocock-skills"]);
  const market = JSON.parse(fs.readFileSync(path.join(PLUGIN, "../../.claude-plugin/marketplace.json"), "utf8"));
  assert.ok(market.plugins.some((p) => p.name === "mattpocock-skills"));
  for (const s of ["strategy", "identity", "templates"]) {
    const text = read("skills", s, "SKILL.md");
    assert.ok(text.includes("`mattpocock-skills:grilling`"), s);
    assert.equal(/at most four/.test(text), false, s);
  }
  for (const s of ["strategy", "identity"]) assert.equal(/at most four/.test(read("skills", s, "references/interview.md")), false, s);
});

test("help names every skill of the plugin", () => {
  const text = read("skills/help/SKILL.md");
  for (const s of skills) assert.ok(text.includes(`/branding:${s}`), s);
});

test("the template catalogue and its type files match, and every type has its four parts", () => {
  const listed = [...read("skills/templates/references/catalogue.md").matchAll(/`types\/([\w-]+)\.md`/g)].map((m) => m[1]).sort();
  const files = fs.readdirSync(path.join(PLUGIN, "skills/templates/references/types")).map((f) => f.replace(/\.md$/, "")).sort();
  assert.deepEqual(listed, files);
  assert.ok(files.includes("custom"));
  for (const f of files) for (const h of ["Ask", "Craft", "Parts", "Check"]) assert.ok(read("skills/templates/references/types", `${f}.md`).includes(`\n## ${h}\n`), `${f}: ${h}`);
});

test("the mockup spec shown to the skill is one the script accepts", () => {
  const spec = JSON.parse(read("skills/templates/references/mockup.md").match(/```json\n([\s\S]*?)```/)[1]);
  assert.deepEqual(specErrors(spec), []);
  assert.ok(writeMockup(spec).elements.length > 5);
});
