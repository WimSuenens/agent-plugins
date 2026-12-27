# Result: qa-engineer — 509
Status: done
Abnormality: none
Progress:
  Done: full suite (exit 0), build, F1 and F2 re-checked with new screenshots, C3 README check, final verdict written.
  Next: none
Summary:
- Final light verdict: block, on one finding, F3, in the README (the docs-writer's file).
- F3: `README.md` line 252 says "twelve pages, six in English ... and six in Dutch"; the tree has twelve per language, 24 built. Fix: "twelve pages in each language, twenty-four in all: twelve in English at the root and twelve in Dutch under /nl/". It was already wrong on main (ten, five and five).
- Suite: `node --test --test-concurrency=1 tests/site/*.test.mjs` exit 0 (457 tests, 456 pass, 1 skipped); the motion test passes.
- Build: `a11y: 24 pages checked, 0 violations`; `perf: 72 page views checked, 0 over budget; heaviest 142 of 200 KB ... slowest largest paint 944 of 2500 ms`.
- F1 fixed (0d11e66): loop figure has no animation under no-preference (measured, empty list). F2 fixed: 12 of 12 command cells one line at 1280 px, English and Dutch.
- C1, C2, C4 pass; C3 blocks only on line 252 (addresses, build line, Dutch-draft statement match). Path check ok.
- Human-only: owner reviews the four Dutch pages. Re-run after the README fix is a read of line 252 only.
Artifacts: reviews/qa-509.md, reviews/qa-509-proof/readme-check.txt, reviews/qa-509-proof/build-log.txt, reviews/qa-509-proof/suite-log.txt, reviews/qa-509-proof/design-en-g-light-desktop.png, reviews/qa-509-proof/design-nl-g-light-desktop.png, reviews/qa-509-proof/wayfinding-en-g-light-desktop.png, reviews/qa-509-proof/wayfinding-nl-g-light-desktop.png, reviews/qa-509-proof/how-the-factory-works-en-g-light-desktop-loop.png, work/509/14-result-qa-engineer.md
Decisions: none
Open questions: none
Missing: none
