# Result: qa-engineer — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 4); targeted test 163 of 163; full suite; the developer's decisions and the no-tickets plan probed; fingerprints recomputed; verdict and proof updated (06e11b0 and the verdict commit after it); path check, scan, merge-gate check
  Next: none
Summary: The verdict is pass on 712d318 (round 2). All 11 criteria pass and none of the findings blocks.
- `bash tests/factory/test_items_349.sh`: 163 of 163 pass. The 24 round-2 checks that were red on the old build are green.
- `bash tests/run.sh`: ALL PASSED, 81 files, 22 skips, all from earlier slices. The fingerprints match the changelog (ed48b175…, 0bdbc2fa…).
- Developer decisions confirmed. With `"tickets":[]` a bad `started` is refused. A snapshot without `tickets` still gives the ab0a955 plan byte for byte (the tests, plus a probe with `"started":"garbage"`).
- F4 (low, docs-writer): the changelog bullet counts `started` as a ticket field. It is an item field, and its refusal names the item. Fix it when the fingerprints line is amended.
- F5 (info): month 13 is refused, but Feb 30 is accepted (jq rolls the date over). The contract asks only for the two forms.
- F1 is fixed (T17). F2 (ledger.sh accepts any `--held` word) stays low and outside this slice's paths.
- Path check: nothing off the list. Scan: clean. merge-gate: reads 11 criteria and 2 proof items. Its remaining reasons are CI not green, no Proof section in the PR body (both the lead's) and the always-human contract.
- CI steps: ran the tool-version step and the suite. Did not run site.yml: npm ci needs the network.
Artifacts: reviews/qa-349.md, reviews/qa-349-scenarios.md
Decisions:
- F4 does not block: it is changelog wording, and that entry is edited again after the verdicts for the fingerprints / rejected a block for one clause / a rework round
Open questions: none
Missing: none
