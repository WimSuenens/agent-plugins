// Checks own brand icons (SVG) against brand.md; no dependencies.
//   node check-icons.mjs <icon.svg | folder> <brand.md>      exit 1 when a check fails
// The rules come from the `icons` item with `source: custom` (its `stroke`) and the palette. Every finding is an error:
// an icon that fails is not saved. A folder is checked file by file and as a set (at most 12 icons, one line cap and
// one line join throughout). The sprite `icons.svg` in a folder is skipped.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseBrand } from "./brand.mjs";

export const MAX_ICONS = 12;
const SHAPES = new Set(["path", "circle", "rect", "ellipse", "line", "polyline", "polygon"]);
const ALLOWED = new Set(["svg", "g", "title", "desc", ...SHAPES]);
const INHERITED = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
const NEUTRAL = new Set(["none", "transparent", "inherit"]);
const EDGE = 2; // the margin of the 24 px grid; the centre lines of every shape stay inside [2, 22]
const EPS = 0.011;

const normalise = (v) => {
  v = v.trim().toLowerCase();
  const m = v.match(/^#([0-9a-f]{3})$/);
  return m ? "#" + [...m[1]].map((c) => c + c).join("") : v;
};

function attrsOf(source) {
  const a = {};
  for (const m of source.matchAll(/([a-zA-Z_:][\w:.-]*)\s*=\s*"([^"]*)"|([a-zA-Z_:][\w:.-]*)\s*=\s*'([^']*)'/g)) a[(m[1] ?? m[3]).toLowerCase()] = m[2] ?? m[4];
  if (a.style) for (const d of a.style.split(";")) {
    const [k, ...v] = d.split(":");
    if (k && v.length) a[k.trim().toLowerCase()] = v.join(":").trim();
  }
  return a;
}

const num = (v, d = 0) => (v === undefined || v === "" ? d : Number.parseFloat(v));

function arcPoints(x1, y1, rx, ry, phi, fa, fs_, x2, y2) {
  if (!rx || !ry) return [[x2, y2]];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const p = (phi * Math.PI) / 180, c = Math.cos(p), s = Math.sin(p);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = c * dx + s * dy, y1p = -s * dx + c * dy;
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const sign = fa === fs_ ? -1 : 1;
  const num_ = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const coef = sign * Math.sqrt(Math.max(0, num_ / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
  const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2, cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!fs_ && dt > 0) dt -= 2 * Math.PI;
  if (fs_ && dt < 0) dt += 2 * Math.PI;
  const out = [];
  for (let i = 1; i <= 24; i++) {
    const t = t1 + (dt * i) / 24;
    out.push([cx + rx * Math.cos(t) * c - ry * Math.sin(t) * s, cy + rx * Math.cos(t) * s + ry * Math.sin(t) * c]);
  }
  return out;
}

// The points a path touches: end points, Bezier control points (a hull that may overshoot a little) and sampled arcs.
export function pathPoints(d) {
  const tokens = [...d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g)].map((m) => m[1] ?? Number(m[2]));
  const pts = [];
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0;
  const next = () => tokens[i++];
  const isNum = () => typeof tokens[i] === "number";
  while (i < tokens.length) {
    if (typeof tokens[i] === "string") cmd = next();
    else if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === "Z") { x = sx; y = sy; continue; }
    const take = (n) => { const v = []; for (let k = 0; k < n; k++) { if (!isNum()) return null; v.push(next()); } return v; };
    if (C === "M" || C === "L" || C === "T") {
      const v = take(2); if (!v) break;
      x = rel ? x + v[0] : v[0]; y = rel ? y + v[1] : v[1];
      pts.push([x, y]);
      if (C === "M") { sx = x; sy = y; cmd = rel ? "l" : "L"; }
    } else if (C === "H") { const v = take(1); if (!v) break; x = rel ? x + v[0] : v[0]; pts.push([x, y]); }
    else if (C === "V") { const v = take(1); if (!v) break; y = rel ? y + v[0] : v[0]; pts.push([x, y]); }
    else if (C === "C") {
      const v = take(6); if (!v) break;
      for (let k = 0; k < 6; k += 2) pts.push([rel ? x + v[k] : v[k], rel ? y + v[k + 1] : v[k + 1]]);
      x = rel ? x + v[4] : v[4]; y = rel ? y + v[5] : v[5];
    } else if (C === "S" || C === "Q") {
      const v = take(4); if (!v) break;
      for (let k = 0; k < 4; k += 2) pts.push([rel ? x + v[k] : v[k], rel ? y + v[k + 1] : v[k + 1]]);
      x = rel ? x + v[2] : v[2]; y = rel ? y + v[3] : v[3];
    } else if (C === "A") {
      const v = take(7); if (!v) break;
      const nx = rel ? x + v[5] : v[5], ny = rel ? y + v[6] : v[6];
      pts.push(...arcPoints(x, y, v[0], v[1], v[2], v[3], v[4], nx, ny));
      x = nx; y = ny;
    } else break;
  }
  return pts;
}

