# QA proof — 347: release mode scenarios

Build verified: commit a8a8ef2 on `item/347` (the developer's build 95d90a4 and earlier, plus QA's narrowed `test_gemba.sh` t12), in a clean detached checkout of that commit. No real release was cut; every release below is on a fixture repository with a bare `origin` and a fake `gh`.

## P1 — run-log: the fixture scenarios (`bash tests/factory/test_release_mode_347.sh`)

Result in the whole-suite run: 207 passed, 3 red (S10 two checks, S11 one check: the docs-writer's files, see the verdict).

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
| S10, S11 protocol and template | 4 of 7 | plugin side green (the *Shell* fence fixture, the *Messages* sentence, the template's `T-link`); the 3 red read this repository's `docs/agents/factory.md` and `docs/agents/issue-tracker.md` |

## P2 — scenario-transcript: the lead follows the run close text

Read as the lead at step 9.3a, from `references/run-close-run.md` line 23 and `references/release.md`, in five situations. Each row is what the text makes the lead do; a reviewer checks it against the text.

1. **Default project, hook declared, three items closed.** 9.3a: the mode is per-run (no line, `factory-config.sh release` prints `per-run`), a hook is declared, items closed: ask `Release what this run merged (#a, #b, #c) as one version: cut, merge and tag it?`; on yes, `worktree.sh add settle <run>`, a role task for the integrator under the run ticket with `Approved:`; the integrator runs `merge-train.sh cut` once and copies its lines; the lead writes the `cut:` and tag lines into the 9.5 report. Consistent with the integrator agent's *The run's release* section and the protocol's *Shell* and *Messages* lines.
2. **per-item project.** 9.3a is skipped with one line: `release: per-item (every merge was released)`.
3. **No release hook.** Skipped: `release: no release hook`.
4. **Person says no.** `release: declined by the person`; nothing cut; the work goes with the next run that closes an item.
5. **Stopped run.** `release.md`, *A stopped run*: on yes at 9.0 the close runs 9.3a and releases what merged (fixture S4); on no the release waits for the close that follows.
6. **Interim release.** Only under per-run, between merges, same steps; one line in the session, one `- interim releases:` entry in the Factory run section; the close's ticket list leaves out the interim tickets (`run-state.sh interim-releases`, fixture S8).

Gap seen (low, non-blocking): when every ticket the run closed was already in an interim release, step 2 of *The run's release* leaves an empty ticket list. `merge-train.sh cut` then refuses (exit 2, `the tickets must be numbers separated by commas`), and *When nothing is cut at the close* has no line for this case. The lead would put the refusal to the person and not say `nothing to release`.
