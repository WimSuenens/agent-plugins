<!-- factory:task docs-writer 1 -->

# Brief: docs-writer — 509
Goal: Bring the README section "Documentation site" in line with the site as it is now (twelve pages per language), and add rows to the claims list for the four new hand-written pages.
Inputs: ticket #509 (`gh issue view 509`); the developer's results `work/509/02-result-developer.md` and `work/509/06-result-developer.md` (the page list, the picture, the open questions on the README and the claims); `README.md`, section "Documentation site" (about lines 248 to 340: the page list, the page count, the build line `a11y: N pages checked`, the list of addresses after a deploy, "Not built yet", and the "Adding a page" and "Draft Dutch pages" subsections); `apps/site/src/data/pages.mjs` (the page tree, the one source); the built site's check line: run `npm run build` in `apps/site` (needs `npm ci` there first when `node_modules` is missing) and quote its `a11y:` line; `docs/agents/docs-claims.md` (its form and its rules); the four new pages in `apps/site/src/content/docs/` and `.../nl/`; `docs/agents/roles/docs-writer.md`. Worktree `.claude/worktrees/509`, branch `item/509`. Test command: `node --test tests/site/names.test.mjs` (the names of commands and files in the README and the pages must exist); never run a site build and a test run at once, both write `apps/site/.astro`.
Constraints:
- The README section was already behind before this item (Branding, Hooks and Manifests were missing). Make every statement in the section true for the page tree as it is: the pages and their addresses (English and Dutch), the count, the build line, the list of addresses after a deploy, the sentence on what is not built yet (the narrative pages now exist; site search and deeper factory topics as pages do not), and the sentence that says which Dutch pages are drafts. Derive the list from `pages.mjs`; keep the section's existing form and voice and change nothing else in the README. Name the pages with one short line each; the four new ones: how the factory works, wayfinding, design, toolkit and discover (credits `mattpocock-skills`).
- Claims list: add one row per behaviour or relation claim the four new pages make about the plugins (the developer's result names the candidates: the merge rule for a light slice, the lead's duties, the integrator's duties, the wayfinding setup effects, the credit of `mattpocock-skills`, and others you find on reading the pages). Each row names the page, the file that owns the claim, its kind and when to re-verify, in the list's own form. Do not list names and paths in backticks (the names test checks them). Verify each claim against its owner file before you list it; a claim a page makes that its owner file does not support is a finding for the developer, not a row.
- No new page, no change to `apps/site/` or `tests/`; a defect you see in a page is a finding. A change to the CHANGELOG is not needed (no plugin file changes in this item).
- Public text: name no private project anywhere. Commit your own paths; each commit starts with `#509 docs-writer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/08-result-docs-writer.md` as soon as you start (`Status: working`); Summary at most 10 lines.
Output: `README.md`, `docs/agents/docs-claims.md`, `work/509/08-result-docs-writer.md`.
Done: Every statement in the README section about the site is true against `pages.mjs` and the build line; the claims list has a verified row for each behaviour claim of the four pages; `node --test tests/site/names.test.mjs` exits 0; the result lists the changed files and findings.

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
