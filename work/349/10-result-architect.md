# Result: architect — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker architect 3); findings 1 to 4 (fdd9bcb); finding 5, role file and this result (last commit)
  Next: none
Summary: All five findings are stated as testable behaviour, listed stale texts or ADR text.
- 349-bundling section 2: `started` is read in the minute form `YYYY-MM-DDTHH:MMZ` (the ledger's) and the seconds form, which compare with each other. With `tickets` present, any other value is refused: `integrator: <file>: item <k> of <n>: started is not a time`. Example I is minute form with the board out of order; the expected line is `merge-items 101 103 …`, the defect prints `103 101`. Example J is the refusal.
- Section 5 now has an ordered reason table. New `a field holds a line break or a control character` (status, estimate, item; example K) and `malformed estimate` (a space or `*?[`; example L).
- Section 6: the integrator.sh header names both `started` forms, and the `start-gate.sh` header line 10 names the bundle lines (no code change).
- 349-release: start-gate.sh is in Paths. New stale-text rows: T15 start-gate header, T16 integrator header, T17 run-route 4.3, and T18 the lost "and" on reference.md line 9 (docs-writer). 4.3 now reads "the two fields just above `artefact` are named …", still without `slice`, +22 bytes.
- ADR 0028 Consequences: started forms and refusals, plan field names, items.md, the merged-ledger copy, and the deferrals D1 to D3 with their triggers (D2 "or #350, whichever comes first").
- Unverified, by hand only: the byte growth (about 497 of 702) and examples I to L. QA runs them.
Artifacts: contracts/349-bundling.md, contracts/349-release.md, contracts/349-direct-route.md, docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md, docs/agents/roles/architect.md
Decisions:
- `started` in the minute and seconds forms, anything else refused while tickets are present / rejected any ISO form, and rejected reading a bad value as no time / an hour
- control characters and odd estimates refused by place / rejected set -f and quoting (space-joined file lists still split) / an hour
- the same gaps in slices fields and contract paths deferred, trigger the next change to how integrator.sh reads them or a maintenance ticket from security L1 and L2 / rejected fixing them here / n/a
- start-gate.sh: header text only, plan passed through unchanged / rejected filtering the bundle lines / an hour
Open questions: none. Search terms: `UTC ISO`, `ledger's started`, `"started"`, `merge, order, advise`, `last two fields`, `two fields`, `from 3.15.0`, `0028` over the repo and tests, leaving out work and the roles and skills folders. No test pins any changed sentence. QA's fixtures use the seconds form, which stays valid.
