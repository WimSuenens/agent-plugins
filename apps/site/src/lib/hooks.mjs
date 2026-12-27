// Hooks loader: reads plugins/<plugin>/hooks/hooks.json. Built in memory at build time; nothing generated is written or committed.
// A file that cannot be read or parsed fails the build and names the file. No hooks anywhere is the empty list.
import fs from "node:fs";
import path from "node:path";

const visible = (e) => !e.name.startsWith(".");
const SIMPLE_MATCHER = /^[A-Za-z0-9_]+(\|[A-Za-z0-9_]+)*$/;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function readHooks(file, rel) {
  const fail = (why) => new Error(`reference: ${rel}: ${why}`);
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (e) {
    throw fail(`cannot read the file (${e.code ?? e.message})`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw fail(`invalid JSON: ${e.message}`);
  }
  if (!isObject(data)) throw fail("must be a JSON object");
  if (data.hooks === undefined) return [];
  if (!isObject(data.hooks)) throw fail('field "hooks" must be an object');
  const events = [];
  for (const [event, list] of Object.entries(data.hooks)) {
    const at = (why) => fail(`event "${event}"${why.startsWith("must") ? " " : ": "}${why}`);
    if (!Array.isArray(list)) throw at("must be a list");
    const groups = [];
    for (const g of list) {
      if (!isObject(g) || !Array.isArray(g.hooks)) throw at('a group needs a list "hooks"');
      if (g.matcher !== undefined && typeof g.matcher !== "string") throw at('"matcher" must be a string');
      const hooks = g.hooks.map((h) => {
        if (!isObject(h) || typeof h.type !== "string" || h.type === "") throw at('a hook needs a "type"');
        for (const key of ["command", "prompt"]) if (h[key] !== undefined && typeof h[key] !== "string") throw at(`"${key}" must be a string`);
        if (h.timeout !== undefined && typeof h.timeout !== "number") throw at('"timeout" must be a number');
        return { type: h.type, command: h.command ?? null, prompt: h.prompt ?? null, timeout: h.timeout ?? null };
      });
      if (hooks.length === 0) continue;
      const matcher = g.matcher === undefined || g.matcher === "" ? null : g.matcher;
      groups.push({ matcher, chips: matcher !== null && SIMPLE_MATCHER.test(matcher) ? matcher.split("|") : null, hooks });
    }
    if (groups.length > 0) events.push({ event, groups });
  }
  return events;
}

export function loadHooks(pluginsDir = process.env.PLUGINS_DIR ?? path.resolve(process.cwd(), "../../plugins")) {
  const out = [];
  for (const p of fs.readdirSync(pluginsDir, { withFileTypes: true }).filter((e) => e.isDirectory() && visible(e))) {
    const file = path.join(pluginsDir, p.name, "hooks", "hooks.json");
    if (!fs.existsSync(file)) continue;
    const events = readHooks(file, `${p.name}/hooks/hooks.json`);
    if (events.length > 0) out.push({ plugin: p.name, events });
  }
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return out.sort((a, b) => cmp(a.plugin, b.plugin));
}

// The number of hooks in total: every hook of every matcher group of every event of every plugin.
export const countHooks = (plugins) => plugins.reduce((n, p) => n + p.events.reduce((m, e) => m + e.groups.reduce((k, g) => k + g.hooks.length, 0), 0), 0);
