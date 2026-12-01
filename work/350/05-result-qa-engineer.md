# Result: qa-engineer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 2); step 8.1 pins moved, slice350-added.txt regenerated, ceiling 150 (67752dd); role file note (14fc3f0); whole suite on the round-2 reference (this commit)
  Next: none
Summary:
- Targeted test unchanged in name: `bash tests/factory/test_item_band_350.sh`; on the round-2 reference it passes 196 of 196, test_run_split.sh 111 of 111.
- Step 8.1 (contract 350-merge-gate 3.1 to 3.3): the three lines are now pinned whole (`grep -cxF`), and two checks say round 1's words are gone (`and the person approves each merge of a standard item`, `(without it the gate pauses)`).
- Split pair regenerated from a line diff of the base router (c40138a) and the reference router: slice350-replaced.txt is unchanged, slice350-added.txt changes only line 10 (the `pause` bullet). The `undo350` map reads these files, so F1's `f1-step-8-1-unchanged-in-router` and the two-bullet check still pin step 8.1.
- Byte budget, measured with `wc -c`: router 67,842 to 67,971 = +129, as the architect counted (323 +3, 326 +23, 328 +26, the router-items lines +77). `budget-router-growth-at-most-150` passes, and so do `walk-light-item-reads-fewer-bytes-than-today` and `run-size-cap`.
- Kill test: round 1's `pause` text fails g2 and the 150 budget in the targeted test, and f1/a2/a2b in test_run_split. Round 1's line 323 (+158) fails g2 and the 150 budget.
- Whole suite (`bash tests/run.sh`, the CI step) on the reference: everything passes except the changelog checks `ac19-*` (two fingerprints) and `version-is-the-newest-release`, which belong to the docs-writer's changelog.
- item-band.md checks are kept as written (finding 3). Changed-paths check is clean (rc 0, no `off-list:`).
Artifacts: tests/factory/test_item_band_350.sh, tests/factory/fixtures/split/slice350-added.txt, docs/agents/roles/qa-engineer.md
Decisions:
- Pin the three step 8.1 lines whole rather than by prefix, because the contract now gives each line whole / rejected keeping prefix pins / minutes
- Regenerate the split pair only from changed router lines whose old text is in round 1's replaced list (25 lines; lines 190, 194, 198, 323 and 460 stay outside proof A, as in round 1) / rejected adding all 30 changed lines, which would raise the a0 and a3 caps again / an hour
Open questions: none
