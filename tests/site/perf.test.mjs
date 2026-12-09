// #439: the performance budgets are part of the build, and a page over budget fails it.
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { BASE, SITE, node, realBuild, scratch } from "./lib.mjs";

const CHECK = "scripts/perf-check.mjs";

test("package.json: the build runs the budget check, which is also its own script", () => {
  const s = JSON.parse(fs.readFileSync(path.join(SITE, "package.json"), "utf8")).scripts;
  assert.match(s.build, /&&\s*node scripts\/perf-check\.mjs\s+--dist\s+\$\{?SITE_OUT_DIR/);
  assert.match(s["check:perf"], /perf-check\.mjs/);
});

test("a page over the script budget fails the check, naming route, look and budget", () => {
  const copy = path.join(scratch("dist-perf-"), "dist");
  fs.cpSync(realBuild(), copy, { recursive: true });
  const file = path.join(copy, "reference/index.html");
  const noise = crypto.randomBytes(24_000).toString("base64");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("</body>", `<script>/*${noise.replaceAll("*/", "")}*/</script></body>`));
  const r = node([CHECK, "--dist", copy, "--base", BASE]);
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /perf: FAIL \/agent-plugins\/reference\/ look g: scriptKB \d+ over \d+/);
});

test("usage errors are exit 2: empty dist, missing dist, unknown option", () => {
  const empty = scratch("perf-empty-");
  for (const args of [["--dist", empty], ["--dist", path.join(empty, "nope")], ["--bogus", "x"]]) {
    const r = node([CHECK, ...args]);
    assert.equal(r.status, 2, `${args.join(" ")}\n${r.out}`);
  }
});
