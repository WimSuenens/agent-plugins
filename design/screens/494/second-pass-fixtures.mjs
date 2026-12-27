// Second pass of #494: writes fixture plugin folders (growth, empty, minimal) from the prototype's sample data in build.mjs.
//   node design/screens/494/second-pass-fixtures.mjs <repository root> <scratch>/fx (a folder outside the repository)
// Then build each: cd apps/site && PLUGINS_DIR=<scratch>/fx/<name> SITE_OUT_DIR=<scratch>/out-<name> npx astro build
// (the real build uses the repository's plugins/ and out-real). The folder the other second-pass scripts take holds fx/ and out-*.
import fs from "node:fs"; import path from "node:path";
const [,, repo, out] = process.argv;
const src = fs.readFileSync(path.join(repo, "design/screens/494/build.mjs"), "utf8");
const a = src.indexOf("const sampleHooks"); const b = src.indexOf("const states =");
const mod = new Function(src.slice(a, b) + "; return { sampleHooks, sampleManifests, sampleMinimal };")();
const w = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof t === "string" ? t : JSON.stringify(t, null, 2)); };
const base = (root) => { w(`${root}/p/skills/s/SKILL.md`, "---\nname: s\ndescription: d\n---\n"); w(`${root}/p/agents/a.md`, "---\nname: a\ndescription: d\n---\n"); };
const hooksJson = (h) => ({ hooks: Object.fromEntries(h.events.map((e) => [e.event, e.groups])) });
// growth: real plugins + sample hooks + sample manifests
const g = path.join(out, "growth"); fs.cpSync(path.join(repo, "plugins"), g, { recursive: true });
for (const h of mod.sampleHooks) w(`${g}/${h.plugin}/hooks/hooks.json`, hooksJson(h));
for (const m of mod.sampleManifests) w(`${g}/${m.name}/.claude-plugin/plugin.json`, m);
// empty: real plugins without hooks
const e = path.join(out, "empty"); fs.cpSync(path.join(repo, "plugins"), e, { recursive: true }); fs.rmSync(`${e}/factory/hooks`, { recursive: true });
// minimal: one plugin with only name and description
const m = path.join(out, "minimal"); base(m); w(`${m}/${mod.sampleMinimal.name}/.claude-plugin/plugin.json`, mod.sampleMinimal);
