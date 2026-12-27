// Manifest loader: reads plugins/<plugin>/.claude-plugin/plugin.json. Built in memory at build time; nothing generated is written or committed.
// A file that cannot be read or parsed fails the build and names the file; no manifest at all is the empty list, so a plugins folder
// that has only skills or agents still builds. Empty strings and empty lists count as absent.
import fs from "node:fs";
import path from "node:path";

const visible = (e) => !e.name.startsWith(".");
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const KNOWN = new Set(["name", "description", "version", "domain", "author", "homepage", "repository", "license", "dependencies", "keywords"]);

function readManifest(file, rel) {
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
  const str = (key) => {
    const v = data[key];
    if (v === undefined || v === null) return null;
    if (typeof v !== "string") throw fail(`field "${key}" must be a string`);
    return v.trim() === "" ? null : v;
  };
  const list = (key) => {
    const v = data[key];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v) || !v.every((x) => typeof x === "string")) throw fail(`field "${key}" must be a list of strings`);
    return v.filter((x) => x.trim() !== "");
  };
  const name = str("name");
  if (name === null) throw fail('missing required field "name"');
  const nonEmpty = (v) => (typeof v === "string" && v.trim() !== "" ? v : null);
  let author = null;
  if (data.author !== undefined && data.author !== null) {
    if (typeof data.author === "string") author = nonEmpty(data.author) && { name: data.author, url: null, email: null };
    else if (isObject(data.author)) {
      author = nonEmpty(data.author.name) && { name: data.author.name, url: nonEmpty(data.author.url), email: nonEmpty(data.author.email) };
    } else throw fail('field "author" must be an object or a string');
  }
  let repository = null;
  if (data.repository !== undefined && data.repository !== null) {
    if (typeof data.repository === "string") repository = nonEmpty(data.repository);
    else if (isObject(data.repository) && (data.repository.url === undefined || typeof data.repository.url === "string")) repository = nonEmpty(data.repository.url);
    else throw fail('field "repository" must be a string or an object with a "url"');
  }
  return {
    name,
    description: str("description"),
    version: str("version"),
    domain: str("domain"),
    author,
    homepage: str("homepage"),
    repository,
    license: str("license"),
    dependencies: list("dependencies"),
    keywords: list("keywords"),
    // Any other top-level string field shows with its raw key, so a new field needs no site change.
    extra: Object.entries(data).filter(([k, v]) => !KNOWN.has(k) && typeof v === "string" && v.trim() !== "").map(([key, value]) => ({ key, value })),
  };
}

export function loadManifests(pluginsDir = process.env.PLUGINS_DIR ?? path.resolve(process.cwd(), "../../plugins")) {
  const out = [];
  for (const p of fs.readdirSync(pluginsDir, { withFileTypes: true }).filter((e) => e.isDirectory() && visible(e))) {
    const file = path.join(pluginsDir, p.name, ".claude-plugin", "plugin.json");
    if (!fs.existsSync(file)) continue;
    const m = readManifest(file, `${p.name}/.claude-plugin/plugin.json`);
    out.push({ plugin: p.name, ...m });
  }
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return out.sort((a, b) => cmp(a.name, b.name) || cmp(a.plugin, b.plugin));
}
