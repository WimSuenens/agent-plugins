<!-- factory:task docs-writer 3 -->

# Feedback: docs-writer — 509
Source: qa
Overturns: none
Findings:
1. `README.md` line 252 (section "Documentation site") — medium, blocks QA's verdict (finding F3 in `reviews/qa-509.md`) — the line says the site has "twelve pages, six in English at the root and six in Dutch under `/nl/`". The page tree has twelve pages per language, twenty-four built (the build line and the twelve bullets of the same section say so). Required text: "The site has twelve pages in each language, twenty-four in all: twelve in English at the root and twelve in Dutch under `/nl/`:" Then search the README and `docs/agents/docs-claims.md` for any other place that states a page count per language ("six", "ten", "twelve", "twenty-four", "16", "24") and make each true; list what you found and changed.
Re-verify: `grep -n` for those counts in `README.md`; `node --test tests/site/names.test.mjs` exits 0.
Constraints: your own paths only; each commit starts with `#509 docs-writer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/16-result-docs-writer.md` as soon as you start (`Status: working`); Summary at most 10 lines.
Output: `README.md`, `work/509/16-result-docs-writer.md`.

## Paths

Paths:
- apps/site/src/content/docs/how-the-factory-works.md
- apps/site/src/content/docs/nl/how-the-factory-works.md
- apps/site/src/content/docs/wayfinding.md
- apps/site/src/content/docs/nl/wayfinding.md
- apps/site/src/content/docs/design.md
- apps/site/src/content/docs/nl/design.md
- apps/site/src/content/docs/toolkit-and-discover.md
- apps/site/src/content/docs/nl/toolkit-and-discover.md
- apps/site/src/data/pages.mjs
- apps/site/src/i18n/ui.mjs
- apps/site/src/lib/rehypePage.mjs
- apps/site/astro.config.mjs
- apps/site/src/styles/
- apps/site/test/
- docs/agents/roles/developer.md
- tests/site/
- README.md
- docs/agents/docs-claims.md
- work/509/
- reviews/qa-509.md
- reviews/qa-509-proof/
shared: none
