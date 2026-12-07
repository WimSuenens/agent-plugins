# Result: architect — 436
Status: done
Abnormality: none
Progress:
  Done: contracts/436-look-g.md follows the owner's width choice (one commit, with this result)
  Next: nothing
Summary:
- Section 3: the article fills the window; no 820px, 68ch or 34ch maximum, ledes included; `design/` added to `Paths:`. Matches design/direction.md (d4968fe).
- Developer, stale: apps/site/src/styles/base.css:95 (`p` 68ch) and :100 (Home lede 34ch); check the article and Starlight's content container for a width cap too (not searched by name).
- QA, stale pins: tests/site/look.test.mjs:204 (page body inside 820px) and :279 (68ch and 34ch).
- Searched `820`, `68ch`, `34ch` in tests/site, apps/site/src, README.md and docs; test results unverified (no process run).
Artifacts: contracts/436-look-g.md
Decisions: none
Open questions: none
