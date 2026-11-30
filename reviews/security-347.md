# Security review: #347 (PR #358)

Verdict: pass. No critical or high finding. Two medium findings in `merge-train.sh cut`, both closed in rework (see *Re-review*). One low finding stands by design.

## Scope
Every file changed against origin/main (44 paths): the six changed scripts (`plugins/factory/scripts/{board,factory-config,merge-train,release-hook,run-state}.sh`, `scripts/release.sh`), the texts (protocol, integrator agent, `references/release.md`, run-close-run 3a, setup template, setup skill, T-link, ADR 0027, CONTEXT.md, contracts 347-*), `plugin.json`, the test and fixture changes, the role files and `work/347/`.

## Checks
- Fenced text (F1, F6): the protocol's integrator *Shell* line and the *Messages* sentence are word for word contract 347-release-mode §11.1 and §11.2, which carry ADR 0027 decision B. The line widens the integrator only to `merge-train.sh cut` for the run's release, and the lead asks the person first. `references/release.md` step 3 asks the person in the session, and silence, a timeout or a default is no answer. `integrator.md` blocks without `Approved:`. F1 is unchanged. T-link matches §11.3. No other fenced item and no egress (E) is touched.
- Input handling: `<run>`/`<id>` must be digits. `<tickets>` must match `^[0-9]+(,[0-9]+)*$` on exactly one line, in both `merge-train.sh` and `release.sh`. The branch must be `settle/<run>` and not the main checkout. The PR title and body hold only fixed words and numbers. `new` is validated as semver before `sed`. Changelog text goes to awk through ENVIRON, not `-v` or program text. The tag name is built from a semver-checked version. Push is `-u` with no force. No eval.
- `release-hook.sh`: `mktemp` is checked (`|| exit 2`), the trap removes the temp file, and the file is removed before `exec`. The mode is read from the same file as the hook's declaration, the base's first, so a branch cannot flip the mode under a hook that the base declares. An invalid mode fails closed (exit 2, so merge-train exits 4 and nothing is merged).
- `factory-config.sh release` probes: `per-itemx`, `per-run $(id)`, `release:per-run` and a doubled line are refused with exit 5. The line is never echoed. CR and trailing spaces are accepted.
- `run-state.sh interim-releases` probes: entries holding `$(id)`, or a version starting `../`, are refused by their number and never echoed.
- `board.sh finish` writes fixed text only. `release-hook:` does not match `^release:`.
- Dependency audit: no manifest changed by the item (the repo's manifests live under `apps/` and `plugins/toolkit/`, all untouched). Runtime: bash 3.2.57, git 2.39.5, gh 2.94.0.
- work/ hygiene: `git log -S"$HOME/" origin/main..HEAD -- work/` is empty, and so is `git grep "$HOME/" HEAD`. Every work/347 file is `NN-<type>-<role>.md` or `00-lead-state.md`. No secret pattern appears in the added lines.
- Changed paths: `paths.sh check --own-role-files` with the brief's ignores prints no `off-list:` line.
- Targeted test `test_release_mode_347.sh`: 207 passed, fail=1. The reds are on docs-writer paths, as the developer's result says.

## Findings
1. `plugins/factory/scripts/merge-train.sh` do_cut (the `rev-list --count "$base..HEAD"` test and the push/PR/merge after it). Severity: medium.
   Problem: cut pushes and merges every commit on `settle/<run>`, not only the commit the hook made. A settle worktree that already holds commits gets them merged under the release approval, with no QA or security stage. This can happen when cut runs in the settle round's own worktree before the settle merge, or in a reused worktree. Under `per-item` or with no hook, the hook makes no commit, so those commits alone get merged as "the release".
   Probe: a fixture with `release: per-item` and one unreviewed commit on `settle/9`. The result was `released 9: PR of settle/9 (approved T)`, exit 0, with `gh pr create`/`gh pr merge` stubbed. This lets the person's release yes stand in for another merge (F1/F3 adjacent). `references/release.md` says the release PR holds only the version and changelog, but nothing checks it.
   Fix: after the rebase and before the hook, refuse (exit 4, worktree kept) when `base..HEAD` is not empty. After the hook, require at most one commit. The contract §4 step order needs a line for this; route it through the architect.
2. `plugins/factory/scripts/merge-train.sh` do_cut, "nothing to release" path (`do_clean >/dev/null`). Severity: medium.
   Problem: `do_clean` also deletes the remote branch `settle/<run>` when one exists. Contract §4 step 3 says only "the worktree and the local branch removed". The cut pushed nothing on this path, so a remote `settle/<run>` belongs to someone else: for example, the settle round's unmerged branch with an open PR.
   Probe: remote `settle/9` held a commit, and a fresh local `settle/9` was cut from origin/main with no hook. Output: `done release 9 -- nothing to release`, exit 0, and the remote branch was gone, silently.
   Fix: on this path, remove only the worktree and the local branch. Delete the remote branch only when the cut pushed it.
3. `scripts/release.sh` do_cut: `what` (check-bump's classification text, which can carry a `Release: major (<reason>)` reason from changelog content) goes into CHANGELOG.md and the `cut:` line that reaches the tracker. Severity: low. It is passed safely through ENVIRON, and the lead scans before posting. Fix: none required. Optionally strip control characters from `what`.

## Verdict (round 1)
pass (no critical or high finding). Findings 1 and 2 were recommended for a rework before the release is first used.

## Re-review (after rework 8da2868, e7321a3 and the docs commits 30ef93c, 58d5e7c)
- Finding 1 closed. After the rebase and before the hook, `do_cut` refuses with exit 4 when `origin/main..HEAD` is not empty. After the hook, it refuses more than one commit (exit 4), so nothing is pushed and the worktree is kept.
  - Probe 1 re-run (`release: per-item`, one unreviewed commit on `settle/9`): `release refused: settle/9 holds 1 commits beyond origin/main`, exit 4. The stubbed `gh` was never called, and the remote is unchanged.
  - New probe, a fixture hook that makes two commits on `cut`: `release refused: the release hook made 2 commits`, exit 4. No push, no `gh` call.
- Finding 2 closed. The nothing-to-release path removes only the worktree and the local branch, and never calls `ls-remote` or `push --delete`.
  - Probe 2 re-run (a remote `settle/9` holding unmerged work, no hook): `done release 9 -- nothing to release`, exit 0, and the remote `settle/9` is still there.
  - Same result with the empty ticket list.
  - The remote branch is deleted only on the path where the cut pushed it (after a successful merge).
- Empty ticket list: the grammar allows only the empty string, or digits separated by commas on one line. Probes `1\n2`, `1,`, `,1`, `1;id`, `-1` and `1 2` are all refused with exit 2. When the list is empty, the hook is not run.
- Recovery after exit 5 (`references/release.md` step 7, contract section 4): there is no automatic resume, and a re-run on the same worktree is refused by the empty-branch check.
  - The remote branch is deleted by hand only when the cut's own push succeeded. After a failed push, a remote `settle/<run>` is left alone and named to the person.
  - The person is asked the release question again, so an earlier yes is never reused. This is sound.
- Docs commits (`docs/agents/factory.md`, `docs/agents/issue-tracker.md`, CHANGELOG.md, README.md, `docs/factory/reference.md`, `docs/factory/release-runbook.md`): they hold no secret, no home path and no `work/` citation, and they make no claim that weakens an approval.
  - `reviews/qa-347.md` names the branch `item/347`. This is info only: a branch name is barred only in decision cards and needs-you comments.
- Hygiene: `git log -S"$HOME/"` over `work/` is empty, and so is `git grep "$HOME/" HEAD`. Every `work/347` file name is in its form. The changed-paths check prints no `off-list:` line. No manifest changed, so there is no dependency audit to run.
- `tests/factory/test_release_mode_347.sh`: 248 passed, 0 failed.

## Final verdict: pass
No open critical, high or medium finding. Findings 1 and 2 are closed; finding 3 (low) stands by design.
