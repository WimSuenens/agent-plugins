// Counts what is countable between the decisions of brand.md; see references/contradictions.md. No dependencies.
//   node check-book.mjs <brand.md> [--max-words <n>] [--no-exclamation] [--never "<word>,<word>"] [--skip D1,D2]
// Sentence length, "!" and forbidden words are counted in the copy a decision quotes, not in the rule around it.
// Exit 1 when there is a finding, 2 on a usage error or a brand.md with errors.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

const QUOTED = /"([^"]+)"|“([^”]+)”|«([^»]+)»|(?<![\p{L}\p{N}])'(.+?)'(?![\p{L}\p{N}])/gu;
const quoted = (text) => [...text.matchAll(QUOTED)].map((m) => m.slice(1).find(Boolean).trim());
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function checkBook(brand, { maxWords, noExclamation, never = [], skip = [] } = {}) {
  const findings = [];
  const palette = (Array.isArray(brand.front.colours) ? brand.front.colours : []).map((c) => String(c.hex).toUpperCase());
  for (const d of brand.sections.flatMap((s) => s.decisions)) {
    const find = (message) => findings.push({ n: d.n, message });
    if (palette.length) for (const [hex] of d.text.matchAll(/#[0-9A-Fa-f]{6}\b/g)) if (!palette.includes(hex.toUpperCase())) find(`${hex} is not in the palette`);
    if (skip.includes(d.n)) continue;
    for (const copy of quoted(d.text)) {
      if (maxWords) for (const s of copy.split(/(?<=[.!?…])\s+/)) if (words(s).length > maxWords) find(`"${s}" has ${words(s).length} words, more than ${maxWords}`);
      if (noExclamation && copy.includes("!")) find(`"${copy}" has an exclamation mark`);
      for (const w of never) if (new RegExp(`(?<![\\p{L}\\p{N}])${escape(w)}(?![\\p{L}\\p{N}])`, "iu").test(copy)) find(`"${copy}" uses "${w}"`);
    }
  }
  return findings;
}

function main(argv) {
  const usage = () => {
    console.error('usage: node check-book.mjs <brand.md> [--max-words <n>] [--no-exclamation] [--never "<word>,<word>"] [--skip D1,D2]');
    return 2;
  };
  const [file, ...rest] = argv;
  if (!file) return usage();
  const options = {};
  for (let i = 0; i < rest.length; i++) {
    const flag = rest[i];
    if (flag === "--no-exclamation") options.noExclamation = true;
    else if (flag === "--max-words" && /^[1-9]\d*$/.test(rest[i + 1] ?? "")) options.maxWords = Number(rest[++i]);
    else if (flag === "--never" && rest[i + 1]) options.never = rest[++i].split(",").map((w) => w.trim()).filter(Boolean);
    else if (flag === "--skip" && /^D\d+(,D\d+)*$/.test(rest[i + 1] ?? "")) options.skip = rest[++i].split(",").map((d) => Number(d.slice(1)));
    else return usage();
  }
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (e) {
    console.error(`cannot read ${file}: ${e.code}`);
    return 2;
  }
  const { brand, errors } = parseBrand(text);
  if (errors.length) {
    console.error(`${file} has errors; run brand.mjs check first`);
    return 2;
  }
  const findings = checkBook(brand, options);
  for (const f of findings) console.log(`FINDING  D${f.n}: ${f.message}`);
  console.log(findings.length ? `${findings.length} finding(s)` : "OK: nothing countable clashes");
  return findings.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
