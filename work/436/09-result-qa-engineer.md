# Result: qa-engineer — 436
Status: done
Abnormality: none
Progress:
  Done: width checks updated (2713d0f); four fixes checked, screenshots, UI critique and verdict (9a840ad); tests/run.sh, role note and this result
  Next: none; the developer fixes F2, then QA re-verifies
Summary:
- Verdict block for head 2713d0f (reviews/qa-436.md): one defect, F2, medium.
- F2: on a hand-written page that opens with a section heading, "On this page" lands below that heading (splitAfterLede, from 7f1cf5b); today's ten pages are not affected.
- Targeted test for the developer: node --test --test-concurrency=1 --test-name-pattern="a new page is one entry|a heading added to a content file" tests/site/pages.test.mjs
- Site suite 331 of 334 pass, 2 fail (both F2), 1 skipped; build with 0 accessibility violations; npm test 33 of 33; tests/run.sh ALL PASSED; no off-list path.
- The four fixes work on the ten real pages; the two width checks now state that the article fills the window.
- UI critique: no blocker or major, 4 minor still open.
Artifacts: reviews/qa-436.md, reviews/ui-436.md, reviews/qa-436-shots, tests/site/look.test.mjs, docs/agents/roles/qa-engineer.md
Decisions:
- F2 blocks although no current page shows it / pass with a finding / one small rework round.
Open questions: none
Missing: none
