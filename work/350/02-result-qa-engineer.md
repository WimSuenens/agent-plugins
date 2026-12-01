# Result: qa-engineer — 350
Status: needs-decision
Abnormality: 1 blocked-input — architect's contract 350-router-items section 5 counts the router growth at about +125 bytes; the contract text built exactly grows it by 213, over the 180-byte ceiling and the 205 bytes the Light walk has left — work/350/03-question-qa-engineer.md
Progress:
  Done: brief checked (author, marker); question 03 on the byte budget (0700e56); targeted test and fixtures (966993a, 6ba31ba); the 21 pin rows of 350-release section 4 and proof A (5ac48c9); four pins the table missed (c98b339); role file notes (fdeaed7, 56fafd9)
  Next: the lead's answer to question 03; then move slice350-added.txt and slice350-replaced.txt to the reworded router text
Summary:
- Targeted test: `bash tests/factory/test_item_band_350.sh`. Before the build it gives 117 FAIL, for example `s1-light-line` (want `item: light (band Light)`, got nothing: `plan-check.sh item` exits 2 with usage), M2 and M3 (the gate prints `auto-merge`, not `pause`) and the `r1-*` router lines. It covers S1 to S8, M1 to M8, R1 and R2, and the 180-byte router ceiling.
- Moved pins (red until built): test_run_split, test_board_script, test_board_status, test_bundle_326, test_idea_intake, test_role_tasks, test_ownership_tdd. The gate pins already pass with `--plan`.
- Reference build (scratch, from the contracts): the whole suite passes except the budget pair (question 03), `ac19-*` fingerprints and `version-is-the-newest-release` (the docs-writer's changelog). Kill-tested with 9 mutants, all killed.
- Light walk: router 67,842 to 68,055 (+213). The walk is 129,595 against the bound of 129,587, so `walk-light-item-reads-fewer-bytes-than-today` goes red.
- The contract's pin table missed four pins, now moved: `ac2-run-board-table-kind`, `ac2-template-kind-rows`, `ac4-ready-waits-on-overlap` and `ac17-*`. The last one is the "no brief file" rule, which ADR 0029 changes for a light item.
- Proof A: caps raised as the lead decided (a0 56 to 78, a3 18 to 43). The fenced 8.1 stays pinned word for word through `undo350`.
- Changed-paths check clean. CI steps: `bash tests/run.sh` was run, with the results above. The version-print step needs nothing.
Artifacts: tests/factory/test_item_band_350.sh, tests/factory/fixtures/items350/light.md, tests/factory/fixtures/items350/plan-light.md, tests/factory/fixtures/items350/qa-cli.md, tests/factory/fixtures/items350/ledger-light.md, tests/factory/fixtures/items350/times-light.tsv, tests/factory/fixtures/items350/factory-protected2.md, tests/factory/fixtures/split/slice350-added.txt, tests/factory/fixtures/split/slice350-replaced.txt, work/350/03-question-qa-engineer.md
Decisions:
- Proof A (pin row 4): kept and recorded the 25 reworded lines in a slice350-added/replaced pair with an `undo350` map, then raised the caps / rejected retiring proof A (the lead's choice; #370 owns retiring it) / an hour
- Fence F1 pin (row 3): kept `f1-step-8-1-unchanged-in-router` with `undo350` and added a check that exactly the two bullets changed / rejected a separate fixture of the new 8.1, which would duplicate slice350-added.txt / an hour
- item-band.md negative checks: `slice` allowed only in `*Parallel slices*`, and `references/run-` only for `run-publish.md`, because the contract's own parts name both / rejected a bare "no slice, no references/run-" check, which contradicts parts *A light item* and *File tasks* / an hour
- item-band.md headings: checked the title line and five `## ` headings in order, where section 5 says "six `## ` headings" but lists a `# ` title and five sections / an hour
- The `ac17` pins: a brief file is named only in sentences about a light item, and a feedback file never / rejected keeping the old pin, which contradicts ADR 0029 / an hour
- The gate's old callers get a light plan with no `artefact:` line (`fixtures/items350/plan-light.md`), so the kind still comes from `--kind` or the table as before / an hour
Open questions:
- Question 03: shorten the router text (A) or raise the Light walk bound (B). The slice350 allow files then follow the final text.
- For the architect to confirm: the three readings of item-band.md and `ac17` above.
