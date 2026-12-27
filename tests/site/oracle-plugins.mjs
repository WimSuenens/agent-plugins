// The expected values of the Hooks and Manifests pages (#494), computed from the plugin files and written independently of the
// site's own loaders. Not a test file: the runner glob is tests/site/*.test.mjs.
// Definitions (the hand-over's data map): a hook is one element of a matcher group's `hooks`; a plugin "has hooks" when it has at
// least one; a manifest is one plugins/<plugin>/.claude-plugin/plugin.json; both pages list plugins by folder or name, in order.
import fs from "node:fs";
import path from "node:path";
import { PLUGINS } from "./lib.mjs";

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const pluginFolders = (dir) => fs.readdirSync(dir).filter((p) => !p.startsWith(".") && fs.statSync(path.join(dir, p)).isDirectory());

// [{ plugin, events: [{ event, groups: [{ matcher|null, hooks: [{ type, command|null, prompt|null, timeout|null }] }] }] }], plugin folders in order.
export function expectedHooks(dir = PLUGINS) {
  const out = [];
  for (const plugin of pluginFolders(dir).sort(cmp)) {
    const f = path.join(dir, plugin, "hooks", "hooks.json");
    if (!fs.existsSync(f)) continue;
    const data = JSON.parse(fs.readFileSync(f, "utf8"));
    const events = [];
    for (const [event, list] of Object.entries(data.hooks ?? {})) {
      const groups = list.map((g) => ({
        matcher: g.matcher ? g.matcher : null,
        hooks: g.hooks.map((h) => ({ type: h.type, command: h.command ?? null, prompt: h.prompt ?? null, timeout: h.timeout ?? null })),
      })).filter((g) => g.hooks.length > 0);
      if (groups.length > 0) events.push({ event, groups });
    }
    if (events.length > 0) out.push({ plugin, events });
  }
  return out;
}

// [{ plugin, name, description, version, domain, license, author: {name,url,email}|null, homepage, repository, dependencies, keywords }], by name.
export function expectedManifests(dir = PLUGINS) {
  const out = [];
  for (const plugin of pluginFolders(dir)) {
    const f = path.join(dir, plugin, ".claude-plugin", "plugin.json");
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, "utf8"));
    const s = (v) => (typeof v === "string" && v.trim() !== "" ? v : null);
    out.push({
      plugin, name: d.name, description: s(d.description), version: s(d.version), domain: s(d.domain), license: s(d.license),
      author: d.author && s(d.author.name) ? { name: d.author.name, url: s(d.author.url), email: s(d.author.email) } : null,
      homepage: s(d.homepage), repository: s(typeof d.repository === "string" ? d.repository : d.repository?.url),
      dependencies: (d.dependencies ?? []).filter((x) => s(x)), keywords: (d.keywords ?? []).filter((x) => s(x)),
    });
  }
  return out.sort((a, b) => cmp(a.name, b.name) || cmp(a.plugin, b.plugin));
}

export function expectedHookCounts(dir = PLUGINS) {
  const h = expectedHooks(dir);
  return {
    hooks: h.reduce((n, p) => n + p.events.reduce((m, e) => m + e.groups.reduce((k, g) => k + g.hooks.length, 0), 0), 0),
    "hook-plugins": h.length,
    plugins: expectedManifests(dir).length,
  };
}

// The plugin-section id on both pages: the lower-case slug of the name (handover: h2 id = plugin name).
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
