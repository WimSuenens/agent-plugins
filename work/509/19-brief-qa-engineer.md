<!-- factory:task qa-engineer 4 -->

# Feedback: qa-engineer — 509
Source: lead
Overturns: none
Findings:
1. `reviews/qa-509.md` — medium, the merge gate blocks on it — the gate (`merge-gate.sh check`, web-app kind) requires every criterion to link at least one `screenshot` proof item. C2 links only the run-log P10, C3 only P12 and C4 only P11 (each a run-log). Required: add to each of C2, C3 and C4 a screenshot proof item that truly bears on it, and keep the run-logs as well. Take new screenshots where an existing one does not fit, for example: C3 (the README states twelve pages per language) the navigation tree of the built site with its twelve entries, English and Dutch; C2 a built page the performance and accessibility checks covered (the factory page); C4 (the suite passes, AC-9 gone) the loop picture the motion test measures, or another page the suite reads. Do not invent a link between a screenshot and a criterion it does not support: say in the criterion's check what the screenshot shows.
Re-verify: the gate reads the verdict: `bash "$HOME/.claude/plugins/cache/wimsuenens/factory/3.19.0/scripts/merge-gate.sh" check 510 --qa pass --qa-file reviews/qa-509.md --plan <plan file> --kind web-app --security skipped --skip-reason "light documentation item" --touches none --paths "<changed paths>"` prints no `criterion ... links no screenshot` reason (the plan file is the ticket's plan comment: `gh issue view 509 --comments`, the comment starting with the plan; save it to a scratch file outside the repository). The verdict stays `pass` and every other line stays as it is. Images under 200 KB each. Do not run the suite or the build again: nothing but work files changed since your run; say so.
Constraints: your own paths only (`reviews/qa-509.md`, `reviews/qa-509-proof/`); each commit starts with `#509 qa-engineer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Do not push. Write the draft result to `work/509/20-result-qa-engineer.md` as soon as you start (`Status: working`); Summary at most 10 lines.
Output: `reviews/qa-509.md`, `reviews/qa-509-proof/*.png`, `work/509/20-result-qa-engineer.md`.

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