function shapePoints(tag, a) {
  if (tag === "path") return pathPoints(a.d ?? "");
  if (tag === "circle") { const r = num(a.r), cx = num(a.cx), cy = num(a.cy); return [[cx - r, cy - r], [cx + r, cy + r]]; }
  if (tag === "ellipse") { const rx = num(a.rx), ry = num(a.ry), cx = num(a.cx), cy = num(a.cy); return [[cx - rx, cy - ry], [cx + rx, cy + ry]]; }
  if (tag === "rect") { const x = num(a.x), y = num(a.y); return [[x, y], [x + num(a.width), y + num(a.height)]]; }
  if (tag === "line") return [[num(a.x1), num(a.y1)], [num(a.x2), num(a.y2)]];
  const nums = (a.points ?? "").trim().split(/[\s,]+/).filter(Boolean).map(Number);
  const out = [];
  for (let k = 0; k + 1 < nums.length; k += 2) out.push([nums[k], nums[k + 1]]);
  return out;
}

// What the brand says about its own icons: the stroke of the custom set, and the palette.
export function rulesOf(brandText) {
  const { brand, errors } = parseBrand(brandText);
  if (errors.length) return { problems: errors.map((e) => `brand.md line ${e.line}: ${e.message}`) };
  const items = Array.isArray(brand.front.icons) ? brand.front.icons : [];
  const own = items.find((i) => i.source === "custom") ?? items.find((i) => i.stroke);
  if (!own || !own.stroke) return { problems: ["brand.md has no icons item with a stroke: run /branding:identity (Imagery) first"] };
  return { stroke: Number(own.stroke), palette: new Set((Array.isArray(brand.front.colours) ? brand.front.colours : []).map((c) => c.hex.toLowerCase())) };
}

