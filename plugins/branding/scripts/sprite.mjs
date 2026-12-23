// Builds the sprite and the proof sheet of a custom icon set; no dependencies.
//   node sprite.mjs sprite <folder>                              writes <folder>/icons.svg from every other .svg in it
//   node sprite.mjs sheet <folder> <brand.md> [--library <prefix> <name,name,...>] [--dir <project>]
//                                                               writes <folder>/sheet.html: the set at 24 and 64 px on both grounds
// The sprite holds one <symbol id="<file name>"> per icon; the drawing attributes of the icon's <svg> go onto the symbol, so
// `<svg width="24" height="24"><use href="icons.svg#arrow-left"/></svg>` draws it in the colour of `color`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";
import { load, measure } from "./icon-stroke.mjs";

const DRAWING = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export const iconFiles = (folder) => fs.readdirSync(folder).filter((n) => n.endsWith(".svg") && n !== "icons.svg").sort();

function parts(svg) {
  const open = svg.match(/<svg\b([^>]*)>/i);
  if (!open) throw new Error("the file has no <svg> element");
  const attrs = {};
  for (const m of open[1].matchAll(/([a-zA-Z_:][\w:.-]*)\s*=\s*"([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
  const inner = svg.slice(svg.indexOf(open[0]) + open[0].length, svg.lastIndexOf("</svg>")).trim();
  return { attrs, inner };
}

export function buildSprite(files) {
  const symbols = files.map(({ name, text }) => {
    const { attrs, inner } = parts(text);
    const draw = DRAWING.filter((k) => attrs[k] !== undefined).map((k) => ` ${k}="${esc(attrs[k])}"`).join("");
    return `  <symbol id="${esc(name.replace(/\.svg$/, ""))}" viewBox="${esc(attrs.viewbox ?? "0 0 24 24")}"${draw}>${inner}</symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join("\n")}\n</svg>\n`;
}

export function buildSheet({ brand, files, library = null }) {
  const colour = (role, fallback) => (brand.front.colours ?? []).find((c) => c.role === role)?.hex ?? fallback;
  const bg = colour("background", "#ffffff"), fg = colour("text", "#111111");
  const cell = (svgMarkup, label) => `<figure>${svgMarkup}<figcaption>${esc(label)}</figcaption></figure>`;
  const own = files.map(({ name, text }) => {
    const { attrs, inner } = parts(text);
    const draw = DRAWING.filter((k) => attrs[k] !== undefined).map((k) => ` ${k}="${esc(attrs[k])}"`).join("");
    return { name: name.replace(/\.svg$/, ""), svg: (size) => `<svg width="${size}" height="${size}" viewBox="${esc(attrs.viewbox ?? "0 0 24 24")}"${draw} aria-hidden="true">${inner}</svg>` };
  });
  const lib = (library?.names ?? []).filter((n) => library.set.icons?.[n]).map((n) => {
    const i = library.set.icons[n], w = i.width ?? library.set.width ?? 24, h = i.height ?? library.set.height ?? 24;
    return { name: n, svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${i.body}</svg>` };
  });
  const row = (list, bgc, fgc) => `<div class="row" style="background:${bgc};color:${fgc}">${list.map((i) => cell(`${i.svg(24)}${i.svg(64)}`, i.name)).join("")}</div>`;
  const section = (title, list) => (list.length ? `<h2>${esc(title)}</h2>${row(list, bg, fg)}${row(list, fg, bg)}` : "");
  const m = library ? measure(library.set) : null;
  return `<!DOCTYPE html>
<html lang="${esc(brand.front.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(brand.front.name)} icons: proof sheet</title>
<style>
body { margin: 0; padding: 1.5rem; background: ${bg}; color: ${fg}; font: 16px/1.5 system-ui, sans-serif; }
h1, h2 { margin: 0 0 .75rem; } h2 { margin-top: 2rem; font-size: 1.1rem; }
.row { display: flex; flex-wrap: wrap; gap: 1.25rem; padding: 1rem; border: 1px solid ${fg}; margin-bottom: .75rem; }
figure { margin: 0; display: grid; gap: .4rem; justify-items: center; font-size: 12px; }
figure svg + svg { margin-top: .2rem; }
</style>
</head>
<body>
<h1>${esc(brand.front.name)} icons</h1>
<p>Proof sheet of the working set: each icon at 24 and 64 px, on the background and on the text colour. A concept until a designer has finished it.</p>
${section("Own icons", own)}
${section(`Library: ${library?.set.info?.name ?? ""}`, lib)}
${lib.length ? `<p>Library icons: ${esc(library.set.info?.name ?? "")}, licence ${esc(m.spdx ?? "unknown")}.</p>` : ""}
</body>
</html>
`;
}

async function main(argv) {
  const [cmd, folder, brandFile] = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--library" && argv[i - 2] !== "--library" && argv[i - 1] !== "--dir");
  if (!["sprite", "sheet"].includes(cmd) || !folder || (cmd === "sheet" && !brandFile)) {
    console.error("usage: node sprite.mjs sprite <folder>\n       node sprite.mjs sheet <folder> <brand.md> [--library <prefix> <name,name,...>] [--dir <project>]");
    return 2;
  }
  const names = iconFiles(folder);
  if (!names.length) {
    console.error(`ERROR  no .svg icons in ${folder}`);
    return 2;
  }
  const files = names.map((name) => ({ name, text: fs.readFileSync(path.join(folder, name), "utf8") }));
  if (cmd === "sprite") {
    fs.writeFileSync(path.join(folder, "icons.svg"), buildSprite(files));
    console.log(`WROTE  ${path.join(folder, "icons.svg")}: ${files.length} symbol(s)`);
    return 0;
  }
  const { brand, errors } = parseBrand(fs.readFileSync(brandFile, "utf8"));
  if (errors.length) {
    for (const e of errors) console.error(`ERROR  line ${e.line}: ${e.message}`);
    return 2;
  }
  let library = null;
  const at = argv.indexOf("--library");
  if (at >= 0) {
    try {
      const dirAt = argv.indexOf("--dir");
      const { set } = await load(argv[at + 1], { dir: dirAt >= 0 ? argv[dirAt + 1] : "." });
      library = { set, names: (argv[at + 2] ?? "").split(",").filter(Boolean) };
    } catch (e) {
      console.error(`NOT SHOWN  library icons: ${e.message}`);
    }
  }
  fs.writeFileSync(path.join(folder, "sheet.html"), buildSheet({ brand, files, library }));
  console.log(`WROTE  ${path.join(folder, "sheet.html")}: ${files.length} icon(s)${library ? ` and ${library.names.length} library icon(s)` : ""}`);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = await main(process.argv.slice(2));
