# Result: qa-engineer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 5); pin row 27 guard widened (9b553af); whole suite on 9b553af in a clean detached worktree; independent probes; verdict C14 to C19 and proof (ea18b14 and the final commit); role file note (2ffcfd5); paths check, scans, merge-gate check
  Next: none
Summary:
- Verdict pass, round 3 (build 13cee9d plus 9b553af): 19 criteria, C1 to C13 kept, C14 to C17 for SEC-1 to SEC-4, C18 light path list, C19 re-size after a join; each links run-log P1 and scenario-transcript P2.
- Pin row 27: `r2-name-only-only-the-intended-forms` cuts `git show --name-only --format= <` out of each line before counting; three mutants killed.
- Targeted test 318 passed; whole suite ALL PASSED, 82 files, 7,909 ok, 22 named skips from earlier slices.
- Probes: 15 plan-check item cases fail closed; 6 gate probes (missing proof, route map, no table pause; no plan text echoed); SEC-1 replay with a forged plan; SEC-4 replay; path list and skip.sh on a brief file.
- CI steps: tool-version step and bash tests/run.sh run; site.yml not run (network).
- Paths check clean (75 paths); scans clean.
- Gate check: verdict read 19 criteria, 2 proof items; reasons left are always human (contract) and no Proof section in the PR description (the lead's). The pushed head's CI reads SUCCESS.
- Human-only: C3, C4, C5, C12 as before; new C14, the live 5.1 command on a real ticket.
- Info findings: F3 CRLF or tab plans read light (same names, full check still runs); F4 deferred parts of SEC-3 and the run plan filter.
Artifacts: tests/factory/test_round2_64.sh, reviews/qa-350.md, reviews/qa-350-scenarios.md, docs/agents/roles/qa-engineer.md, work/350/15-result-qa-engineer.md
Decisions:
- Pin row 27 cuts the allowed occurrence out of the line rather than dropping the whole line, so a second form on the same line still counts / rejected a plain `grep -v` of the form / minutes
- Round 3 proof appended as sections of the existing proof file, earlier rounds kept / rejected rewriting the round 1 and 2 text / minutes
Open questions:
- For the lead: the PR description still needs its Proof section before the gate.
