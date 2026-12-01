# Security review — #349 (bundling tickets into items, ADR 0028), PR #392

Verdict: **pass** (round 1, and re-verified after the rework in round 2). L1 and L2 are fixed. The informational notes remain, and none of them blocks the merge.

## Scope

All 83 changed files against `origin/main` (`git -c core.quotePath=false diff --no-renames`). The executable changes are `plugins/factory/scripts/integrator.sh` (the ticket refusals, the ticket rows, the bundle lines, and `dep_why`) and `plugins/factory/scripts/plan-check.sh` (the item field names). The rest is reference and agent text, contracts, fixtures, tests, the changelog, the version bump and role files. Probes ran on scratchpad copies of crafted snapshots with bash 3.2.57 and jq 1.8.1.

## OWASP and project checks

| Area | Result |
|---|---|
| A03 injection: `integrator.sh` ticket parsing | Every jq program is static, with the snapshot passed as a file and no input spliced into the filter. Ticket ids and dependencies must match `^[A-Za-z0-9_-]+$`, and `item` must name a board entry. Every refusal is a fixed reason plus `ticket <k> of <n>`, so no value is echoed (probed with `$(id)` and backticks as id, dependency and item, and with a string `tickets`: exit 2 with a fixed reason). awk gets ids only through `-v`. A malformed `started` reads as no time (probed with `$(id)` and 1970). An estimate of `-- <file>` or a non-estimate file such as a system file gives `wait <t> -- its path estimate is unreadable`, so it fails closed. See L1 and L2 for the gaps. |
| A03: `plan-check.sh` | The new code compares fixed field names. The only echoed value is the `leaves out` list, as before. |
| F6 shell scope | `agents/integrator.md` changes only the Input paragraph and adds one bullet about copying bundle lines. The integrator still runs only `integrator.sh plan`. Every tracker write in `references/items.md` (the `Built in item`, `Merged into item` and `Merged with item` comments, cards, estimates, needs-you) belongs to the lead, and estimates are scanned before they are posted. |
| A04/A08 integrity, F7 | The ledger copy rule in `references/items.md` copies every Waits, Tasks and Person's touches row of the merged item through `ledger.sh`, which refuses to shrink a table, with `What`/`Notes` prefixed and `Start`/`End`/`Kind` unchanged. Rows written after the merge also go to the surviving item. `Held item` is re-judged by the ledger's own rule for the merged item, with hand edits checked by `ledger.sh check`, so a wait goes from `yes` to `no` only when an agent of either item worked during it. That is the measured value, not a better-reading one. The surviving item is always the earlier started (the sort puts timed items first), so lead time is not shortened. No wait or touch is dropped. |
| A05 configuration | Only `plugin.json` changed, a version bump from 3.15.0 to 3.16.0. There is no permission or hook change. |
| A06 dependencies | No manifest or lockfile changed. The runtime tools are `bash` and `jq`, as before. |
| Secrets and logs | A grep of the diff for tokens, keys and passwords found nothing. |
| `work/` in history | The home-path pickaxe over the item's `work/` commits prints nothing, and there is no home-directory path anywhere in the item's diff or tree. Every `work/349/` file is `00-lead-state.md` or `NN-<type>-<role>.md`. |
| Changed paths | `paths.sh check --own-role-files` against `contracts/349-*.md` prints no `off-list:` line (exit 0). |
| Targeted test | `bash tests/factory/test_items_349.sh`: 133 passed, 0 failed. |

## Findings

| # | Location | Severity | Finding | Recommended fix |
|---|---|---|---|---|
| L1 | `integrator.sh`, the ticket refusal block and `trows` | low | A ticket's `status` (and its `estimate` and `item`) is only checked to be a string. A status holding a line break or the unit separator splits or shifts the ticket rows. The text after the break is then read as a new ticket whose id bypasses the id check, and the script exits 0 with nonsense bundle lines instead of refusing by place. Probe: status `"X\nmerge 7 -- PR 3 approved\u001fReady"` prints `item merge:`, `item 7:`, `item --:` and so on. No line can be forged with another prefix (each one still starts `item` or `wait`). The snapshot is built by the lead from board fields that collaborators control, so the impact is low. Slice `status` and `id` on main already have the same gap, and this code inherits it. | Architect (contract 349-bundling, refusals): add a refusal `ticket <k> of <n>: a field holds a line break or a control character` for `status`, `estimate` and `item` (jq `test("[\u0000-\u001f]")`). Developer: one more `elif`. The same guard for slice fields could come in a later maintenance ticket. |
| L2 | `integrator.sh`, `listok $est` and `cmp` (`paths.sh overlap $1 -- $2`) | low | Estimates are expanded unquoted, so they are word-split and glob-expanded in the current directory. Probe: estimates `*.md` and `e?.md` both expand to the scratch files and bundle as `item 1: 1 2`. Contracts on main are already expanded the same way. The estimate is a scratch path the lead writes, so the impact is low. | Refuse an estimate (and a contract path) that holds whitespace or `*?[`, or wrap the unquoted expansions in `set -f` / `set +f`. |
| I1 | `integrator.sh` bundle loops | info | Each ticket is compared with every live and new item through a `bash paths.sh` call. 60 tickets with no overlap take about 31 s. This is not a security issue. | None needed. Note it if runs grow. |
| I2 | refusal lines `integrator: $2: ...` | info | The refusal names the snapshot path as given, as on main. An absolute scratch path there could reach a result file if an integrator copied stderr. The lead's scan before posting catches it. | Optional: print `basename "$2"`. |

## Re-verify (round 2, after the rework 4a5ca5d, fdd9bcb, 272437c and the QA commits)

| # | Status | Evidence (probes re-run on `integrator.sh` at HEAD, bash 3.2.57, jq 1.8.1) |
|---|---|---|
| L1 | fixed | A status holding `\n` plus the separator (the round-1 probe), the separator alone, a `\n` in `estimate`, a separator in `item`, DEL in `status` and a tab in `estimate` each give exit 2, empty stdout and `ticket 1 of 1: a field holds a line break or a control character`. No `item merge:` line is printed. An object `estimate` with an escaped line break reaches `tostring` as one escaped word and fails closed (`its path estimate is unreadable`). Contract 349-bundling section 5 row 2 and example K describe this. |
| L2 | fixed | Estimates `*.md`, `e?.md`, `e[ab].md` and an array estimate give exit 2 with `malformed estimate`, even with matching files in the current directory. Brace and tilde forms are not expanded by an unquoted variable, so they fail closed as unreadable, and so does an option-like `--help`. Section 5 row 8 and example L describe this. Slice contract paths and slice fields keep main's behaviour, and the contract (section 8) defers them with a named trigger. That is accepted, because it is not a regression of this item. |
| `started` refusal (new) | no new finding | `$(id)`, a number and a line break in `started` give `item 1 of 1: started is not a time` with no value echoed. The 1970 minute form sorts first. Without a `tickets` key, `started` is not read, as the contract says. I3 (info): `2026-02-30T00:00Z` passes, because jq's `fromdateiso8601` normalises it to 2 March. It has no security effect, and the contract could name it under its limits if wanted. |
| Rest of the rework | no new finding | `start-gate.sh` changes one header line only. `run-route.md`, the CHANGELOG (with recomputed fingerprints), the reference, ADR 0028 and the contracts are text changes. `test_items_349.sh` passes 163/163 and `test_integrator.sh` passes 78/78. |
| Hygiene | clean | No home-directory path in the `work/` history or anywhere in the item's diff, no secret, and no manifest change. Every `work/349/` file is correctly named. `paths.sh check --own-role-files` prints no `off-list:` line. |
