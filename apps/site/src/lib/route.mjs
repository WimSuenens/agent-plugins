// The page-tree slug and language of a Starlight route ("nl/skills" is the Dutch Skills page).
export function pageOf(route) {
  return { slug: route.id.replace(/^nl(\/|$)/, "").replace(/\/$/, ""), lang: route.lang };
}
