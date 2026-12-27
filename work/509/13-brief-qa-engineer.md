<!-- factory:task qa-engineer 2 -->

# Feedback: qa-engineer — 509
Source: lead
Overturns: none
Findings:
1. `reviews/qa-509.md` — the verdict is `block` on F1 and leaves C3 out. Since then: the developer fixed F1 and F2 (commit `0d11e66`, `work/509/06-result-developer.md`), reworded five page sentences (commit `549d163`, `work/509/10-result-developer.md`), and the docs-writer brought the README section and the claims list up to date (`work/509/08-result-docs-writer.md`, `work/509/12-result-docs-writer.md`). Required: give the final light verdict on the branch as it is now.
Re-verify:
- Run the full suite once, from the repository root, as before: `node --test --test-concurrency=1 tests/site/*.test.mjs` (about 18 minutes; nothing else may build or test meanwhile, both write `apps/site/.astro`). It must exit 0. In particular `look.test.mjs` "motion, no-preference: no animation outside Home" passes. A failure is a finding with its location; do not loosen a test.
- `npm run build` in `apps/site`: quote the `a11y:` and `perf:` lines.
- F2: look at the Dutch Design and Dutch Wayfinding tables at 1280 px (new screenshots in `reviews/qa-509-proof/`, replacing the Design one that showed the broken command) and at the English ones; each command on one line.
- F1: one new screenshot of the factory page's picture (desktop, look G light) and a note of what the motion test measured.
- C3 (new criterion): the README section "Documentation site" matches the site: the number of pages and their addresses against `apps/site/src/data/pages.mjs`, the build line against your own build output, the statement on Dutch drafts against the page tree. One check, with proof (the README lines and the page tree line, quoted in a run-log file `reviews/qa-509-proof/readme-check.txt`).
- Rewrite `reviews/qa-509.md` as the final light verdict (C1 to C4, the proof list updated, F1 and F2 marked fixed with the commit, `Human-only criteria:` unchanged). Run the path check as before and quote it.
Constraints: your own paths only (`reviews/qa-509*`, `tests/site/`, `docs/agents/roles/qa-engineer.md`); each commit starts with `#509 qa-engineer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/14-result-qa-engineer.md` as soon as you start (`Status: working`); Summary at most 10 lines. Public text: name no private project.
Output: `reviews/qa-509.md`, `reviews/qa-509-proof/`, `work/509/14-result-qa-engineer.md`.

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
