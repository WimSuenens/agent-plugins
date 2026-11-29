# Result: architect — 347
Status: done
Abnormality: none
Progress:
  Done: rework #361 checked (author WimSuenens, marker `<!-- factory:task architect 4 -->` match); result started; findings 1 to 4 in contract 347-release-mode §4, §6.2, §13, role file, this result (this commit)
  Next: none
Summary:
- Finding 1 (M1): §4 step 2: after the rebase and before the hook, a `settle/<run>` with any commit beyond `origin/main` is refused, exit 4, hook not run, nothing pushed. Step 3a: after the hook, more than one commit is refused, exit 4. Only the one release commit is pushed and merged.
- Finding 2 (M2): step 3b: "nothing to release" removes only the worktree and the local branch, never a remote branch. The remote branch is deleted only on the success path, where the cut pushed it.
- Finding 3: recovery after exit 5 is a fresh settle worktree, never a resume (a re-run on the same worktree meets step 2's refusal). The lead removes the worktree and the local branch. It deletes the remote branch only after a failed PR create or merge (the cut's own push), asks the person again, and starts over. Stated in §4 and in §6.2's rule for `references/release.md`.
- Finding 4 (QA F1): an empty `<tickets>` is allowed. Step 2a prints `cut: no ticket left after the interim releases; nothing to cut`, then the step 3b lines, exit 0. Also a §6.2 skip rule: the report says `release: every ticket went out in an interim release`, with no question asked.
- Worked examples for the refusal and the empty list; scenarios S11 to S15 for QA (both security probes, a hook with two commits, recovery, the empty list).
- QA's existing `s7-cut-tickets-*` cases do not use the empty string, so none of them changes (read in `tests/factory/test_release_mode_347.sh:190`).
Artifacts: contracts/347-release-mode.md, docs/agents/roles/architect.md
Decisions:
- recovery after a failed release is a fresh settle worktree with a new yes from the person / rejected: a re-run that skips the hook's cut and the PR creation when the branch holds a commit and a PR is open (the merge train cannot tell a release commit from a foreign one, which reopens M1) / undo: a resume branch in do_cut plus a release-commit marker
- after a failed push, a remote `settle/<run>` is left and named to the person / rejected: deleting it in the recovery (it may be the settle round's) / undo: one line in release.md
- an empty ticket list reaches the cut as `""` and exits 0 with a nothing-to-cut line, beside the release.md skip before the question / rejected: only the text skip (the script would still refuse with exit 2 and the wrong line) / undo: grammar line
Open questions: none
Missing: none
