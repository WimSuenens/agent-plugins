# Result: architect — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker architect 2); finding 1 and 2 with the release note (54a2048); role file and this result (last commit)
  Next: none
Summary: Both findings fixed; one point goes further than the finding asked.
- 349-direct-route 5.1 (new, inside items.md's `## The bundle lines`, no new heading): copied Waits rows keep `Held item` as `yes` or `no` and put their origin in `What` (`from item #<y>: …`). A copied task's `Waits` cell names the new W ids; its `Notes` gets the same prefix. Touches are copied too. The Unverified note is gone.
- Further than the finding: `Held item` is judged for the merged item by hansei.md's existing rule, for the copied rows and for x's own rows since y started. Without that, a wait that held one item while the other worked counts as blocked after the merge, and adjusted time shrinks. That is a second F7 error.
- QA scenario (example B's items): expected `- run timing: raw 3h00m; adjusted 2h50m; blocked: person 0m, limits 10m, stalled 0m, interrupted 0m`. The wrong forms read 3h00m (copied wait dropped) or 2h40m (not re-judged). Worked out by hand; not run.
- 349-bundling section 5: `integrator: <file>: tickets is not an array`, exit 2, empty stdout, for any non-array value, `null` included. QA's `r-not-array` fixture fits it.
- 349-release: the changelog's Unverified list drops the copied-ledger item.
Artifacts: contracts/349-direct-route.md, contracts/349-bundling.md, contracts/349-release.md, docs/agents/roles/architect.md
Decisions:
- a merged item's ledger rows get `Held item` judged for the merged item, x's own rows included (hand edit checked by `ledger.sh check`) / rejected keeping y's value as it was (counts minutes in which x's agent worked as blocked) / an hour
- touches of y copied with the `from item #<y>: ` prefix / rejected leaving them in y's ledger, which no reader reads after the merge / an hour
- `tickets: null` refused like any non-array / rejected treating it as no key / a line
Open questions: none. Search terms this round: `from item`, `Held item`, `copied`, `ledger rows`, `Notes`, `Unverified`, `not an array`, `tickets is not`, `null` over contracts/349-*, ADR 0028, CONTEXT.md, plugins/factory and tests (roles and skills folders left out). Only my own contracts held stale text, and no test pins it.
