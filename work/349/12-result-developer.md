# Result: developer — 349
Status: done
Abnormality: none
Progress:
  Done: rework brief checked (author WimSuenens, marker developer 2); targeted test red on the 24 checks QA named; findings 1 to 4 (4a5ca5d); role file lesson (last commit)
  Next: none (the docs-writer recomputes the fingerprints; QA and security re-verify)
Summary: All four findings of #399 are fixed. `bash tests/factory/test_items_349.sh` passes 163 of 163.
- Finding 1: the ledger's minute form and the seconds form of `started` are both read (the minute form counts as second :00). While `tickets` is present, any other non-null value is refused with `item <k> of <n>: started is not a time`. The header names both forms (T16).
- Finding 2: a control character or line break in status, estimate or item is refused with `a field holds a line break or a control character`. It is checked as row 2 of section 5's table.
- Finding 3: an estimate with a space or `*`, `?` or `[` is refused with `malformed estimate` (row 8).
- Finding 4: the start-gate.sh header line 10 (T15) and the run-route.md 4.3 sentence (T17) now match the contracts word for word. The router and run-route.md have grown by 498 of the 650 bytes allowed.
- `bash tests/run.sh`: the only red is test_lean_rules ac19 (changelog fingerprints, the docs-writer's). `bash -n` passes on the changed scripts.
- Changed-paths check against contracts/349-*.md: no path outside the list.
Artifacts: plugins/factory/scripts/integrator.sh, plugins/factory/scripts/start-gate.sh, plugins/factory/references/run-route.md, docs/agents/roles/developer.md
Decisions:
- the `started` check runs whenever `tickets` is present, an empty array included, since section 5 says "while tickets is present" / rejected skipping it for an empty array / a line
- a `started` in the right shape that is not a real time (month 13) is refused too, by parsing it with fromdateiso8601 / rejected checking the shape alone / a line
Open questions: none
