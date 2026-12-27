import { test } from "node:test";
import assert from "node:assert/strict";
import { commandTokens, breakable } from "../src/lib/command.mjs";

test("a command line splits into command, arguments and quoted strings; spaces stay between", () => {
  assert.deepEqual(commandTokens('bash "${CLAUDE_PLUGIN_ROOT}"/scripts/a.sh --strict \'x y\''), [
    ["cmd", "bash"],
    [null, " "],
    ["str", '"${CLAUDE_PLUGIN_ROOT}"'],
    ["arg", "/scripts/a.sh"],
    [null, " "],
    ["arg", "--strict"],
    [null, " "],
    ["str", "'x y'"],
  ]);
});

test("the tokens always join back to the original text", () => {
  for (const line of ["", "a", "  a  b ", 'a "b c"d', "node x.mjs --y=\"1 2\" z"]) assert.equal(commandTokens(line).map((t) => t[1]).join(""), line);
});

test("breakable allows a line break after every slash and nowhere else", () => {
  assert.deepEqual(breakable("a/b/c-d"), ["a/", "b/", "c-d"]);
  assert.deepEqual(breakable("plain"), ["plain"]);
});

import { slugify, isHttpUrl, urlText } from "../src/lib/text.mjs";

test("slugify gives a lower-case heading id; a link is only made for an http(s) address", () => {
  assert.equal(slugify("PreToolUse"), "pretooluse");
  assert.equal(slugify("mcp__Server.One"), "mcp-server-one");
  assert.equal(isHttpUrl("https://example.org/x"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("example.org"), false);
  assert.equal(urlText("https://github.com/x/y"), "github.com/x/y");
  assert.equal(urlText("http://a.b"), "a.b");
});
