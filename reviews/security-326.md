# Security review — item 326 (PR #332)

Verdict: pass (no critical or high finding; two low findings, one informational note)

Scope: every file in `git -c core.quotePath=false diff --no-renames --name-only origin/main...item/326` (43 paths): the three changed scripts, the plugin prose (protocol, run skill, run-roles, run-parallel, hansei, four agent files), plugin.json, tests and fixtures, the architect, developer and qa-engineer role files, contracts 326-standard and 326-release, and `work/326/`.

## Checks run

- Changed-paths check (`paths.sh check --own-role-files` with the item's ignores): no `off-list:` line, exit 0.
- Home paths: `git log -S"$HOME/" origin/main..HEAD -- work/ reviews/` empty; `git grep "$HOME/" HEAD` empty. All files in `work/326/` are named `NN-<type>-<role>.md` (`00-lead-state.md` as allowed).
- Secrets: none in the diff.
- Dependency audit: no package manifest or lockfile changed (the plugin is bash, awk, jq and Markdown; no third-party dependency added). Runtime here: git 2.39.5. `shellcheck` is not installed on this machine, so the scripts were checked with probes and the suite, not lint.
- Targeted tests: test_bundle_a_ci_steps (20 passed), test_integrator (78), test_merge_train (64), test_gemba (467, 1 skipped) all exit 0; test_bundle_326 fails only `rel-changelog-*`, which is the changelog entry that docs-writer still has to add (not a security matter).

## Focus areas

- `ci-steps.sh` (OWASP A03 injection): the new `working-directory:` values are printed and never expanded or run. Probe: a workflow `defaults.run.working-directory: "$(touch …)"` and a step `working-directory: ../../etc` with `run: echo \`id\`` printed verbatim, and no file was created. The workflow path guard (`.github/workflows/`, no `..`) is unchanged.
- `integrator.sh`: `deps_first` is the earlier loop moved into a function. Ids reach it unquoted from the snapshot, as before. The 10,000-round guard bounds cycles. Nothing new is run from snapshot text.
- `merge-train.sh` (A09 logging of sensitive data): the new stderr output covers git rebase, push, push --delete, branch -D and `gh pr merge`. Probe: with an origin URL holding `user:token@`, failed `git push --force-with-lease`, `push --delete` and `ls-remote` print the URL without the credentials (0 matches for the token). `gh pr merge` does not print the token. The output of the failed push was already printed on stdout before this slice.
- Gemba view (#318): the lead now reads a `Bash` input whole, not its first 300 characters. The view stays in the lead's context under the same 30,000-character cap. The posted gemba line and the 5 Whys still forbid copied transcript text and values, and posting still goes through the scan. More text is read, but the slice adds no new path to a posted record.
- Commit rule (#322): `git add -- <paths> && git commit -- <paths>` stops a role from sweeping another role's staged files (a stray `.env`, for instance) into the `--merge` history. This is an improvement.
- Long-running processes (#316): the brief names the stop command, and a role that may not run it does not start the process. Nothing here widens the shell scope, and the fence F6 is untouched.
- Conflict with main: the rule rebases (no merge), scans each resolved file with `post-text.sh scan`, and pushes with `--force-with-lease`. These are sound.

## Findings

1. FIXED in baa0aa4 (re-verified, round 2). `plugins/factory/scripts/merge-train.sh` `show` (cleanup path, `git branch -D` and the rebase/push outputs) — low — git error text carries absolute paths. Probe: `git branch -D` on a checked-out branch prints `Cannot delete branch 'item/<n>' checked out at '<absolute worktree path>'`, and that path sits under the home directory. An integrator or lead that copies this stderr into a result file or a tracker text brings a home path into the permanent `--merge` history. The existing `worktree kept: $w` stdout already has the same exposure, and the lead's scan before posting catches it. Fix: in `show`, rewrite the home prefix before printing (for example `printf '%s\n' "$2" | sed "s|$HOME|~|g"`), or have `agents/integrator.md` say to quote these lines with `~/` paths. Not blocking.
2. OPEN, not taken in this slice (lead: no ticket asks for the rule; accepted, low). `plugins/factory/scripts/ci-steps.sh` / `references/run-roles.md` *Briefs take test commands from the CI steps* — low — the working directory comes from the item branch's own workflow and goes into a brief as it is. An absolute value or one holding `..` sends QA's step outside the worktree. The `run:` commands from the same file are already trusted to the same degree, and QA already judges each step, so this opens no new class of risk. Fix: in run-roles.md (or ci-steps.sh as a marker), state that a printed working directory that is absolute or contains `..` is reported, not used. Not blocking.

Note (informational): the gemba view now holds whole `Bash` inputs. A command that inlines a secret (an `export X=…`, a heredoc) now reaches the lead's view in full, where before only its first 300 characters did. The existing no-copied-values rule and the scan cover this. No change needed.

## Re-verify

Nothing blocks. If findings 1 or 2 are fixed in this item, re-run the `git branch -D` probe through `merge-train.sh`, and the ci-steps probe with a `..` working directory.

## Round 2 re-verify (rework task #338, commit baa0aa4)

Verdict still: pass.

- Low 1 fixed. `show` now replaces every occurrence of `$HOME` with `~`. It skips the rewrite when HOME is empty or `/`. Probed under bash 3.2.57 (the only bash on this machine): the real HOME becomes `~`. A HOME holding glob characters (`/U/a*b`, `/U/[ab]`) is matched literally, because the quoted pattern prevents glob matching. The `~` comes from a variable, so it is not tilde-expanded. The stdout lines `worktree kept: <path>` were there before this slice and are not covered by `show`; the lead's scan before posting still catches them.
- The rebase rework sets the header to the last call (`$rcall` on the 100-step path; `git rebase --skip` set before the call). This changes labels only, with no security effect.
- `ci-steps.sh` rework: the job key column is now read from the file, not assumed at jobind+2. Quoted `working-directory:` values end at the closing quote, and an unquoted value drops a trailing ` #` comment. Probe: `"$(touch …)" # c` and `../../etc` are printed as they are, and no file is created. Nothing is expanded or run.
- Tests: test_merge_train 72 passed, test_bundle_a_ci_steps 23 passed. test_bundle_326 fails only `rel-changelog-*` (docs-writer's changelog entry).
- Changed-paths check: no `off-list:` line. No home path in `work/` or `reviews/` (`git log -S`, `git grep`). Dependency audit unchanged: no manifest changed.
