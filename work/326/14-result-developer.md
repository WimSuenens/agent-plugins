# Result: developer — 326
Status: done
Abnormality: none
Progress:
  Done: rework brief read (task #336, author and marker checked) (4dd2fc0); findings 1 to 5 fixed (baa0aa4); targeted tests and full suite run
  Next: none; QA re-verifies, docs-writer adds the changelog entry
Summary:
- F1: ci-steps.sh takes the job-key column from the first key under each job, so a 4-space workflow keeps its directories (`wd-e`).
- F2: the steps block ends only on a non-dash key at or above the `steps:` column, so a list at the indent of `steps:` counts (`wd-f`).
- F3: a working-directory value is read up to its closing quote when quoted, else without a trailing ` #` comment (`wd-g`).
- F4: merge-train.sh names the last rebase call made in the 100-step abort header; a `--skip` is now always recorded as the last call (`skip-abort-*`).
- F5: a failed call's printed output has the home prefix written as `~` (literal match, checked under /bin/bash 3.2) (`home-output-*`).
- `test_bundle_a_ci_steps.sh` 23 passed, `test_merge_train.sh` 72 passed, both exit 0; success output and no-directory output unchanged (existing cases green).
- `bash tests/run.sh`: red only in `rel-changelog-*` (test_bundle_326) and `test_lean_rules` ac19 (the docs-writer's changelog entry); `run-size-cap` is green now.
- No `run-*.md` or run-skill file touched; changed scripts checked with `bash -n` (shellcheck is not installed).
Artifacts: plugins/factory/scripts/ci-steps.sh, plugins/factory/scripts/merge-train.sh
Decisions:
- Home rewrite applies to every `show` output and skips an empty or `/` HOME / rejected: rewriting stdout lines too (not asked; success output must stay unchanged) / cost to undo: one line
Open questions: none
