# Security review — item 350 (roles sized per item, a light item runs lean)

Verdict: pass (round 3 re-verify, whole PR #409 at its head: see the last section)
Reviewer: security-reviewer, role tasks #412 and #419
Scope: every path in `git diff --no-renames --name-only origin/main...item/350` (60 paths: 17 plugin files, 4 contracts, ADR 0029, CONTEXT, README, CHANGELOG, four role files, the reference doc, QA's review files, the tests and fixtures, `work/350/`).

No critical or high finding (the gate cases M1 to M8 named below are those of contract 350-merge-gate, not findings). One medium and three low findings, none blocking. All are hardening of the new light-item path. None widens the auto-merge compared with main.

## Focus points of the brief

1. **A file task's brief from a commit.** The trust root is the same as for an issue brief. In both cases the spawn prompt is the lead's own channel: today it names the login, and here it names the sha. A sha fixes the content, so no later commit by any role can change what `git show <sha>:<file>` prints. The subject check does not prove authorship, because every role commits with one git identity, and the contract says so (350-item-band section 7, *Why a commit*). The guard holds. Two narrow gaps remain, see SEC-4.
2. **merge-gate.sh (F1).** The new band step comes after the blocked and always-human outcomes, which stay byte for byte unchanged (M4 and M6 in `test_item_band_350.sh`, and `test_merge_gate.sh` 56/56). Before, auto-merge needed no block and no human area. Now it needs both of those and `item: light`, so the set of auto-merges only shrinks. Every way to fail is a pause: no `--plan`, a missing or unreadable plan, plan-check exiting non-zero, any line that is not `item: light (...)`, and an option-like `--plan -x`. A light item that touches a protected area pauses (M4), and skipping its security review blocks (M5). The fail-open spots are *inside* the light rule, see SEC-1, SEC-2 and SEC-3.
3. **F3.** I ran `skip.sh` (unchanged) against a light plan and an estimate file. It refuses `qa-engineer` and `runtime-proof` every time, and refuses `security-reviewer` when the estimate lists `contracts/a.md`. The gate blocks `--security skipped` on a protected path (M5). The router's auto-merge bullet keeps "QA and the proof are never skipped".
4. **ledger.sh and andon-detect.sh.** `--task` probes: `f03` is written as given, and `f`, `fx`, `f-1`, `F03`, `f0 3` and an Arabic-Indic digit all get a `#` prefix. A pipe or a newline is refused (exit 2). `$(id)` is stored literally and never evaluated. The same `f03` call twice adds one row. `andon-detect.sh working` with `f<NN>` rows gives the contract's `40` and `9`. A times line with `$(id)` and backticks in it is left out with the existing stderr line, which echoes the ledger's own task cell and nothing from the times file. andon-detect's code did not change, only its header.
5. **board.sh Kind.** The `item` option goes only into `field-create` for a board that has no `Kind` field yet. That runs under `apply --yes`, after the person's yes in setup step 7.3. The History filter is used only when a missing view is created. A live board's existing `Kind` field and views are never updated, and setup step 8 asks the person to add `item` by hand.

## Findings

### SEC-1 — The item plan that decides auto-merge has no stated author check — medium

Location: `plugins/factory/references/item-band.md`, *Sizing an item* step 1 ("The newest plan comment on that ticket is the item's plan") and *The merge*. Also `contracts/350-item-band.md` section 2, and `references/run-route.md` line 17 for the same rule on a run plan.

Until this slice, the plan comment only sized the work. It is now a security input: its `band` and `role path` decide whether a merge waits for the person. On a public repository anyone can comment on the item's ticket, and the rule picks the *newest* plan comment with no author filter. A forged `## Plan` comment with `band: Light` on a standard item would make the gate auto-merge it, as long as QA and security pass and no protected path is touched. The text also never says where the `--plan` file comes from. A file in the shared worktree can be edited by any role, and the `ci:` line is read from `origin/main` for the same reason. This is the same gap as the earlier "comments filtered by marker but not by `.user.login`" finding.

Recommended fix (architect for the contract and the reference text, developer for the build): say that the item's plan is the newest plan comment **whose author is the lead's login**. The file passed to `--plan` is saved fresh from that comment just before the gate runs, outside the worktree, for example in a `mktemp` file. Optionally, the gate or the lead also checks that the plan never scales down within the item ("never down within the item" is prose only today).

### SEC-2 — `plan-check.sh item` reads a malformed role path as light — low

Location: `plugins/factory/scripts/plan-check.sh`, the `item` branch (role-name match).

The role check is an exact match on `,`-separated tokens. Each of these role paths prints `item: light (band Light)`, while the full check (`plan-check.sh <plan> --table docs/agents/factory.md`) refuses the same plan with exit 1:
- `developer, Architect`
- `architect (contracts), developer`
- `developer; architect`
- `developer and devops`
- a second `- role path:` line naming `architect`

The gate runs only `item`, so a plan that fails the full check can still auto-merge. In practice the lead runs the full check at step 5, which is why this is low.

Recommended fix (architect, since contract section 3 says `item` "checks nothing else"): fail closed. Either `item` prints `item: standard (the role path is not a list of roles)` when any token is not a known role name, or the gate also runs the full check against `origin/main`'s table and treats any non-zero exit as not light.

### SEC-3 — The gate does not check the plan's band against its points or the PR's paths — low

Location: `plugins/factory/scripts/merge-gate.sh`, the item-band block.

The gate trusts the plan's `band` line. A plan whose `points` put it in a heavier band, or an item whose PR grew past its estimate (paths that are not protected), still reads light. QA's diff check against the estimate catches off-list paths, and the lead's full check at step 5 catches a band that does not match its points, so this is low.

Recommended fix: the same full-check call as SEC-2 closes the points part. Optionally, re-size from `--paths` with `flow-size.sh` and pause when that band is heavier than the plan's.

### SEC-4 — The file-task brief check matches the subject by prefix and does not tie the file to the commit — low

Location: the shared sentence in `plugins/factory/agents/{developer,qa-engineer,security-reviewer,docs-writer}.md`, `references/item-band.md` *File tasks* step 2, and `contracts/350-item-band.md` section 7.

I checked both gaps in a scratch repository:
- **Prefix match on the subject.** "starts with `#<id> lead: brief <role> 1`" also accepts the subject `... brief <role> 12`.
- **File not tied to the commit.** `git show <sha>:<file>` prints the file as it stands in that commit's tree, even when the commit did not change it. A spawn prompt that pairs a lead brief sha with the wrong file name therefore hands the role a file that another role committed earlier, with a valid marker. This happens only when the prompt itself is wrong, since the prompt is the trust root, which is why this is low.

Recommended fix (architect; the sentence is pinned): require the subject to **equal** `#<id> lead: brief <your role> <k>`. Also require that `git show --name-only --format= <sha>` prints exactly the named file, and that the file is named `work/<id>/NN-brief-<your role>.md`.

### Info (not a finding)

`skip.sh` refuses an estimate file whose `Paths:` block has no `shared:` line (exit 2, "path list unreadable"). This fails closed. `item-band.md` could say the estimate file needs the contract's `Paths:` form, including `shared:`, so the lead is not surprised.

## Standard checks

- Secrets: no token, key or private-key pattern in any added line.
- Home paths: nothing found in item 350's commits under `work/` or in the HEAD tree, checked with `git log -S` and `git grep` for the reviewer's home prefix. The only user-like paths in HEAD are the fake scanner fixtures in `tests/factory/test_idea_intake.sh`, which are deliberate test input.
- `work/` file names: every file the item's commits touch is `NN-<type>-<role>.md` or `00-lead-state.md`.
- Changed paths against the item's list: `paths.sh check --own-role-files ...` against `contracts/350-*.md` printed no `off-list:` line (exit 0).
- Dependency audit: no manifest or lock file changed. The slice is bash, jq and markdown, so there is nothing for a package audit to read.
- Suites I ran: `test_item_band_350.sh` 196/196, `test_merge_gate.sh` 56/56, `test_slice5_gate.sh` 70/70, `test_protected_paths.sh` 55/55.
- Logs: the new gate and plan-check lines echo only validated band names (`^[A-Za-z][A-Za-z0-9-]{0,30}$`) and fixed role names.

## Round 3 re-verify (role task #419)

Head reviewed: the branch after the QA round 3 verdict (3561d9e). Every path changed since the first review was read: the two scripts, the four agent sentences, `item-band.md`, `items.md`, the three contracts, ADR 0029, CONTEXT, the reference and changelog lines, the tests and fixtures.

Verdict: pass. No critical, high or medium finding is open. SEC-1 to SEC-4 are resolved; one new low finding (SEC-5) and three info notes.

### Status of the earlier findings

- **SEC-1 (medium): resolved.** `item-band.md` *Sizing an item* step 2 now reads only the newest `## Plan` comment whose author is the lead's own login (`gh api user`), saves it to a `mktemp` file in the same Bash call as its reader, and forbids a worktree or earlier file. I replayed the command's jq filter on a forged list: a light plan by another account, a plan by a login differing only in case, a comment with `## Plan` mid-body and one with a leading space are all ignored, and the lead's own newest plan is picked. No match, or a failed `gh api user`, leaves the file empty, which pauses (M12). The merge-gate header and *The merge* say the same. Residual: the run's plan and the record's plan (`run-route.md`, `hansei.md`) keep the old wording; they do not feed the gate, and contract section 11 defers them with a trigger.
- **SEC-2 (low): resolved.** `plan-check.sh item` is one awk pass that fails closed. My probes read standard: a repeated band, bands or role path line (also without a final newline), a missing role path, a trailing comma, a non-breaking space before `architect`, a carriage return inside the list. The five role paths of the first review read standard in QA's suite (318/318).
- **SEC-3 (low): resolved for points.** For a plan read light, the gate runs the full plan check against `origin/main`'s table, without `--release`, and echoes none of its output (M9 to M14). A plan with `points: 9` and `band: Light` now pauses (full check exit 1). Re-sizing from the PR's paths stays deferred (contract section 11), as recommended optionally.
- **SEC-4 (low): resolved.** The sentence in all four agent files and in *File tasks* step 2 requires the exact subject, a commit whose `git show --name-only --format=` lists only that file, and the `work/<id>/NN-brief-<role>.md` name. A merge commit lists no file, so it fails closed.

### New finding

#### SEC-5 — A light item's path list is read from the brief file in the worktree — low

Location: `plugins/factory/references/item-band.md`, *A light item* (`skip.sh check ... --plan "$p" <brief file>`; "A QA or security brief's diff check names its own brief file").

The brief file's `## Paths` section now stands in for contracts at three places: `skip.sh`, the start gate and QA's diff check. The role verifies its brief at the brief commit (`git show <sha>:<file>`), but `skip.sh` and `paths.sh check` are given the file path, so they read the worktree copy, which any role can edit. This is the reason SEC-1's fix gives for not reading a plan from the worktree. A developer commit that drops a path from the list would hide it from QA's off-list check. Dropping a protected path would also let `skip.sh` allow a security skip. The merge gate still blocks a skipped security review for a protected path it sees in `--paths` (line 121), and such an edit would show as a kind-3 commit. Contracts have the same exposure today, which is why this is rated low.

Recommended fix (architect for the text): pass the brief file to `skip.sh` and `paths.sh check` as of its brief commit, saved first with `git show <sha>:<file>` to a `mktemp` file in the same call. The QA and security diff check then names that file too.

### New surface reviewed, no finding

- `merge-gate.sh` full check: `mktemp` with an EXIT trap (the script has no other trap); the table comes from `git show origin/main:` with the branch's copy used only when no `origin/main` exists; the check's stdout and stderr go to `/dev/null`, and the pause reason carries only the exit code. An unreadable or missing table gives an empty file, and the check fails, so the gate pauses.
- `plan-check.sh item` output: only a band that matched the name pattern and fixed role names are printed.
- `test_round2_64.sh` pin row 27: `sed` cuts only the exact `git show --name-only --format= <` occurrence, so any other `--name-only` on the same line still counts. A quoted non-ASCII name in that form fails the brief check closed. I see no widening beyond the intended five lines.
- `items.md`: estimates are now read by the lead's own login, and `join` and `merge-items` re-size before the next role. This only moves items towards standard.

### Info (not findings)

- QA's F3 (a carriage return or tab in a plan still reads light): agreed, info. The names are the same, and the full check still runs.
- The plan's own `bands` line defines Light: `bands: Light 0 to 99` passes both checks. Since SEC-1 the plan is the lead's own comment, so this is the lead's decision, not an attacker's.
- An indented `  - role path: architect` or a NUL byte in the role path are read past by both checks alike. Neither reaches the gate from a tracker comment written by another account.
- All roles share one `gh` identity, so the login filter separates the lead from other GitHub accounts, not from role agents. It is the same trust root as the issue-brief author check (protocol *Shell*).

### Standard checks, round 3

- Secrets: no token, key or private-key pattern in any added line of the PR.
- Home paths: none in the item's commits under `work/`, and none in the HEAD tree (`git log -S`, `git grep`).
- `work/` file names: every file is `00-lead-state.md` or `NN-<type>-<role>.md`.
- Changed paths against the item's list: `paths.sh check --own-role-files ...` against `contracts/350-*.md`, exit 0, no `off-list:` line.
- Dependency audit: no manifest or lock file changed. The slice is bash, jq and markdown.
- Suites I ran: `test_item_band_350.sh` 318/318, `test_merge_gate.sh` 56/56, `test_slice5_gate.sh` 70/70, `test_protected_paths.sh` 55/55, `test_round2_64.sh` 160/160.
