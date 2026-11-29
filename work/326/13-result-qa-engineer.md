# Result: qa-engineer — 326
Status: done
Abnormality: none
Progress:
  Done: feedback checked (author WimSuenens, marker qa-engineer 4); result working
  Done: regression tests for findings 1 to 5, each red on today's build for the named reason; every other check of both files unchanged (c654170)
  Done: checked against a throwaway reference fix in the scratchpad (never committed), run with FACTORY_ROOT: test_bundle_a_ci_steps 23 of 23, test_merge_train 72 of 72
  Done: verdict reviews/qa-326.md set to block, findings R1 to R5 with repro, expected and actual (6809748); role-file lessons
  Next: after the developer's fix, re-run both files and `bash tests/run.sh`, and turn the verdict back to pass
Summary:
- Targeted tests for the developer, red today:
- `bash tests/factory/test_bundle_a_ci_steps.sh`: wd-e-four-space-indent (1), wd-f-steps-at-the-indent-of-steps (2; also a step key before `run:`), wd-g-trailing-comment-not-in-the-directory (3).
- `bash tests/factory/test_merge_train.sh`: skip-abort-header-names-the-last-call (4), home-output-names-tilde and home-output-no-absolute-prefix (5).
- 4: the ordinary skip path already names `--skip`; the defect is the fixed `--continue` in the 100-step abort, forced by an untracked file that stops every --continue and --skip.
- 5: HOME is set to the test directory and `git branch -D` fails on a kept worktree; the block after its header must show `~/m/`.
- Other checks stay as before: ci-steps 20 passed, merge-train 64 old plus 5 new controls passed.
- Verdict is block until the re-run passes; my own low finding (the `--skip` label) is finding 4.
Artifacts: tests/factory/test_bundle_a_ci_steps.sh, tests/factory/test_merge_train.sh, reviews/qa-326.md, docs/agents/roles/qa-engineer.md
Decisions:
  - Finding 4 is tested at the 100-step abort, the one path where the header misnames the call (the skip that stops is already labelled `--skip`) / rejected: a test of the ordinary skip path (passes today, proves nothing) / cost to undo: delete four checks
  - Finding 3 also covers a quoted value with a comment and a workflow-level default with a comment / rejected: the step case only / cost to undo: trim the fixture
  - The verdict file is set to block now, not left at pass, since the defects escaped the round-1 pass / rejected: leave pass until the re-run / cost to undo: one line
Open questions:
  - Finding 5 has no line in contract 326-standard section 8.2 (its security note says only that the result must not hold a home path); the architect may add the `~` rule to the contract.
  - Observation, not a defect of this item: an untracked file in an item worktree that a branch commit would overwrite makes the rebase loop run 100 times and report "did not finish after 100 steps"; the branch is kept (abort), but the message does not name the cause.
Missing: none
