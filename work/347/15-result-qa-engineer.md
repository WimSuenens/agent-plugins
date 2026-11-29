# Result: qa-engineer — 347
Status: done
Abnormality: none
Progress:
  Done: brief read (author and marker checked); S11 to S15 added to tests/factory/test_release_mode_347.sh (257d0fb); red on today's build for the expected reasons; green on a throwaway reference build of contract §4 (only the three Documentation reds left); changed-paths check clean; role file
  Next: verification after the developer's rework
Summary:
- Targeted test for the developer: `bash tests/factory/test_release_mode_347.sh`. Turn green: `s11-per-run-*` and `s11-per-item-*` (step 2, a held commit: exit 4, the exact `release refused: settle/9 holds 1 commits …` line, no hook, no PR call, nothing pushed, worktree and branch kept); `s12-*` (step 3a, two hook commits: exit 4 and its line, nothing pushed); `s13-remote-settle-untouched` (step 3b, local-only clean-up); `s14-rerun-*`, `s14-hook-ran-once`, `s14-one-merge-call`, `s14-release-md-fresh-settle-worktree` (recovery); `s15-empty-tickets-*`, `s15-worktree-and-local-branch-gone`, `s15-release-md-every-ticket-interim` (step 2a and the §6.2 phrase).
- Today's build: 26 new checks red, each for its missing behaviour (exit 0 where 4 is wanted, the remote branch deleted, the empty list refused with exit 2). Already green, as guards or fixture preconditions: `s11-per-item-hook-not-run`, `s14-merge-fails-exit-5`, `s14-worktree-and-branch-kept`, the S13 preconditions, `s15-hook-not-run` (vacuous before the build, because the empty list exits 2 first; `s15-empty-tickets-exit-0` is its pair), and the control `s12-control-*` (the fixture hook's one commit is released).
- On a reference build of §4 the file gives 245 passed. The only reds are the three Documentation checks (`s10-this-repo-*`, `s11-repo-tracker-doc-t-link`), still waiting on the docs-writer.
- Exact lines are pinned only where §4 gives them (the two `release refused:` lines, the empty-list output). The text rules have one key phrase each.
- Fixtures only: a bare origin, and a fake `gh` with a new `GHFAIL=create|merge` switch. Nothing was pushed to the real remote.
Artifacts: tests/factory/test_release_mode_347.sh, docs/agents/roles/qa-engineer.md
Decisions:
- S11 to S15 use a fixture hook (`scripts/h.sh`, which logs its calls and makes `$HOOKCOMMITS` commits) instead of this repository's `scripts/release.sh`, so two commits and "hook not run" can be observed / rejected: release.sh fixtures / cost to undo: one fixture function
- S13 runs the step-3b path through the fixture hook making 0 commits, not with no hook declared: same code path, one fixture / rejected: a second fixture without a hook / cost: one fixture
- S13's foreign remote `settle/9` is made by `commit-tree` and a push, not left over from S14: the build being tested deletes S14's own branch on its success path / rejected: reusing S14's push / cost: none
- New check names start `s11-` to `s15-` per the contract's scenarios. They sit beside the older `s11-protocol-*`, `s11-template-t-link`, `s11-repo-tracker-doc-t-link` and `s12-adr-0027-accepted`, whose names do not change / rejected: renaming the old checks / cost: renames
Open questions: none
