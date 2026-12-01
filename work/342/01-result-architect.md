# Result: architect — 342
Status: done
Abnormality: none
Progress:
  Done: brief read and checked; contracts 342-standard and 342-release written and committed (78e8015); role file note added
  Next: none (QA writes the tests from the contracts, then the developer builds)
Summary: Two contracts: contracts/342-standard.md (text) and contracts/342-release.md (release 3.18.0, minor; class line quoted).
- Rule: the architect checks suite claims by reading; a figure only a run gives (byte budget, computed cap) is named unverified and QA measures it before building tests; a feedback asks the architect for no measured figure; a light item's QA owns all measurement. Text goes at the end of protocol `## Tests` (fence fixture untouched), in the architect's Done bullet, and as QA test-preparation step 4.
- #350 proposals: A2 taken (as that rule); A3 taken, the architect searches quoted commands by name and flags (new Done bullet, a read); A4 taken for architect and product-owner (`--jq '.author.login, .body'`), integrator left (trigger named).
- Pins that move: one, `test_bundle_326.sh:74` Done count 15 to 16. Many others checked and listed as not moving.
- Unverified: all by-reading pin derivations, fake-gh T-brief mapping with `--jq`, run-size cap hand sum (164,802 of 165,000; slice adds nothing to it).
Artifacts: contracts/342-standard.md, contracts/342-release.md, docs/agents/roles/architect.md, work/342/01-result-architect.md
Decisions: take A2, A3 (architect searches), A4 (architect and product-owner) / rejected: QA doing the A3 search, adding the integrator, editing the tracker doc's Read role brief bullet (ac41 equality) / cost to undo: one sentence each
Open questions: none