// The problems of one icon, and the line cap and join its shapes use.
export function checkIcon(svg, rules) {
  const problems = [];
  const root = svg.match(/<svg\b[^>]*>/i);
  if (!root) return { problems: ["the file has no <svg> element"], caps: [], joins: [] };
  const rootAttrs = attrsOf(root[0]);
  if (!/^0[\s,]+0[\s,]+24[\s,]+24$/.test((rootAttrs.viewbox ?? "").trim())) problems.push(`viewBox must be 0 0 24 24, not "${rootAttrs.viewbox ?? "missing"}"`);
  if (/<script\b/i.test(svg) || /\son[a-z]+\s*=/i.test(svg) || /<foreignObject\b/i.test(svg)) problems.push("the icon holds a script, an event handler or a foreignObject");
  if (/(?:href|xlink:href)\s*=\s*["']/i.test(svg) || /url\(/i.test(svg) || /@import/i.test(svg)) problems.push("the icon points at another resource (href or url())");
  if (/<style\b/i.test(svg) || /\sclass\s*=/i.test(svg)) problems.push("a <style> element or a class makes the icon depend on page CSS: use attributes");
  if (/<text\b/i.test(svg)) problems.push("the icon holds <text>: draw the letters as paths");
  if (/<image\b/i.test(svg) || /data:image\//i.test(svg)) problems.push("the icon holds a raster image");

  const caps = new Set(), joins = new Set(), colours = new Set();
  const stack = [{}];
  let shapes = 0;
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, rawTag, body, selfClose] = m;
    const tag = rawTag.toLowerCase();
    if (closing) { if (stack.length > 1) stack.pop(); continue; }
    if (!ALLOWED.has(tag)) { problems.push(`<${tag}> is not allowed: use path, circle, rect, ellipse, line, polyline, polygon and g`); if (!selfClose) stack.push(stack.at(-1)); continue; }
    const a = attrsOf(body);
    if (a.transform) problems.push(`a transform on <${tag}> is not supported: apply it to the coordinates`);
    const inherited = { ...stack.at(-1) };
    for (const k of INHERITED) if (a[k] !== undefined) inherited[k] = a[k].trim();
    if (!selfClose) stack.push(inherited);
    if (!SHAPES.has(tag)) continue;
    shapes++;
    const fill = normalise(inherited.fill ?? "black"), stroke = normalise(inherited.stroke ?? "none");
    if (!NEUTRAL.has(fill)) problems.push(`a <${tag}> is filled (${fill}): an outline icon has fill="none"`);
    if (NEUTRAL.has(stroke)) problems.push(`a <${tag}> has no stroke: give it a stroke of currentColor or a palette colour`);
    else {
      colours.add(stroke);
      if (stroke !== "currentcolor" && !rules.palette.has(stroke)) problems.push(`stroke ${stroke.toUpperCase()} is not in the palette of brand.md`);
    }
    const width = Number(inherited["stroke-width"] ?? 1);
    if (!(Math.abs(width - rules.stroke) < 0.0001)) problems.push(`a <${tag}> has stroke-width ${inherited["stroke-width"] ?? "1 (the default)"}, brand.md says ${rules.stroke}`);
    caps.add(inherited["stroke-linecap"] ?? "butt");
    joins.add(inherited["stroke-linejoin"] ?? "miter");
    for (const [px, py] of shapePoints(tag, a)) {
      if (![px, py].every(Number.isFinite)) { problems.push(`a <${tag}> has coordinates that cannot be read`); break; }
      if (px < EDGE - EPS || px > 24 - EDGE + EPS || py < EDGE - EPS || py > 24 - EDGE + EPS) {
        problems.push(`a <${tag}> reaches (${Math.round(px * 100) / 100}, ${Math.round(py * 100) / 100}), outside the safe area of 2 to 22`);
        break;
      }
    }
  }
  if (!shapes) problems.push("the icon draws nothing");
  if (colours.size > 1) problems.push(`the icon uses ${colours.size} colours (${[...colours].join(", ")}): one colour only`);
  if (caps.size > 1) problems.push(`the icon mixes line caps (${[...caps].join(", ")})`);
  if (joins.size > 1) problems.push(`the icon mixes line joins (${[...joins].join(", ")})`);
  return { problems: [...new Set(problems)], caps: [...caps], joins: [...joins] };
}

// A folder: every icon, then the set. Returns { file, problem } rows.
export function checkSet(files, rules) {
  const rows = [];
  const styles = new Map();
  if (files.length > MAX_ICONS) rows.push({ file: "(set)", problem: `a custom set has at most ${MAX_ICONS} icons, this one has ${files.length}` });
  for (const f of files) {
    const name = path.basename(f.file);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\.svg$/.test(name)) rows.push({ file: name, problem: "the file name is lower-case words joined by hyphens, like arrow-left.svg" });
    const r = checkIcon(f.text, rules);
    for (const problem of r.problems) rows.push({ file: name, problem });
    if (r.caps.length === 1 && r.joins.length === 1) styles.set(name, `${r.caps[0]}/${r.joins[0]}`);
  }
  const tally = new Map();
  for (const s of styles.values()) tally.set(s, (tally.get(s) ?? 0) + 1);
  if (tally.size > 1) {
    const main = [...tally].sort((a, b) => b[1] - a[1])[0][0];
    for (const [name, s] of styles) if (s !== main) rows.push({ file: name, problem: `line cap and join ${s} differ from the rest of the set (${main})` });
  }
  return rows;
}

function main(argv) {
  const [target, brandFile] = argv.filter((a) => !a.startsWith("--"));
  if (!target || !brandFile) {
    console.error("usage: node check-icons.mjs <icon.svg | folder> <brand.md>");
    return 2;
  }
  const rules = rulesOf(fs.readFileSync(brandFile, "utf8"));
  if (rules.problems) {
    for (const p of rules.problems) console.log(`FAIL  ${p}`);
    return 1;
  }
  const isDir = fs.statSync(target).isDirectory();
  const names = isDir ? fs.readdirSync(target).filter((n) => n.endsWith(".svg") && n !== "icons.svg").sort() : [path.basename(target)];
  const files = names.map((n) => ({ file: n, text: fs.readFileSync(isDir ? path.join(target, n) : target, "utf8") }));
  const rows = isDir ? checkSet(files, rules) : checkSet(files, rules).filter((r) => r.file !== "(set)");
  for (const r of rows) console.log(`FAIL  ${r.file}: ${r.problem}`);
  console.log(rows.length ? `FAILED: ${rows.length} problem(s) in ${new Set(rows.map((r) => r.file)).size} file(s)` : `OK: ${files.length} icon(s)`);
  return rows.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
