// Measures the stroke width and the licence of an open icon set (an Iconify JSON set); no dependencies.
//   node icon-stroke.mjs <set> [--prefix <iconify prefix>] [--dir <project folder>] [--offline] [--json]
// Looks first in <dir>/node_modules/@iconify-json/<prefix>/icons.json. When it is not there, and unless --offline, it
// fetches the same file from jsDelivr: the set's name is the only thing that leaves the machine.
// Exit 0 when measured, 1 when not (the reason is printed), 2 on bad usage.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Licences the plugin calls open: no obligation beyond keeping the licence text with a copy.
export const OPEN_LICENCES = ["MIT", "ISC", "Apache-2.0", "CC0-1.0"];
// Set names owners use, to the prefix of their @iconify-json package.
export const PREFIXES = { lucide: "lucide", phosphor: "ph", tabler: "tabler", heroicons: "heroicons", "material symbols": "material-symbols", feather: "feather", "bootstrap icons": "bi", "remix icon": "ri", iconoir: "iconoir" };

export const prefixOf = (name) => PREFIXES[name.trim().toLowerCase()] ?? name.trim().toLowerCase().replace(/\s+/g, "-");

// The stroke widths an Iconify set draws with, in px on a 24 px grid, how many icons use each, and how many are filled only.
export function measure(set) {
  const grid = Number(set.height ?? set.info?.height ?? 24) || 24;
  const counts = new Map();
  let filled = 0;
  let total = 0;
  for (const icon of Object.values(set.icons ?? {})) {
    total++;
    const body = String(icon.body ?? "");
    const widths = [...body.matchAll(/stroke-width="([\d.]+)"/g)].map((m) => Number(m[1]));
    if (!widths.length) {
      filled++;
      continue;
    }
    const px = Math.round(((Math.max(...widths) * 24) / (Number(icon.height ?? set.height ?? grid) || grid)) * 100) / 100;
    counts.set(px, (counts.get(px) ?? 0) + 1);
  }
  const strokes = [...counts].map(([px, icons]) => ({ px, icons })).sort((a, b) => b.icons - a.icons || a.px - b.px);
  const spdx = set.info?.license?.spdx ?? null;
  return { name: set.info?.name ?? null, spdx, licence: spdx ? (OPEN_LICENCES.includes(spdx) ? "open" : "licensed") : null, grid, total, filled, strokes };
}

export async function load(prefix, { dir = ".", offline = false, fetchImpl = globalThis.fetch } = {}) {
  const local = path.join(dir, "node_modules", "@iconify-json", prefix, "icons.json");
  if (fs.existsSync(local)) {
    const set = JSON.parse(fs.readFileSync(local, "utf8"));
    const info = path.join(path.dirname(local), "info.json");
    if (!set.info && fs.existsSync(info)) set.info = JSON.parse(fs.readFileSync(info, "utf8"));
    return { set, from: "local package" };
  }
  if (offline) throw new Error(`@iconify-json/${prefix} is not installed in ${dir}, and --offline forbids the lookup`);
  const url = `https://cdn.jsdelivr.net/npm/@iconify-json/${prefix}/icons.json`;
  let res;
  try {
    res = await fetchImpl(url);
  } catch (e) {
    throw new Error(`could not reach jsDelivr (${e.message})`);
  }
  if (!res.ok) throw new Error(res.status === 404 ? `no Iconify set with the prefix "${prefix}"` : `jsDelivr answered ${res.status}`);
  const set = await res.json();
  if (!set.info) {
    try {
      const info = await fetchImpl(`https://cdn.jsdelivr.net/npm/@iconify-json/${prefix}/info.json`);
      if (info.ok) set.info = await info.json();
    } catch {
      // The licence stays unknown: the report says so.
    }
  }
  return { set, from: "jsDelivr" };
}

// One line for a person; the JSON form is the whole result.
export function describe(prefix, m, from) {
  const main = m.strokes[0];
  const stroke = main ? `${main.px} px on a 24 px grid for ${main.icons} of ${m.total} icons${m.strokes.length > 1 ? `; also ${m.strokes.slice(1, 3).map((s) => `${s.px} px (${s.icons})`).join(", ")}` : ""}` : "no stroke attribute: the set is drawn with filled shapes, so a stroke width cannot be measured";
  return `MEASURED  ${prefix}: ${stroke}${m.filled && main ? `; ${m.filled} filled` : ""}. Licence ${m.spdx ?? "unknown"} (${m.licence ?? "unknown"}). From ${from}.`;
}

async function main(argv) {
  const flag = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const skip = new Set(["--prefix", "--dir"].flatMap((n) => (argv.includes(n) ? [argv.indexOf(n) + 1] : [])));
  const name = argv.find((a, i) => !a.startsWith("--") && !skip.has(i));
  if (!name || (argv.includes("--prefix") && !flag("--prefix")) || (argv.includes("--dir") && !flag("--dir"))) {
    console.error("usage: node icon-stroke.mjs <set> [--prefix <iconify prefix>] [--dir <project folder>] [--offline] [--json]");
    return 2;
  }
  const prefix = flag("--prefix") ?? prefixOf(name);
  try {
    const { set, from } = await load(prefix, { dir: flag("--dir") ?? ".", offline: argv.includes("--offline") });
    const m = measure(set);
    console.log(argv.includes("--json") ? JSON.stringify({ prefix, from, ...m }, null, 2) : describe(prefix, m, from));
    return 0;
  } catch (e) {
    console.log(argv.includes("--json") ? JSON.stringify({ prefix, measured: false, reason: e.message }) : `NOT MEASURED  ${name}: ${e.message}`);
    return 1;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = await main(process.argv.slice(2));
