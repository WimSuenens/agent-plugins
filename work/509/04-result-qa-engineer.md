# Result: qa-engineer — 509
Status: done
Abnormality: none
Progress:
  Done: five stale tests brought up to date (commit 5822600); full suite run; build run; nine screenshots taken and read; verdict written.
  Next: none
Summary:
- Verdict: block (Scope: light). One finding stops it: F1, `look.test.mjs` "motion, no-preference: no animation outside Home" fails (455 of 456 pass).
- F1 cause: `apps/site/src/styles/base.css` lines 317 to 322 animate `figure[data-run] [data-art]::after`; the Lean loop picture is `figure[data-run][data-loop]`, so it animates on the factory page. Fix is the developer's (scope to Home or exclude `[data-loop]`), or the lead decides the rule changes; the test is not loosened.
- Stale tests fixed in `tests/site/` (lib.mjs routes, a11y, pages, section): meaning kept; the suite takes about 18 minutes.
- AC-9 of #384: no such test remains in `tests/` (removed in 2bf66e1); nothing recreated.
- C1 pass, C2 pass (`a11y: 24 pages checked, 0 violations`; perf 142 of 200 KB), C4 block (suite not green). C3 left out as briefed.
- Picture read: four steps readable on a 390 px dark look D screen, no overflow. Minor F2: Dutch Design table breaks a command word.
- Path check: ok. CI steps: none in the brief; repo steps cover no changed path.
Artifacts: reviews/qa-509.md, reviews/qa-509-proof/build-log.txt, reviews/qa-509-proof/suite-log.txt, reviews/qa-509-proof/design-en-g-light-desktop.png, reviews/qa-509-proof/design-nl-g-light-desktop.png, reviews/qa-509-proof/how-the-factory-works-en-d-dark-phone.png, reviews/qa-509-proof/how-the-factory-works-en-g-light-desktop.png, reviews/qa-509-proof/how-the-factory-works-nl-g-light-desktop.png, reviews/qa-509-proof/toolkit-and-discover-en-g-light-desktop.png, reviews/qa-509-proof/toolkit-and-discover-nl-g-light-desktop.png, reviews/qa-509-proof/wayfinding-en-g-light-desktop.png, reviews/qa-509-proof/wayfinding-nl-g-light-desktop.png, tests/site/lib.mjs, tests/site/a11y.test.mjs, tests/site/pages.test.mjs, tests/site/section.test.mjs, tests/site/wiki.test.mjs, docs/agents/roles/qa-engineer.md, work/509/04-result-qa-engineer.md
Decisions:
- Counted the failing motion test as a finding for the developer, not a stale test: its rule (no animation outside Home) is older than the item and the page count has no part in it / rejected: loosening it to allow `[data-loop]` / cost to undo: none, nothing changed.
- Marked C1 pass although the suite is not green, because every test about pages, tree, see-also and drafts passes; the one failure goes to C4 / cost to undo: one word.
Open questions:
- Should the loop picture animate (a rule change for the owner) or stay still (developer scopes the CSS)? Leaning: still, as the rule says.
Missing: none
