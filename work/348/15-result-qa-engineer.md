# Result: qa-engineer — 348
Status: done
Abnormality: none
Progress:
  Done: brief read (author and marker checked); result started (2b59d13); suite, targeted test, probes, fingerprints, site steps, path check on 2b59d13; verdict and proof updated (2b187f4, final commit); merge gate run
  Next: none; the lead runs the gate when CI is green and the PR description holds the Proof section
Summary:
- Verdict: pass, Scope standard, 9 criteria, each with P1 run-log and P2 scenario-transcript; updated in place for round 2.
- Build 2b59d13 (clean checkout): `bash tests/run.sh` ALL PASSED (80 files, 22 named skips, none new); test_series_348 121 passed; ac19 green, and fingerprint.sh gives the entry's 674e9867 and 6150485a.
- Security L1 and L2 closed. QA's 5fb2149 checks were red before 6dfc7ab and are green now. 8 more probes match the contract, including the lead's answer A (P2's row prints one line).
- Unchanged behaviour: 20 A3 files of origin/main give byte-equal output under main's and this build's a3-check.sh. T20 and T21 read as the contract gives them.
- Site CI steps: npm test 28 pass, build 10 pages with 0 a11y violations. npm ci and playwright install not run (network).
- paths.sh check: nothing off-list. Gate: verdict read (9 criteria, 2 proof items). Reasons: contract (always human), plus CI pending on 79be90a and no Proof section in the PR description, both the lead's.
- F1 (tests/site AC-9, from #225) stays a low finding outside the slice.
Artifacts: reviews/qa-348.md, reviews/qa-348-scenarios.md
Decisions: none
Open questions:
- A follow-up to retire or scope tests/site/section.test.mjs AC-9 (F1)?
