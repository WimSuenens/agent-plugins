# Result: qa-engineer — 494
Status: done
Abnormality: none
Progress:
  Done: ten stale assertions current plus an eleventh (look.test.mjs titles); 17 new tests and an oracle; 12-mutant kill-test; proof screenshots; suites run; verdict written (commits a98f8ee to the last one on item/494)
  Next: none
Summary:
- Verdict pass, standard scope, no blocking finding; two non-blocking notes (F1 a typed page count "Four pages" in the Reference intro, F2 the second pass's polish item).
- Ten stale assertions current: five were already wrong on main (Branding, #471: a11y, pages, wiki, two in section); five follow from this item (three agents counts, two overview). An eleventh (look.test titles unique over both languages) surfaced when `ROUTES` grew to all 16 pages.
- New: tests/site/hooks-manifests.test.mjs (17 tests: states, change without site edit, Dutch draft, three looks one markup, overflow, 7 bad-file builds) and oracle-plugins.mjs; 12 mutants killed.
- Suites: browser 425 tests, 423 pass, 1 skipped, 1 fail (titles, fixed, re-run alone passes); tests/run.sh one FAIL in my own fixture path (fixed, test_release64 34 passed); both not repeated whole after the fix. npm test 65/65, npm run build a11y 16 pages 0 violations, perf 141 of 200 KB.
- Path check exit 0; proof: 12 screenshots in reviews/qa-494-proof/ (1.7 MB, largest under 300 KB).
- Human-only: D and A on long pages, Dutch wording, real keyboard and screen reader, the 490 comment (the lead's).
Artifacts: reviews/qa-494.md, reviews/qa-494-proof/hooks-growth-d-light-phone.png, reviews/qa-494-proof/hooks-real-g-dark-desktop.png, reviews/qa-494-proof/hooks-real-g-dark-phone.png, reviews/qa-494-proof/hooks-real-g-light-desktop.png, reviews/qa-494-proof/hooks-real-g-light-phone.png, reviews/qa-494-proof/manifests-growth-a-dark-phone.png, reviews/qa-494-proof/manifests-real-g-dark-desktop.png, reviews/qa-494-proof/manifests-real-g-dark-phone.png, reviews/qa-494-proof/manifests-real-g-light-desktop.png, reviews/qa-494-proof/manifests-real-g-light-phone.png, reviews/qa-494-proof/reference-g-light-desktop.png, reviews/qa-494-proof/reference-g-light-phone.png, tests/site/hooks-manifests.test.mjs, tests/site/oracle-plugins.mjs, tests/site/oracle-agents.mjs, tests/site/lib.mjs, tests/site/a11y.test.mjs, tests/site/agents.test.mjs, tests/site/pages.test.mjs, tests/site/section.test.mjs, tests/site/wiki.test.mjs, tests/site/look.test.mjs, docs/agents/roles/qa-engineer.md, work/494/04-result-qa-engineer.md
Decisions:
- ROUTES in lib.mjs holds all 16 pages (adds Branding, Hooks, Manifests) / rejected: leave the walk list at ten and fix only the comparisons / cost: one edit, but more minutes per run
- Titles unique within a language, not across (Branding and Hooks keep their name in Dutch by design) / rejected: change the Dutch titles / cost: one line
- Proof from a scratch build of the branch (real data) plus the growth fixture of my own test for D and A phone shots / rejected: screenshots of the developer's prototype / cost: none
Open questions: none
Missing: none
