# Result: qa-engineer — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 2); 5.1 scenario test (8a928ee); verdict and proof (3bd9fb2 and the verdict commit after it); role file lesson (7969f44); full suite, path check, scan, merge-gate check
  Next: none
Summary: The verdict is pass on 8a928ee. All 11 criteria pass and none of the findings blocks.
- New test for 349-direct-route 5.1: the copy rule runs through the real ledger.sh calls, then run-timing.sh. The run prints the contract's line (adjusted 2h50m, limits 10m) and the three wrong forms (3h00m, 2h40m, 2h40m). The architect's hand computation holds. test_items_349 has 133 checks.
- `bash tests/run.sh`: ALL PASSED, 81 files, 22 skips, all from earlier slices. The changelog fingerprints match a recomputation.
- Path check: nothing off the list. Scan: clean on both review files. merge-gate reads 11 criteria and 2 proof items. Its remaining reasons are not about the verdict: CI not green, no Proof section in the PR body (both are the lead's), and the always-human contract reason.
- CI steps: ran the tool-version step and the suite. Did not run site.yml: npm ci needs the network.
- F1 (low, architect): in run-route.md 4.3, "the last two fields" is ambiguous because the template ends with the optional artefact line.
- F2 (low, outside the Paths): ledger.sh accepts any `--held` word, and run-timing.sh then drops the wait silently. A follow-up should make ledger.sh refuse it.
- Human-only: C1 to C4 in a live direct run (see the verdict).
Artifacts: reviews/qa-349.md, reviews/qa-349-scenarios.md, tests/factory/test_items_349.sh, tests/factory/fixtures/items349/ledger-run.md, tests/factory/fixtures/items349/ledger-101.md, tests/factory/fixtures/items349/ledger-103.md, docs/agents/roles/qa-engineer.md
Decisions:
- the 5.1 replay uses the real ledger.sh calls on a copy under $T and compares with the contract's table and lines, not a recomputation / rejected a hand-written final ledger (it would not test the commands items.md names) / an hour
- the wrong forms are produced by sed edits of the replayed ledger / rejected separate fixture files / a few lines
- F1 and F2 are low and do not block: plan-check reads the right fields whatever the Lead reads, and ledger.sh is outside this slice's Paths / rejected a block / a rework round
Open questions:
- F2: should a follow-up ticket make ledger.sh refuse a `Held item` other than yes or no (exit 2)?
Missing: none
