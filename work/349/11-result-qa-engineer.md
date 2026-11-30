# Result: qa-engineer — 349
Status: done
Abnormality: none
Progress:
  Done: rework brief checked (author WimSuenens, marker qa-engineer 3); checks for examples I to L and T15 to T17 (b5bfd88); reference build and byte figures; full suite; role file lesson (1750026)
  Next: none (the developer builds; QA re-verifies after)
Summary: Finding 1 is fixed. Finding 2 is confirmed: the growth is 498 of the 702-byte margin.
- `bash tests/factory/test_items_349.sh` is now the targeted test with 163 checks. On the current build 24 of them fail, each for the reason the contract names: start order in the minute form (`merge-items 103 101` printed) and mixed forms (`101 103` printed); no `started is not a time` refusal; control characters in a field read or dropped instead of refused; odd estimates print `wait … unreadable`; the T15 to T17 texts not yet changed. The existing seconds-form fixtures are kept.
- New checks: I (minute form with items out of board order; a mixed pair where board order or a text compare would give the wrong answer; a `null` start left out). J (six bad forms; the value never echoed; without `tickets` the field is not read). K (seven checks: unit separator, line break in status, estimate and item, DEL, tab, second ticket named). L (`*.md`, `e?.md`, `e[1].md`, `my e7.md`, with matching files in the current directory). Row order and a plain relative estimate as controls. T15: the start-gate header and its `stay … item merge pending` line. T16: the integrator header names both forms. T17: the run-route.md 4.3 sentence.
- I built a reference from the contract text in the scratchpad (integrator jq, three text lines). On it, test_items_349 passes 163 of 163, and test_slice4_text, slice3_table, run_split, bundle_326, integrator, slice4_run, skill_fences and release_split all pass.
- Bytes, from that reference: the Light walk is 129,382, against a 129,587 limit. The router and run-route.md grow by 64 + 434 = 498 of 702, leaving 205. T17 adds 23 bytes, not 22. run-size-cap is 164,179 of 165,000.
- Full suite on the current build: the only red file is test_items_349, and only for the 24 new checks. The other 80 files show fail=0.
- Note: reviews/qa-349.md still says pass for 8a928ee. It is no longer current. Once the build is green I re-verify and rewrite it.
Artifacts: tests/factory/test_items_349.sh, tests/factory/fixtures/items349/i-min.json, tests/factory/fixtures/items349/i-mixed.json, docs/agents/roles/qa-engineer.md
Decisions:
- the mixed-form fixture lists 101 first, so that board order and a text compare both give the wrong line / rejected the contract's 103-first board, where a board-order fallback would pass / a line
- J also covers an offset and a date alone, and K a DEL, a tab and a second ticket, all named in the contract text / rejected the worked values only / a few lines
- T15 to T17 are checked by their exact contract phrases; the start-gate stay line is checked on the existing merge-pending board / rejected leaving the texts unchecked / a few lines
- no new byte pin; the existing walk and size checks guard the budget, and the figures are in this result / rejected a pin at today's figure / a line
Open questions: none
Missing: none
