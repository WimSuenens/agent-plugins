# Result: qa-engineer — 326
Status: done
Abnormality: none
Progress:
  Done: test_bundle_326.sh follows the reworked contracts: the E 7, 8, 9, 10, 17, 18 and 19 lines and their checks, a new *Brief rules* block for run-roles.md, line 144's longer substring, and exp lines 27 and 28 (the old step-5 run-roles line, the heading `## Brief rules`); pin row 3 (slice326-added.txt: the check line and the shorter §7.1 paragraph) and row 4 (a0 at most 55) (363afdf)
  Done: reference build of the contracts' new word-for-word lines plus the throwaway script changes, in a detached git worktree in the scratchpad (removed after): test_bundle_326.sh 103 passed; the full suite red only in run-size-cap (row 9) and test_lean_rules ac19 (the changelog's fingerprints line)
  Next: verification after the build: set run-size-cap (row 9) and the Heavy slack (row 10) from the built figures, then the verdict
Summary:
- Re-verified: on today's build test_bundle_326.sh fails only for the expected reasons (81 FAIL lines: the missing lines, header notes and changelog entry). The checks that pass today are controls or text that stays unchanged: the *Parallel slices* pointer, run-parallel line 3, the old-line control of #317.
- Measured on the reference build, the architect's figures hold to the byte: router 67,778, run-parallel.md 6,739, run-roles.md 9,897, the six walk references 50,605.
- Light walk: 128,884 against 129,587, a margin of 703, and the check passes as it stands.
- Heavy walk: a margin of 3 bytes with slack 5,000 (it passes today, but a developer's build a few bytes longer fails it) and 1,003 with 6,000. Row 10 waits for the build as the feedback says; I set 6,000 then if the built figure agrees.
- Row 9: router plus references measured 163,263 bytes as `run_all_file` counts them, against the cap of 162,000; I set the cap from the built size.
- Moved pins red on today's build for the expected reason: test_run_split a2 and a2b, test_role_tasks f-processes-and-ports-unchanged, test_ownership_tdd ac8-protocol-minus-tests-section-is-baseline, test_parallel ac32-*-check-command, test_slice6_text version-3-13-0.
- Targeted tests for the developer as before: test_bundle_326.sh, test_bundle_a_ci_steps.sh (wd-*), test_integrator.sh (merge-*), test_merge_train.sh (conflict-stderr-*, failed-merge-stderr-*), test_gemba.sh (t318-*).
Artifacts: tests/factory/test_bundle_326.sh, tests/factory/fixtures/split/slice326-added.txt, tests/factory/test_run_split.sh
Decisions:
  - The *Parallel slices* pointer and run-parallel line 3 are now pinned as unchanged (equal to today's line) rather than dropped from the test / rejected: no check / cost to undo: delete two checks
  - Row 10 (Heavy slack 6,000) is left for after the build, as the feedback's Re-verify reads; with 5,000 the check passes today with 3 bytes of margin / rejected: set it now / cost to undo: one number
Open questions: none
Missing: none
