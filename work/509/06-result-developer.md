# Result: developer — 509
Status: done
Abnormality: none
Progress:
  Done: finding 1 (the Lean loop picture shows still) and finding 2 (one-line commands in the Design and Wayfinding tables); checks run and green; role file updated. Commits: see git log of item/509.
  Next: none
Summary:
- F1: the draw animation and its four `li:nth-child` delays in `base.css` (motion block, plus the container-query variant) now start with `[data-page="home"]`. Measured at no-preference: factory page `[data-art]::after` animation `none,none,none,none`; Home `draw-right` on all four. The picture looks finished still.
- F2: a rule in `base.css`, `@media (width >= 40rem)`, sets `white-space: nowrap; overflow-wrap: normal` on `td:first-child code` of the `design` and `wayfinding` pages only. Measured in G, D, A at 1280, 1024, 800 px: every command is one line (heights 20, 23, 21 px), no horizontal overflow; at 390 px a command may still break and the page has no overflow. Branding tables are untouched (still break as before).
- Screenshots read: the loop in G, D, A, light and dark, 1440 and 390 px (English and Dutch, 24 shots; the page has no overflow in any); the Dutch Design and Wayfinding tables at 1280 px.
- Checks: `node --test --test-concurrency=1 tests/site/look.test.mjs` 69 of 69 pass (includes the motion test); `npm test` in apps/site 66 of 66; `npm run build` a11y 24 pages 0 violations, perf 72 page views 0 over budget (heaviest 142 of 200 KB). The full `tests/site` suite was left to QA.
Artifacts: apps/site/src/styles/base.css, docs/agents/roles/developer.md, work/509/06-result-developer.md
Decisions:
- Scope by `[data-page="home"]` in front of the draw rules / rejected: `:not([data-loop])` (would animate any future run figure) / cost to undo: remove the prefix on six selectors.
- Command column fixed by a CSS rule on `td:first-child code` of the two pages, at 40rem and up (a phone may still break a command) / rejected: a rule for every table (the brief says leave other pages' tables; Branding has tables), and nowrap on a phone (it would overflow 390 px) / cost to undo: delete one rule.
Open questions: none
Missing: none
