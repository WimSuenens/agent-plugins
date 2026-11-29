# Result: developer — 347
Status: done
Abnormality: none
Progress:
  Done: rework brief #363 read (author and marker checked); findings 1 to 4 (8da2868); targeted test and whole suite run; this result
  Next: none
Summary:
- Finding 1 (M1): `merge-train.sh cut` refuses with exit 4 and the contract's exact line, before the hook runs, when settle/<run> holds commits beyond origin/main. After the hook it refuses when there is more than one commit. In both cases nothing is pushed and the worktree is kept.
- Finding 2 (M2): when there is nothing to release, only the worktree and the local branch are removed; a remote settle/<run> is never deleted on that path. A clean-up that does not finish still exits 6.
- Finding 3: the script header and `references/release.md` say how to recover from a failed release: start again from a fresh settle worktree, and remove the remote branch only when the cut itself pushed it.
- Finding 4 (QA F1): an empty ticket list is accepted. It prints `cut: no ticket left after the interim releases; nothing to cut`, does not run the hook, ends with the nothing-to-release lines, and exits 0. `references/release.md` has the rule to skip the release with no question (`every ticket went out in an interim release`).
- Targeted test `bash tests/factory/test_release_mode_347.sh`: 245 passed. All s11 to s15 checks are green; the only reds are the three checks on docs-writer paths (s10 x2, s11-repo-tracker-doc-t-link).
- Whole suite `bash tests/run.sh`: no other red apart from the changelog checks still waiting on the docs-writer, test_lean_rules ac19 and test_slice6_text version-is-the-newest-release. `bash -n` is clean on merge-train.sh.
Artifacts: plugins/factory/scripts/merge-train.sh, plugins/factory/references/release.md
Decisions:
- On the nothing-to-release path, the worktree and local-branch removal is written inline instead of going through the shared clean-up, which also deletes the remote branch / rejected: a flag on the shared clean-up / cost to undo: a few lines
- The step-2 refusal runs before the empty-ticket check, so an empty list on a branch that holds commits is refused too / rejected: the empty list first / cost to undo: swapping two blocks
Open questions:
- For the docs-writer, via the lead, unchanged from round 1: the `## factory 3.14.0 (#347)` changelog entry and the two docs files turn the remaining reds green.
Missing: none
