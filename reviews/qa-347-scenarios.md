# QA proof — 347: release mode scenarios

Build verified: commit 0b6f05b on `item/347` (the developer's rework 8da2868, the docs-writer's 30ef93c and 58d5e7c, QA's tests 257d0fb), in a clean detached checkout of that commit. First round: a8a8ef2. No real release was cut; every release below is on a fixture repository with a bare `origin` and a fake `gh`.

## P1 — run-log: the fixture scenarios (`bash tests/factory/test_release_mode_347.sh`)

Result in the whole-suite run: 248 passed, 0 red (`bash tests/run.sh` prints ALL PASSED).

| Scenario | Checks green | What the run showed |
|---|---|---|
| S1 no `release:` line, `merge-train.sh run` | 11 of 11 | item merged, `release: per-run (the release is cut at the run close)` printed, no `bump:` line, main's version unchanged, no new tag, `## factory unreleased (#<n>)` entry on main; the second and third items' changelog clash resolved by the hook |
| S2 `release: per-item` | 26 of 26 | today's lines and effects: `bump: …`, the entry moved, `tag …` |
| S3 three items, `merge-train.sh cut <wt> 9 2,3,4` | 54 of 54 | exit 0; version raised once; one `## factory <v> (#2, #3, #4)` entry and no `unreleased` heading; one new tag on main; one release commit with only the manifest and the changelog; one PR, merged; worktree and branch removed; hook gate by mode (per-run: check and prepare run no hook; per-item: they do; a bad mode exits 2 and runs nothing; the base's mode wins) |
| S4 stopped run, `cut … 2,3` | 10 of 10 | one release naming #2 and #3; the third item, still in flight, untouched; key phrases present in `release.md` and `run-close-run.md` |
| S5 nothing to release | 8 of 8 | the contract's lines, exit 0, no PR, no tag, nothing pushed, worktree gone |
| S6 `cut` under per-item | 24 of 24 | `release: per-item (every merge was released; nothing to cut)`, exit 0 |
| S7 refusals | 34 of 34 | exit 5 (setting), exit 2 (cut arguments), exit 4 (no tag, no unreleased entry), nothing pushed |
| S8 interim seam | 19 of 19 | §7's example read back by `run-state.sh interim-releases`; a bad entry exits 2, names the entry, echoes nothing |
| S9 setup | 16 of 16 | the template's `release: per-run` read by `factory-config.sh release`; `board.sh finish` adds `## Release mode` once, before `## Tracker` and after `## Run budget`, keeps `release: per-item` |
| S10 protocol, template and this repository | all green | the *Shell* fence fixture, the *Messages* sentence, the template's `T-link`; this repository's `release: per-run` section and unreleased-entry form, the tracker doc's `T-link` sentence |
| S11 held commit (security M1), per-run and per-item | 12 of 12 | exit 4 with `release refused: settle/9 holds 1 commits beyond origin/main; …`; hook not run; no `gh pr` call; nothing pushed; worktree and branch kept |
| S12 a hook that makes two commits | 5 of 5, control 3 of 3 | exit 4 with `release refused: the release hook made 2 commits; …`, nothing pushed; the control releases the hook's single commit |
| S13 nothing to release, foreign remote `settle/9` (security M2) | 6 of 6 | exit 0, worktree and local branch gone, remote `settle/9` keeps its commit |
| S14 recovery after a failed `gh pr merge` | 7 of 7 | exit 5, worktree kept; the re-run is refused by step 2 (exit 4), hook run once, one merge call; `release.md` says `fresh settle worktree` |
| S15 empty ticket list | 5 of 5 | §4's exact four lines, exit 0, hook not run, worktree and local branch gone; `release.md` says `every ticket went out in an interim release` |

## P2 — scenario-transcript: the lead follows the run close text

Read as the lead at step 9.3a, from `references/run-close-run.md` line 23 and `references/release.md`, in five situations. Each row is what the text makes the lead do; a reviewer checks it against the text.

1. **Default project, hook declared, three items closed.** 9.3a: the mode is per-run (no line, `factory-config.sh release` prints `per-run`), a hook is declared, items closed: ask `Release what this run merged (#a, #b, #c) as one version: cut, merge and tag it?`; on yes, `worktree.sh add settle <run>`, a role task for the integrator under the run ticket with `Approved:`; the integrator runs `merge-train.sh cut` once and copies its lines; the lead writes the `cut:` and tag lines into the 9.5 report. Consistent with the integrator agent's *The run's release* section and the protocol's *Shell* and *Messages* lines.
2. **per-item project.** 9.3a is skipped with one line: `release: per-item (every merge was released)`.
3. **No release hook.** Skipped: `release: no release hook`.
4. **Person says no.** `release: declined by the person`; nothing cut; the work goes with the next run that closes an item.
5. **Stopped run.** `release.md`, *A stopped run*: on yes at 9.0 the close runs 9.3a and releases what merged (fixture S4); on no the release waits for the close that follows.
6. **Interim release.** Only under per-run, between merges, same steps; one line in the session, one `- interim releases:` entry in the Factory run section; the close's ticket list leaves out the interim tickets (`run-state.sh interim-releases`, fixture S8).

7. **Every ticket went out in interim releases.** *When nothing is cut at the close*: no question, no worktree, the report says `release: every ticket went out in an interim release`; an empty list still given to the cut exits 0 with its line (fixture S15). First-round finding F1 is closed.
8. **A failed release.** Step 7 of *The run's release*: the same worktree is never cut again; remove worktree and local branch, the remote branch only when the cut itself pushed it (a failed `gh pr create` or `gh pr merge`), ask again, start over from a fresh settle worktree (fixture S14).
