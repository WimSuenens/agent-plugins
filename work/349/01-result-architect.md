# Result: architect — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author, marker); 349-bundling (c5d946c); 349-direct-route (b3c2961); ADR 0028 accepted, glossary (b92fd79); 349-release (880fafa); role file and this result (last commit)
  Next: none
Summary: Three contracts for #349; release 3.16.0, one per item (class line quoted, run frozen on 3.13.0).
- 349-bundling: bundling is inside `integrator.sh plan` (no new command, F6 untouched); a snapshot without `tickets` gives today's plan byte for byte. Bundle lines `merge-items`, `wait`, `join`, `item`; eight worked examples cover Under test 1 and 2.
- 349-direct-route: router steps 2 and 4 (one fixture line), run-route *The direct route*, a new `references/items.md`, plan fields `expected items` / `first item leaves out`, the wish-against-a-rule sentence.
- Under test 3 is scoped to the texts read only in a direct run (section 2). Shared router text and machine names keep "slice" (deferrals D1 to D3, with triggers). Lead: please record D1's trigger on #350.
- A shared entry alone does not bundle two tickets (it still serialises them, as 0016 does). This refines "overlap" for bundling; the lead may overturn it.
- Pins that move: 3 (test_slice4_text:64, slice4-added.txt:8, test_slice4_size:114-117). Light walk margin is 703 bytes at HEAD (git object sizes), so router + run-route.md growth must stay at or under 650. Not measured by a run: QA confirms.
- Unverified: a merged item's copied ledger rows in run-timing.sh.
Artifacts: contracts/349-bundling.md, contracts/349-direct-route.md, contracts/349-release.md, docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md, CONTEXT.md, docs/agents/roles/architect.md
Decisions:
- bundling inside `integrator.sh plan` / rejected a new bundle command (F6 shell line) / an hour
- a shared entry alone does not bundle / rejected bundling on it (one item per changelog) / one script rule
- item number = its first ticket in board order; earlier-started item survives a merge / rejected lowest number / next call
- estimate = ticket comment with a Paths block (`<!-- factory:paths v1 -->`) / rejected inline JSON lists / a day
- "later" item = later `started` / rejected board order / next call
- ticket overlapping a built item waits without an item / rejected create-and-pause / next call
- map route unchanged (no tickets, no slice merge) / rejected merging slices / n/a
- scope of "a direct run's texts" = read only in a direct run / rejected the whole router now (left to #350) / next slice
- procedure in new references/items.md / rejected run-route.md or run-parallel.md (byte and proof-A caps) / an hour
- plan item field names accepted in either route / rejected required by route / an hour
- wish-against-rule rule in run-route *Who is asked* / rejected a router line / an hour
Open questions: none
