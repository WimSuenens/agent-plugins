<!-- factory:task qa-engineer 1 -->

# Brief: qa-engineer — 509
Goal: Give the independent light verdict on item #509 (four narrative pages in English and Dutch), after bringing the five tests of `tests/site/` that went stale with the page count up to date.
Inputs: ticket #509 (the four fields: `gh issue view 509`); the developer's result `work/509/02-result-developer.md` (read its Open questions: five stale tests by name, the picture, the Dutch titles); the diff `git diff origin/main...item/509`; `.claude/worktrees/509` on branch `item/509`; the verdict format in the protocol (*The light verdict*, `Scope: light`); the previous verdict `reviews/qa-494.md` as a form example (it is `standard`). Test command, from the repository root: `node --test tests/site/*.test.mjs` (pass the files, not the directory); never run it while a site build runs, both write `apps/site/.astro`. Site build: `npm run build` in `apps/site` (it runs the accessibility and performance checks).
Constraints:
- **Stale tests only, no new tests, no edge sweep** (light verdict). Bring up to date the five tests the developer names, and any other `tests/site/` test that fails only because there are now 12 pages per language (page lists, tree order, counts, route lists, drafts line). A change keeps the test's meaning; do not loosen an assertion to make it pass. Tests are yours; do not edit `apps/site/` or the pages: a defect in them is a finding for the developer.
- **AC-9 of #384.** The ticket says the outdated AC-9 test is removed. Check by search that no test in `tests/site/` diffs the branch against `main` to demand that a slice touches no `plugins/` or `.github/` file (it was removed in #436, commit `2bf66e1`). Say in the verdict what you found; do not recreate or add anything.
- **Criteria**, one check each, each with at least one proof item: C1 the four pages exist in English and Dutch, are in the page tree with navigation and "see also", and the four Dutch pages are `draft` (check: the full `tests/site` suite and a look at the built pages); C2 the site build with its accessibility and performance budgets stays green (check: `npm run build` in `apps/site`, quote the lines); C4 AC-9 is gone and the site tests pass (check: the search above, and the full suite exits 0). The README criterion (C3: the README site section matches the site) is checked in a second, short task after the docs writer: leave it out of this verdict.
- **Proof** kind is `screenshot` (web app). Take, with the site served as `dist` under `/agent-plugins/`, look G light desktop screenshots of the four new pages in English and in Dutch (eight), plus one phone width screenshot of the English factory page in look D dark (the Lean loop picture). Save them under `reviews/qa-509-proof/` with names like `factory-en-g-light-desktop.png`. Keep each image under 200 KB. Read the picture screenshot yourself: the four steps readable, no overflow.
- **Path check.** Run `git diff --name-only origin/main...item/509 | bash "$HOME/.claude/plugins/cache/wimsuenens/factory/3.19.0/scripts/paths.sh" check --ignore work/509/ work/509/03-brief-qa-engineer.md` from the worktree (the brief file's `## Paths` list is the item's list) and quote what it printed under `Path check:`. A changed path outside the list is a finding.
- Public text: name no private project anywhere. Commit your own paths; each commit starts with `#509 qa-engineer: <what>`, and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/04-result-qa-engineer.md` as soon as you start (`Status: working`).
Output: `reviews/qa-509.md` (machine-readable light verdict, `Scope: light`, `Verdict: pass | block`, Path check, Suite, Criteria with proof ids, Proof list, `Human-only criteria:` line naming the owner's review of the Dutch wording), `reviews/qa-509-proof/*.png`, the updated tests in `tests/site/`, `work/509/04-result-qa-engineer.md`.
Done: The five stale tests (and any other that fails only on the page count) are current and the full suite exits 0; the verdict file exists in the format with one check and proof per criterion; the screenshots exist and were read; findings (if any) are listed with the path and what to change; Summary at most 10 lines.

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
