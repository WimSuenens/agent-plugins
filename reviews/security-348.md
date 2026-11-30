# Security review — #348 (a series spans releases, ADR 0030), PR #375

Verdict: **pass**. Two low findings and three informational ones. None blocks the merge.

## Scope

All 58 changed files against `origin/main` (`git -c core.quotePath=false diff --no-renames`). The executable changes are `plugins/factory/scripts/a3-check.sh`, `tests/factory/baseline_replay.py`, `tests/factory/runs_replay.py` and the shell tests under `tests/factory/`. The rest is reference text, contracts, fixtures, changelog and role files. Probes ran on scratchpad copies with macOS awk 20200816 (gawk and mawk are not installed here).

## OWASP and project checks

| Area | Result |
|---|---|
| A03 injection: `a3-check.sh` | Input goes only into awk string values and regex matches. Nothing is passed to a shell, `system()`, `getline` or a file. Every refusal prints a fixed key and a fixed reason, so no input is echoed (probed with `$(id)`, backticks, `%n` and ESC bytes in the interim entries). The `skipped:` line echoes only the digits of the marker version, as before. `EM` is a literal em dash with no regex metacharacter. |
| A03: replay scripts | `baseline_replay.py` and `runs_replay.py` read JSON and do regex parsing and `int()` on values that are already matched. They have no eval, no subprocess and no shell. `test_series_348.sh` substitutes QA-owned fixture fields through `sed` and `jq --arg`, which is fine for fixture data. |
| A04/A08 integrity, fence F7 | v5 overturned counts in a mixed v5/v6 series become `not captured` (`counted with the v5 meaning`), so they are not dropped. An unreadable interim-releases record gives `not captured (...)` and the line is not left out (contract D16). A plugin-change experiment requires a measure (P3) and a before reading in its grammar (P4). P8 and P9 hold before-items to the A3's series and to releases before the carrying release. Gaps are listed under L1 and L2. |
| A05 configuration | No configuration, permission or hook change. |
| A06 dependencies | No manifest or lockfile changed. Runtime tools are `awk`, `bash`, `python3 -I` and `jq`, as before. |
| Secrets and logs | The secrets grep of the diff found no token, key or private key. |
| `work/` in history | `git log -S"$HOME/" origin/main..HEAD -- work/` prints nothing. Every `work/348/` file in the item's commits is `00-lead-state.md` or `NN-<type>-<role>.md`. No home path appears in this item's `reviews/` or `contracts/` files. |
| Changed paths | `paths.sh check --own-role-files` against `contracts/348-*.md` prints no `off-list:` line (exit 0). |
| Targeted test | `bash tests/factory/test_series_348.sh`: 110 passed, 0 failed. |

## Findings

| # | Location | Severity | Finding | Recommended fix |
|---|---|---|---|---|
| L1 | `plugins/factory/scripts/a3-check.sh` `plugincheck()` (P4 and P6/P7); contract `contracts/348-a3.md` section 4 P4 | low | `a3.md` section 12 says that with no before-item, or with `k = 0`, a run has no plugin-change experiment. The check still accepts both shapes. `before: 1 (0 of 3; items #31, #32, #35; …)` passes with `ok v4`, and so does `5 of 3`. `items counted: before none; …` also passes while `before` claims a reading. As a result a plugin-change A3 can show a `before` value with nothing measured behind it, and the guard does not catch it. The check matches the contract's P4 regex, so this is a gap in the contract, not a defect in the build. The calibration-experiment pattern already on main has the same `[0-9]+ of` shape. | Architect: make P4 require `[1-9][0-9]* of`, with k ≤ n, and add a row that refuses `items counted: before none` (or a before-count different from the before reading's n) when the countermeasure is a plugin change. Developer: one condition each. |
| L2 | `a3-check.sh` `interim()`, `SER` | low | The check `series differs from the series and release line` only runs when the series line starts `<M.N>;`. On a non-plugin v4 A3 the series line has no grammar check of its own (this is older behaviour), so `series and release: foo` with `interim releases: … in series 9.9` passes `ok v4`. The `runs with one` tail is then not tied to any series. | Refuse `interim releases (series differs from the series and release line)` when `SER` is empty and the first form is used. Or, better, give `series and release` a grammar check for v4. |
| I1 | `semcmp()`, `outside()`, `interim()` | info | Numbers are compared as awk doubles. Above 2^53 they compare equal (for example `j`/`r` of `99999999999999999999 of 99999999999999999998` is accepted, and huge semvers merge). These values are absurd and the effect has no security impact. | None needed. If wanted, cap components at 9 digits in `SV` and in the `<j> of <r>` regex. |
| I2 | `interim()` entry pattern | info | The reason part `[^;()|]+` accepts control bytes (ESC). The check never prints the reason, and #347's `run-state.sh interim-releases` is the writer, so the A3 only copies its output. | None. The lead's scan before posting still applies. |
| I3 | `plugincheck()` | info | The item ids in the `before` reading are not compared with the `before` list of `items counted`. The contract calls P5/P8 necessary checks, not proof. | Optional. Name it under the contract's limits. |

## Re-verify

Nothing blocks. If L1 or L2 is taken up, re-run the probes in this review: `0 of 3`, `5 of 3`, `before none`, and a garbage series with an interim line.
