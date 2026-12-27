import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadHooks } from "../src/lib/hooks.mjs";

const tree = (files) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hooks-unit-"));
  for (const [rel, text] of Object.entries(files)) {
    const f = path.join(root, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text));
  }
  return root;
};
const file = (plugin, hooks) => ({ [`${plugin}/hooks/hooks.json`]: { hooks } });

test("maps the real shape: event, matcher group, command hook", () => {
  const root = tree(file("factory", { PreToolUse: [{ matcher: "Read|Grep|Bash", hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/x.sh' }] }] }));
  assert.deepEqual(loadHooks(root), [
    {
      plugin: "factory",
      events: [
        {
          event: "PreToolUse",
          groups: [
            {
              matcher: "Read|Grep|Bash",
              chips: ["Read", "Grep", "Bash"],
              hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/x.sh', prompt: null, timeout: null }],
            },
          ],
        },
      ],
    },
  ]);
});

test("matcher chips only for plain names split on |; regex, wildcard and no matcher give none", () => {
  const hook = { type: "command", command: "x" };
  const root = tree(
    file("p", {
      PreToolUse: [
        { matcher: "Bash", hooks: [hook] },
        { matcher: "mcp__.*", hooks: [hook] },
        { matcher: "*", hooks: [hook] },
        { matcher: "Edit|Wr.te", hooks: [hook] },
        { matcher: "", hooks: [hook] },
        { hooks: [hook] },
      ],
    }),
  );
  const groups = loadHooks(root)[0].events[0].groups;
  assert.deepEqual(groups.map((g) => g.chips), [["Bash"], null, null, null, null, null]);
  assert.deepEqual(groups.map((g) => g.matcher), ["Bash", "mcp__.*", "*", "Edit|Wr.te", null, null]);
});

test("a prompt hook and a timeout are read; several events, groups and hooks keep their order", () => {
  const root = tree(
    file("p", {
      SessionStart: [{ hooks: [{ type: "prompt", prompt: "Ask first.", timeout: 20 }, { type: "command", command: "a", timeout: 5 }] }],
      Stop: [{ hooks: [{ type: "command", command: "b" }] }],
    }),
  );
  const [p] = loadHooks(root);
  assert.deepEqual(p.events.map((e) => e.event), ["SessionStart", "Stop"]);
  assert.deepEqual(p.events[0].groups[0].hooks, [
    { type: "prompt", command: null, prompt: "Ask first.", timeout: 20 },
    { type: "command", command: "a", prompt: null, timeout: 5 },
  ]);
});

test("a hook of another type keeps its raw type", () => {
  const root = tree(file("p", { Stop: [{ hooks: [{ type: "http", url: "https://example.org" }] }] }));
  assert.deepEqual(loadHooks(root)[0].events[0].groups[0].hooks, [{ type: "http", command: null, prompt: null, timeout: null }]);
});

test("plugins are sorted by name; a plugin without hooks, an empty hooks file and dotfolders are left out", () => {
  const root = tree({
    ...file("b", { Stop: [{ hooks: [{ type: "command", command: "x" }] }] }),
    ...file("a", { Stop: [{ hooks: [{ type: "command", command: "x" }] }] }),
    ...file("empty", {}),
    ...file("nogroups", { Stop: [] }),
    ...file(".hidden", { Stop: [{ hooks: [{ type: "command", command: "x" }] }] }),
    "plain/.claude-plugin/plugin.json": "{}",
  });
  assert.deepEqual(loadHooks(root).map((p) => p.plugin), ["a", "b"]);
});

test("no hooks anywhere is the empty list, not an error", () => {
  assert.deepEqual(loadHooks(tree({ "p/.claude-plugin/plugin.json": "{}" })), []);
  assert.deepEqual(loadHooks(tree(file("p", {}))), []);
});

test("a hooks file that cannot be parsed fails and names the file", () => {
  assert.throws(() => loadHooks(tree({ "p/hooks/hooks.json": "{ not json" })), /^Error: reference: p\/hooks\/hooks\.json: invalid JSON/);
});

test("a hooks file of the wrong shape fails and names the file", () => {
  const fails = (content, why) => assert.throws(() => loadHooks(tree({ "p/hooks/hooks.json": content })), { message: `reference: p/hooks/hooks.json: ${why}` });
  fails("[]", "must be a JSON object");
  fails({ hooks: [] }, 'field "hooks" must be an object');
  fails({ hooks: { Stop: {} } }, 'event "Stop" must be a list');
  fails({ hooks: { Stop: [{ matcher: "x" }] } }, 'event "Stop": a group needs a list "hooks"');
  fails({ hooks: { Stop: [{ hooks: [{ command: "x" }] }] } }, 'event "Stop": a hook needs a "type"');
  fails({ hooks: { Stop: [{ matcher: 3, hooks: [] }] } }, 'event "Stop": "matcher" must be a string');
  fails({ hooks: { Stop: [{ hooks: [{ type: "command", command: 3 }] }] } }, 'event "Stop": "command" must be a string');
  fails({ hooks: { Stop: [{ hooks: [{ type: "command", command: "x", timeout: "9" }] }] } }, 'event "Stop": "timeout" must be a number');
});

test("a hooks file that cannot be read fails and names the file", () => {
  const root = tree({ "p/hooks/x": "" });
  fs.mkdirSync(path.join(root, "p/hooks/hooks.json"));
  assert.throws(() => loadHooks(root), /^Error: reference: p\/hooks\/hooks\.json: cannot read/);
});

test("the count of hooks adds every hook of every group of every event", async () => {
  const { countHooks } = await import("../src/lib/hooks.mjs");
  const h = { type: "command", command: "x" };
  const root = tree({
    ...file("a", { Stop: [{ hooks: [h, h] }, { hooks: [h] }], Start: [{ hooks: [h] }] }),
    ...file("b", { Stop: [{ hooks: [h] }] }),
  });
  assert.equal(countHooks(loadHooks(root)), 5);
  assert.equal(countHooks([]), 0);
});
