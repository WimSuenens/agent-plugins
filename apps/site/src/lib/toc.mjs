export function tocItems(toc) {
  return (toc?.items ?? []).flatMap((h) => (h.slug === "_top" ? h.children : [h]));
}
