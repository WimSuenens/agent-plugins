// Inline specimen icons of a library set for the presentation and the style guide, with the licence text; no dependencies.
//   node icon-specimens.mjs <set> <name,name,...> --brand <brand.md> [--dir <project>] [--licence-to <folder>]
// Prints one <svg data-icon data-icon-set> per icon to stdout, and the line the page must carry. With --licence-to it
// also writes LICENSE-<slug>.txt (the licence text of the set's package) into the folder. The set is named as brand.md
// names it under `icons`, so check-showcase.mjs can match them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";
import { load, prefixOf, measure } from "./icon-stroke.mjs";

export const slug = (set) => set.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const licenceFile = (set) => `LICENSE-${slug(set)}.txt`;
export const creditLine = (item) => `Icons: ${item.set}, ${item.spdx ?? item.licence}, ${item.source}`;
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function specimen(set, setName, name) {
  const i = set.icons?.[name];
  if (!i) return null;
  const w = i.width ?? set.width ?? 24, h = i.height ?? set.height ?? 24;
  return `<svg class="icon" viewBox="0 0 ${w} ${h}" width="24" height="24" role="img" aria-label="${esc(name)}" data-icon="${esc(name)}" data-icon-set="${esc(setName)}">${i.body}</svg>`;
}

// The set's own LICENSE file, from the repository its info.json names, through jsDelivr (one host for everything).
export async function licenceText(info, { offline = false, fetchImpl = globalThis.fetch } = {}) {
  const url = info?.license?.url ?? "";
  const m = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/);
  if (!m) throw new Error(`the licence text cannot be fetched${url ? `: copy it from ${url}` : ": the set names no licence file"}`);
  if (offline) throw new Error(`--offline forbids fetching the licence text: copy it from ${url}`);
  const res = await fetchImpl(`https://cdn.jsdelivr.net/gh/${m[1]}/${m[2]}@${m[3]}/${m[4]}`);
  if (!res.ok) throw new Error(`jsDelivr answered ${res.status} for the licence text: copy it from ${url}`);
  const text = (await res.text()).trim();
  return `${info.name ?? ""} icons, licence ${info.license.spdx ?? info.license.title}. Copied from ${url}\n\n${text}\n`;
}

async function main(argv) {
  const flag = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const valued = new Set(["--brand", "--dir", "--licence-to"].flatMap((n) => (argv.includes(n) ? [argv.indexOf(n) + 1] : [])));
  const [setArg, namesArg] = argv.filter((a, i) => !a.startsWith("--") && !valued.has(i));
  if (!setArg || !namesArg || !flag("--brand")) {
    console.error("usage: node icon-specimens.mjs <set> <name,name,...> --brand <brand.md> [--dir <project>] [--licence-to <folder>]");
    return 2;
  }
  const { brand, errors } = parseBrand(fs.readFileSync(flag("--brand"), "utf8"));
  if (errors.length) {
    for (const e of errors) console.error(`ERROR  line ${e.line}: ${e.message}`);
    return 2;
  }
  const item = (Array.isArray(brand.front.icons) ? brand.front.icons : []).find((i) => i.set.toLowerCase() === setArg.toLowerCase());
  if (!item) {
    console.error(`ERROR  brand.md has no icons item named "${setArg}"`);
    return 2;
  }
  if (item.source === "custom") {
    console.error(`ERROR  ${item.set} is a custom set: show its own files`);
    return 2;
  }
  if (item.licence === "licensed") {
    console.error(`ERROR  ${item.set} is a licensed set: its icons are never copied into a file`);
    return 1;
  }
  const prefix = prefixOf(item.set);
  const opts = { dir: flag("--dir") ?? ".", offline: argv.includes("--offline") };
  try {
    const { set } = await load(prefix, opts);
    const names = namesArg.split(",").filter(Boolean);
    const out = names.map((n) => ({ n, svg: specimen(set, item.set, n) }));
    const missing = out.filter((o) => !o.svg).map((o) => o.n);
    if (missing.length) console.error(`NOT FOUND  ${missing.join(", ")} in ${prefix}`);
    for (const o of out) if (o.svg) console.log(o.svg);
    const spdx = measure(set).spdx;
    console.log(`<!-- ${creditLine({ ...item, spdx })} -->`);
    if (flag("--licence-to")) {
      fs.mkdirSync(flag("--licence-to"), { recursive: true });
      const file = path.join(flag("--licence-to"), licenceFile(item.set));
      fs.writeFileSync(file, await licenceText(set.info, opts));
      console.error(`WROTE  ${file}`);
    }
    return missing.length ? 1 : 0;
  } catch (e) {
    console.error(`NOT SHOWN  ${item.set}: ${e.message}`);
    return 1;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = await main(process.argv.slice(2));
