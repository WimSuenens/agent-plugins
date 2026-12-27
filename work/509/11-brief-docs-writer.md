<!-- factory:task docs-writer 2 -->

# Feedback: docs-writer — 509
Source: lead
Overturns: none
Findings:
1. `docs/agents/docs-claims.md`, rows C38, C26, C27 and C40 — minor — the developer reworded the pages after your first pass (commit `549d163`; read `work/509/10-result-developer.md`). The rows must say what the pages now say: C38 (the Docker fallback: local Python only when Docker is not installed; installed but not running, the skill stops and asks), C26 (a decision is locked by shipped code, or because it is irreversible by nature and chosen on purpose: add a row if it is a second claim), C27 and C40 (wayfinding and design are layers over the skills of `mattpocock-skills`, installed beside it, not a declared dependency: only factory and branding declare one in their `plugin.json`; correct the evidence list of C40). Check C13, C17 and C24 against the new wording too, and reread every other row of C10 to C40 against its page sentence once more, in English and in Dutch, where the developer's wording touched it (the merge rule on the factory page, "thin slices", the Docker sentence, the locked sentence, the credit sentences).
2. `README.md` — minor — only if the reworded pages change a statement in your section (they should not); otherwise leave it.
Re-verify: `node --test tests/site/names.test.mjs` exits 0; every row you change names its owner file and was checked against it.
Constraints: your own paths only; each commit starts with `#509 docs-writer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` (the session's attribution rule for this run, which the lead gave in the first brief). Write the draft result to `work/509/12-result-docs-writer.md` as soon as you start (`Status: working`); Summary at most 10 lines. Public text: name no private project.
Output: `docs/agents/docs-claims.md`, `work/509/12-result-docs-writer.md`.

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
