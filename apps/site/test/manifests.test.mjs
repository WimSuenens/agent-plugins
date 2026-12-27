import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadManifests } from "../src/lib/manifests.mjs";

const tree = (files) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "manifests-unit-"));
  for (const [rel, text] of Object.entries(files)) {
    const f = path.join(root, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text));
  }
  return root;
};
const manifest = (dir, data) => ({ [`${dir}/.claude-plugin/plugin.json`]: data });

test("maps the worked example into the data map's fields", () => {
  const root = tree(
    manifest("factory", {
      name: "factory",
      version: "3.19.0",
      description: "A factory.",
      domain: "Building software.",
      author: { name: "Wim", url: "https://example.org", email: "w@example.org" },
      homepage: "https://example.org/home",
      repository: "https://github.com/x/y",
      license: "MIT",
      dependencies: ["wayfinding", "other"],
      keywords: ["factory", "agents"],
    }),
  );
  assert.deepEqual(loadManifests(root), [
    {
      plugin: "factory",
      name: "factory",
      description: "A factory.",
      version: "3.19.0",
      domain: "Building software.",
      author: { name: "Wim", url: "https://example.org", email: "w@example.org" },
      homepage: "https://example.org/home",
      repository: "https://github.com/x/y",
      license: "MIT",
      dependencies: ["wayfinding", "other"],
      keywords: ["factory", "agents"],
      extra: [],
    },
  ]);
});

test("a manifest with only name and description has no other field: nothing for an empty row", () => {
  const [m] = loadManifests(tree(manifest("p", { name: "p", description: "d" })));
  assert.deepEqual(m, {
    plugin: "p", name: "p", description: "d", version: null, domain: null, author: null, homepage: null, repository: null, license: null,
    dependencies: [], keywords: [], extra: [],
  });
});

test("empty strings and empty lists count as absent", () => {
  const [m] = loadManifests(tree(manifest("p", { name: "p", description: "d", version: "", license: " ", keywords: [], dependencies: [], author: { name: "" } })));
  assert.deepEqual([m.version, m.license, m.keywords, m.dependencies, m.author], [null, null, [], [], null]);
});

test("author without a link, a string author and the repository as an object", () => {
  const root = tree({
    ...manifest("a", { name: "a", description: "d", author: { name: "A. Person" }, repository: { type: "git", url: "https://github.com/x/y" } }),
    ...manifest("b", { name: "b", description: "d", author: "B. Person" }),
  });
  const [a, b] = loadManifests(root);
  assert.deepEqual(a.author, { name: "A. Person", url: null, email: null });
  assert.equal(a.repository, "https://github.com/x/y");
  assert.deepEqual(b.author, { name: "B. Person", url: null, email: null });
});

test("any other top-level string field is kept with its raw key; objects and lists are left out", () => {
  const [m] = loadManifests(tree(manifest("p", { name: "p", description: "d", minClaudeCodeVersion: "2.1.0", hooks: "./hooks.json", mcpServers: { a: 1 }, extras: ["x"], count: 3 })));
  assert.deepEqual(m.extra, [
    { key: "minClaudeCodeVersion", value: "2.1.0" },
    { key: "hooks", value: "./hooks.json" },
  ]);
});

test("sorted by name; a folder without a manifest and dotfolders are left out; the name comes from the manifest", () => {
  const root = tree({
    ...manifest("z-dir", { name: "b", description: "d" }),
    ...manifest("a-dir", { name: "c", description: "d" }),
    ...manifest("m-dir", { name: "a", description: "d" }),
    ...manifest(".hidden", { name: "h", description: "d" }),
    "nomanifest/README.md": "x",
  });
  assert.deepEqual(loadManifests(root).map((m) => [m.plugin, m.name]), [["m-dir", "a"], ["z-dir", "b"], ["a-dir", "c"]]);
});

test("a manifest that cannot be parsed or read fails and names the file", () => {
  assert.throws(() => loadManifests(tree({ "p/.claude-plugin/plugin.json": "{ nope" })), /^Error: reference: p\/\.claude-plugin\/plugin\.json: invalid JSON/);
  const root = tree({ "p/.claude-plugin/x": "" });
  fs.mkdirSync(path.join(root, "p/.claude-plugin/plugin.json"));
  assert.throws(() => loadManifests(root), /^Error: reference: p\/\.claude-plugin\/plugin\.json: cannot read/);
});

test("a manifest of the wrong shape fails and names the file and the field", () => {
  const fails = (data, why) => assert.throws(() => loadManifests(tree(manifest("p", data))), { message: `reference: p/.claude-plugin/plugin.json: ${why}` });
  fails([], "must be a JSON object");
  fails({ description: "d" }, 'missing required field "name"');
  fails({ name: 3, description: "d" }, 'field "name" must be a string');
  fails({ name: "p", description: 3 }, 'field "description" must be a string');
  fails({ name: "p", description: "d", keywords: "a" }, 'field "keywords" must be a list of strings');
  fails({ name: "p", description: "d", dependencies: [1] }, 'field "dependencies" must be a list of strings');
  fails({ name: "p", description: "d", author: 5 }, 'field "author" must be an object or a string');
  fails({ name: "p", description: "d", repository: 5 }, 'field "repository" must be a string or an object with a "url"');
  fails({ name: "p", description: "d", license: ["MIT"] }, 'field "license" must be a string');
});

test("no manifest at all is an error", () => {
  const root = tree({ "p/README.md": "x" });
  assert.throws(() => loadManifests(root), { message: `reference: no plugin.json files found under ${root}` });
});
