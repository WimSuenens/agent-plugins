// Marks the rendered HTML of a hand-written page: the lede, and on a page with `steps: true` the ordered list of its h2
// sections and the "your turn" paragraph. Contract: contracts/436-look-g.md sections 3 and 5.
const P = /<p(?=[\s>])/;

export function markContent(html, { steps = false, word = "step" } = {}) {
  const marked = html.replace(P, "<p data-lede");
  if (!steps) return marked;
  const [intro, ...sections] = marked.split(/(?=<h2[\s>])/);
  if (sections.length === 0) return marked;
  const last = sections.length - 1;
  const at = [...sections[last].matchAll(new RegExp(P, "g"))].at(-1)?.index ?? -1;
  if (at >= 0) sections[last] = `${sections[last].slice(0, at)}<p data-your-turn${sections[last].slice(at + 2)}`;
  const items = sections.map((s, i) => `<li><p data-step>${word} ${i + 1}/${sections.length}</p>${s}</li>`);
  return `${intro}<ol data-steps>${items.join("")}</ol>`;
}

// The body in two halves: the narrow-screen "On this page" goes between them. The cut is right after the lede paragraph,
// or at the start of a body that opens with a section, so that the disclosure stays above the first h2. With
// `beforeSection` it is right before the first h2: Home keeps its primary link and run diagram under the lede.
export function splitAfterLede(html, { beforeSection = false } = {}) {
  const lede = /<p\b[^>]*\sdata-lede\b[^>]*>[\s\S]*?<\/p>/.exec(html);
  const section = html.search(/<h2[\s>]/);
  const at = beforeSection && section >= 0 ? section : lede && (section < 0 || lede.index < section) ? lede.index + lede[0].length : 0;
  return [html.slice(0, at), html.slice(at)];
}
