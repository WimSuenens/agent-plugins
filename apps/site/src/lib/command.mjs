// A command line the way the site's code blocks split it: the command, its arguments, the quoted strings; the whitespace between has no kind.
export function commandTokens(line) {
  let first = true;
  return [...line.matchAll(/"[^"]*"|'[^']*'|[^\s"']+|\s+/g)].map(([m]) => {
    if (/^\s+$/.test(m)) return [null, m];
    if (m[0] === '"' || m[0] === "'") return ["str", m];
    const kind = first ? "cmd" : "arg";
    first = false;
    return [kind, m];
  });
}

// The pieces of a long path, each ending in a slash, so the page may break the line there (a <wbr> goes between them).
export const breakable = (text) => text.split(/(?<=\/)/);
