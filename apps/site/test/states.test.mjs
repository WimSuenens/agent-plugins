// The growth, empty, thin and minimal states of the Hooks and Manifests pages, built from fixtures of plugin files
// (PLUGINS_DIR), so that the shipped site carries no sample data. Builds the site twice into a temp folder.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const site = path.resolve(import.meta.dirname, "..");
const write = (root, files) => {
  for (const [rel, text] of Object.entries(files)) {
    const f = path.join(root, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text));
  }
};
const base = {
  "p/skills/s/SKILL.md": "---\nname: s\ndescription: d\n---\n",
  "p/agents/a.md": "---\nname: a\ndescription: d\n---\n",
};
function build(files) {
  const plugins = fs.mkdtempSync(path.join(os.tmpdir(), "states-plugins-"));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "states-out-"));
  made.push(plugins, out);
  write(plugins, { ...base, ...files });
  const r = spawnSync(path.join(site, "node_modules/.bin/astro"), ["build"], { cwd: site, env: { ...process.env, PLUGINS_DIR: plugins, SITE_OUT_DIR: out }, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return (route) => fs.readFileSync(path.join(out, route, "index.html"), "utf8");
}
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

const cmd = (command) => ({ type: "command", command });
let growth;
let empty;
before(() => {
  growth = build({
    "factory/hooks/hooks.json": { hooks: { PreToolUse: [{ matcher: "Read|Bash", hooks: [cmd('bash "${CLAUDE_PLUGIN_ROOT}"/scripts/a.sh')] }] } },
    "sample-guards/hooks/hooks.json": {
      hooks: {
        PreToolUse: [
          { matcher: "mcp__.*", hooks: [{ type: "command", command: "x", timeout: 10 }, cmd("y")] },
          { hooks: [{ type: "prompt", prompt: "Ask first." }] },
        ],
        Stop: [{ hooks: [{ type: "http", url: "https://example.org" }] }],
      },
    },
    "factory/.claude-plugin/plugin.json": { name: "factory", description: "F.", dependencies: ["wayfinding", "outside"], keywords: ["a", "b"], license: "MIT" },
    "wayfinding/.claude-plugin/plugin.json": { name: "wayfinding", description: "W.", version: "1.0.0", author: { name: "A. Person", url: "https://example.org/a", email: "a@example.org" }, repository: { url: "https://github.com/x/y" }, minClaudeCodeVersion: "2.1.0" },
    "bare/.claude-plugin/plugin.json": { name: "bare", description: "Only these two." },
  });
  empty = build({ "bare/.claude-plugin/plugin.json": { name: "bare", description: "Only these two." } });
});

test("hooks, growth: counts are computed, every event and group shows, no matcher says none, a regex is one value", () => {
  const html = growth("hooks");
  assert.match(html, /data-count="hooks">5</);
  assert.match(html, /data-count="hook-plugins">2</);
  assert.equal((html.match(/<section data-plugin-section/g) ?? []).length, 2);
  assert.equal((html.match(/<article data-hook-event/g) ?? []).length, 3);
  assert.equal((html.match(/<div data-hook-group/g) ?? []).length, 4);
  assert.equal((html.match(/<li data-hook /g) ?? []).length, 5);
  assert.match(html, /data-matcher="mcp__\.\*"/);
  assert.match(html, /<dd><code data-value>mcp__\.\*<\/code><\/dd>/);
  assert.equal((html.match(/data-value-none>none</g) ?? []).length, 2);
  assert.match(text(html), /Prompt Ask first\./);
  assert.match(text(html), /Type http/);
  assert.match(text(html), /Timeout 10 s/);
  assert.match(html, /<h3 id="sample-guards-pretooluse">PreToolUse<\/h3>/);
  assert.equal((html.match(/data-chips/g) ?? []).length, 1);
});

test("hooks, empty: a note, zero counts, no section", () => {
  const html = empty("hooks");
  assert.match(html, /data-count="hooks">0</);
  assert.match(html, /data-count="hook-plugins">0</);
  assert.match(html, /<p data-field="empty">No plugin in this marketplace has hooks yet\.<\/p>/);
  assert.doesNotMatch(html, /data-plugin-section/);
  assert.doesNotMatch(html, /<details data-toc/);
  assert.match(text(empty("nl/hooks")), /Geen enkele plugin in deze marketplace heeft al hooks\./);
});

test("manifests, growth: one section per plugin, rows only for fields that exist, links, extra field with its raw key", () => {
  const html = growth("manifests");
  assert.match(html, /data-count="plugins">3</);
  assert.deepEqual([...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]), ["bare", "factory", "wayfinding"]);
  const section = (name) => html.match(new RegExp(`<section data-plugin-section data-manifest-entry data-plugin="${name}">.*?</section>`, "s"))[0];
  assert.doesNotMatch(section("bare"), /<dl/);
  assert.match(section("factory"), /<a href="#wayfinding"><code data-value>wayfinding<\/code><\/a>/);
  assert.doesNotMatch(section("factory"), /href="#outside"/);
  assert.doesNotMatch(section("factory"), /Version|Author|Homepage|Repository|Domain/);
  assert.match(section("wayfinding"), /<a href="https:\/\/example\.org\/a" data-field="author-name">A\. Person<\/a>/);
  assert.match(section("wayfinding"), /href="mailto:a@example\.org"/);
  assert.match(section("wayfinding"), /<a href="https:\/\/github\.com\/x\/y" data-field="link">github\.com\/x\/y<\/a>/);
  assert.match(section("wayfinding"), /<dt lang="en"><code>minClaudeCodeVersion<\/code><\/dt><dd><span>2\.1\.0<\/span><\/dd>/);
});

test("manifests, minimal and thin: name and description only gives no empty rows; one plugin is one section", () => {
  const html = empty("manifests");
  assert.match(html, /data-count="plugins">1</);
  assert.equal((html.match(/<section data-plugin-section/g) ?? []).length, 1);
  assert.doesNotMatch(html, /<dl|<dt/);
  assert.match(html, /<p data-field="description">Only these two\.<\/p>/);
});

test("the Dutch pages keep English data marked with lang and say the entries are English", () => {
  const html = growth("nl/manifests");
  assert.match(html, /<p data-field="english-note">/);
  assert.match(html, /<h2 id="factory" lang="en">/);
  assert.match(html, /<dt>Hangt af van<\/dt>/);
});

test("the Reference overview lists four sections with their counts, in order", () => {
  const html = growth("reference");
  assert.deepEqual([...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]), ["skills", "agents", "hooks", "manifests"]);
  assert.match(html, /data-count="hooks">5</);
  assert.match(html, /data-count="plugins">3</);
});

test("an unreadable hooks file fails the build and names the file", () => {
  const plugins = fs.mkdtempSync(path.join(os.tmpdir(), "states-bad-"));
  write(plugins, { ...base, "bad/hooks/hooks.json": "{ nope", "p/.claude-plugin/plugin.json": { name: "p", description: "d" } });
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "states-out-"));
  made.push(plugins, out);
  const r = spawnSync(path.join(site, "node_modules/.bin/astro"), ["build"], { cwd: site, env: { ...process.env, PLUGINS_DIR: plugins, SITE_OUT_DIR: out }, encoding: "utf8" });
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /reference: bad\/hooks\/hooks\.json: invalid JSON/);
});
