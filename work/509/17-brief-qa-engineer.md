<!-- factory:task qa-engineer 3 -->

# Feedback: qa-engineer — 509
Source: lead
Overturns: none
Findings:
1. `reviews/qa-509.md` — block on F3 only (README line 252, the page count). The docs-writer fixed it (commit `8f63d25`, `work/509/16-result-docs-writer.md`); nothing else changed since your run except the result files. Required: re-check C3 and give the final verdict.
Re-verify: read README line 252 and the other counts of the section (lines 310 and 345) against `apps/site/src/data/pages.mjs` again and update `reviews/qa-509-proof/readme-check.txt`; `git diff --stat 04450a1..HEAD` shows only `README.md` and work files changed since your suite run, so the suite and build results stand: say so in the verdict, with that diff stat as the evidence. Run `node --test tests/site/names.test.mjs` (the README's names). Mark F3 fixed with the commit; set `Verdict: pass` only if every criterion passes; run the path check as before and quote it.
Constraints: your own paths only; each commit starts with `#509 qa-engineer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/18-result-qa-engineer.md` as soon as you start (`Status: working`); Summary at most 10 lines.
Output: `reviews/qa-509.md`, `reviews/qa-509-proof/readme-check.txt`, `work/509/18-result-qa-engineer.md`.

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
