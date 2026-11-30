# Result: qa-engineer — 348
Status: done
Abnormality: none
Progress:
  Done: rework brief read (author and marker checked); new checks (5fb2149); question to the lead (c80362c); before-build and reference runs; role file (final commit)
  Next: none; the developer builds against the targeted test, after the lead answers question 12
Summary:
- Targeted: `bash tests/factory/test_series_348.sh`. Before the build only the new checks fail, each for its stated reason (got `0 ok v4`, or the P4 line alone): p4-zero-measured, p11-more-measured-than-counted, p12-no-before-item, p4-and-p12-in-order, i-no-series, i-no-series-line-absent. The other 115 checks pass.
- Added controls that pass on both builds: `3 of 3` passes, `10 of 12` passes (numbers, not text), an override A3 with a series passes, and the `not captured` line passes beside series `foo`.
- Scratch reference (a3-check.sh plus contract rows P4, P11, P12 and the 6.1 no-series row, reading A below): targeted test 121 passed, fail=0. The whole suite has only ac19 tooling red, as expected: the docs-writer recomputes the fingerprints after the developer's change.
- Every A3 that passes today still passes. Across all 25 A3 files under tests/ and plugins/ (7 pass today), the reference gives byte-equal output and exit code.
- Whole suite on the current build: FAILURES only in test_series_348 (the 6 new checks). Every other file fail=0.
- Question 12: 6.1's new row, read literally, also prints the no-series line on 4.2's P2 row `series and release: three`, which 4.2 pins as one line. The tests follow reading A (not printed when P2 refused the line).
Artifacts: tests/factory/test_series_348.sh, work/348/12-question-qa-engineer.md, docs/agents/roles/qa-engineer.md
Decisions:
- Tests follow reading A of question 12 (no-series refusal suppressed when P2 refused the series and release line) / chosen over B (both lines) / cost to undo: two check strings
- The line-absent case is checked by counting the no-series line, not by exact stdout (the missing-key refusal's text is not this contract's) / chosen over an exact pin / one check
Open questions:
- Question 12 (work/348/12-question-qa-engineer.md): reading A or B for the interim no-series refusal beside P2.
