# Result: qa-engineer — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 1); test_items_349.sh, fixtures/items349/ and the three pin rows (39382a9); byte margin and ledger replay measured; full suite on the current build and on a scratch reference build; role file (last commits)
  Next: none (verification follows the build)
Summary: Targeted tests for #349 written before the build; they fail on the current build only for the missing build.
- Targeted test: `bash tests/factory/test_items_349.sh` (117 checks). On the current build it fails for the expected reasons: no bundle lines, no refusals, no item field names, no items.md, old router and run-route text. Three moved pins also fail until the build: test_slice4_text `router-step4-direct-no-beachhead`, test_slice4_size `plan-missing-expected slices-refused` and `plan-missing-first slice leaves out-refused`, test_run_split `a2` and `a2b`. Every other test is green.
- The test covers the eight worked examples A to H, the 4.3 merge-pending pause, the 4.2 dependency mapping, the 3.1 and 3.2 wait reasons, survivor union, start order, bundling before shared, every refusal, and plan-check's section 6. It also checks that a snapshot without `tickets` gives the same output byte for byte as the ab0a955 integrator. Text is checked by headings and key phrases only.
- Checked against a scratch reference build that follows the contract text exactly: test_items_349 passed 117 of 117, and 6 of 6 one-line mutants were caught. In the full suite the only reds were the reference's replaced script header (test_bundle_326 a320) and the changelog fingerprints (ac19, recomputed at release).
- Byte margin: Light walk 128,884 against 129,587 at HEAD, so growth can be at most 702. With the contract's exact text the router grows by 64 bytes and run-route.md by 411, total 475, leaving 227. run-size-cap is 163,693 of 165,000. The reference build passes both.
- Ledger replay: copied rows (ledger.sh add-task and add-wait) are read by run-timing.sh (exit 0). If `Held item` holds an item number instead of yes or no, the copied waits are silently dropped. See the open questions.
- Changed paths check: no off-list path. CI steps: none were named in the brief.
Artifacts: tests/factory/test_items_349.sh, tests/factory/fixtures/items349/, tests/factory/test_slice4_text.sh, tests/factory/test_slice4_size.sh, tests/factory/fixtures/split/slice4-added.txt, docs/agents/roles/qa-engineer.md
Decisions:
- the snapshots are committed with an `@D@` placeholder that is replaced by an absolute folder at run time / rejected relative estimate paths (the "from another directory" run would read nothing) / an hour
- today's plan is compared with the integrator of the fixed commit ab0a955, extracted with git archive / rejected origin/main (after the merge it compares the script with itself) / an hour
- the refusal for `tickets` that is not an array is checked for exit 2, empty stdout and one stderr line naming the file, not for the reason text / rejected pinning a reason the contract does not name / a line
- router step 2 and step 4, run-route.md and the agent text are checked by key phrases; only the map-route step-4 line is exact (the allow-file needs it), as are items.md's title, headings and key phrases (the contract fixes them) / rejected whole-sentence pins (research #343) / an hour
Open questions:
- 349-bundling section 5 gives no reason text for `tickets` that is not an array. Which `<reason>` should it print? I lean toward any one line `integrator: <file>: …`; the test accepts any.
- 349-direct-route section 5 (*The bundle lines*, merge-items) says the Waits rows are copied with `Notes` `from item #<y>`. The Waits table has no Notes column, and the Unverified note says the copied rows carry a `Held item` that names `<y>`. The replay shows run-timing.sh counts a wait only when `Held item` is `yes`, so a copied wait whose `Held item` names the item is silently dropped (adjusted time 3h10m instead of 3h00m in the replay). Severity medium for the architect: copied Waits rows keep `Held item` yes or no and put the origin in `What`, and a copied task's `Waits` cell names the new W ids that ledger.sh gives. The tests do not pin this.
