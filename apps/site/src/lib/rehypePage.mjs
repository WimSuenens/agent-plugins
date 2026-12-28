// The hast steps of the content pipeline (Sätteri): site-root links get the base path, and every fenced block becomes a
// labelled figure with a Copy button and one span per line. Contracts: contracts/436-starlight-shell.md section 3,
// contracts/436-look-g.md section 4. Registered in astro.config.mjs.
import { ui } from "../i18n/ui.mjs";

export function rehypePage({ base = "" } = {}) {
  const prefix = String(base).replace(/\/+$/, "");
  return {
    name: "page-content",
    element: {
      filter: ["a"],
      visit(node, ctx) {
        const href = node.properties?.href;
        if (typeof href === "string" && href.startsWith("/") && !href.startsWith("//")) ctx.setProperty(node, "href", `${prefix}${href}`);
      },
    },
  };
}

const el = (tagName, properties, children = []) => ({ type: "element", tagName, properties, children });
const text = (value) => ({ type: "text", value });
const tok = (kind, value) => el("span", { "data-tok": kind }, [text(value)]);

// The words that belong to the command of a `claude ...` line.
const SUBCOMMANDS = ["plugin", "marketplace", "install", "add"];

export function tokensOfLine(line) {
  const words = line.split(" ");
  let cmd = "";
  if (line.startsWith("/")) cmd = words[0];
  else if (line.startsWith("claude ")) {
    let n = 1;
    while (SUBCOMMANDS.includes(words[n])) n++;
    cmd = words.slice(0, n).join(" ");
  }
  const out = cmd ? [["cmd", cmd]] : [];
  for (const piece of line.slice(cmd.length).split(/("[^"]*")/)) {
    if (!piece) continue;
    if (piece.startsWith('"') && piece.endsWith('"') && piece.length > 1) { out.push(["str", piece]); continue; }
    const [, before, middle, after] = /^(\s*)(.*?)(\s*)$/.exec(piece);
    if (before) out.push([null, before]);
    if (middle) out.push(["arg", middle]);
    if (after) out.push([null, after]);
  }
  return out;
}

// The one drawing "copy" of design/direction.md.
const copyIcon = () =>
  el("svg", { "data-icon": "copy", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
    el("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    el("path", { d: "M5 15V5a1 1 0 0 1 1-1h10" }),
  ]);

export function codeFigure(source, lang) {
  const t = ui[lang];
  const lines = source.replace(/\n$/, "").split("\n");
  const code = lines.flatMap((line, i) => [
    ...(i > 0 ? [text("\n")] : []),
    el("span", { "data-line": "" }, tokensOfLine(line).map(([kind, value]) => (kind ? tok(kind, value) : text(value)))),
  ]);
  return el("figure", { "data-code": "" }, [
    el("figcaption", {}, [
      el("span", { "data-code-label": "" }, [text(lines[0].startsWith("/") ? t.codeSession : t.codeTerminal)]),
      el("button", { type: "button", "data-copy": "", "data-copied": t.copied }, [copyIcon(), el("span", {}, [text(t.copy)])]),
    ]),
    el("pre", {}, [el("code", {}, code)]),
  ]);
}

// The Lean loop picture of "How the factory works": a fenced block marked `loop` holds the four steps, one per line as
// `name | sentence`. It takes the form of the run diagram (a figure with an ordered list; the drawings are aria-hidden, the
// meaning is in the text). A block that is not four such lines fails the build.
const LOOP_ART = ["work", "step", "step", "done"];

export function loopFigure(source, lang) {
  const t = ui[lang];
  const lines = source.replace(/\n$/, "").split("\n");
  const steps = lines.map((line) => line.split(" | ").map((part) => part.trim()));
  if (lines.length !== LOOP_ART.length || steps.some((s) => s.length !== 2 || !s[0] || !s[1])) {
    throw new Error(`a loop block holds ${LOOP_ART.length} lines of "name | sentence" (got ${JSON.stringify(source)})`);
  }
  const drawing = (art) => (art === "work" ? el("span", { "data-ticks": "" }, [el("i", {}), el("i", {}), el("i", {}), el("i", {})]) : el("i", { "data-node": "" }));
  return el("figure", { "data-run": "", "data-loop": "" }, [
    el("figcaption", {}, [el("span", { "data-run-title": "" }, [text(t.loopCaption)])]),
    el("ol", {}, steps.map(([name, sentence], i) => el("li", {}, [
      el("div", { "data-art": LOOP_ART[i], "aria-hidden": "true" }, [drawing(LOOP_ART[i])]),
      el("p", { "data-name": "" }, [text(name)]),
      el("p", {}, [text(sentence)]),
    ]))),
  ]);
}

// The fence's language is on the `code` child: `data.lang` from the Markdown parser, or a `language-` class.
const isLoopBlock = (node) =>
  (node.children ?? []).some((c) => c.tagName === "code" && (c.data?.lang === "loop" || [].concat(c.properties?.className ?? []).includes("language-loop")));

export function codeBlocks({ fileURL } = {}) {
  const lang = fileURL && String(fileURL).includes("/src/content/docs/nl/") ? "nl" : "en";
  return {
    name: "code-blocks",
    element: {
      filter: ["pre"],
      visit(node, ctx) {
        return isLoopBlock(node) ? loopFigure(ctx.textContent(node), lang) : codeFigure(ctx.textContent(node), lang);
      },
    },
  };
}
