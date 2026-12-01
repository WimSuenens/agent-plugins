# Result: architect — 350
Status: done
Abnormality: 7 other — the architect ran python3 once to print the brief's JSON (gh's own --jq would have done), a process its shell scope does not allow; nothing else ran — work/350/01-result-architect.md
Progress:
  Done: brief read and checked (author WimSuenens, marker architect 1); 350-item-band (451ae9b); 350-merge-gate and 350-router-items (5196622); ADR 0029 accepted with Consequences and CONTEXT.md File task (bcb15ba); 350-release, role file note (this commit)
  Next: none
Summary: Four contracts for #350 (ADR 0029), each with Paths, seams, worked examples and decisions.
- 350-item-band: every item gets its own plan at step 5; `plan-check.sh item` prints `item: light|standard` (lightest band and no product-owner, architect or devops); new `references/item-band.md` (file tasks: briefs as lead commits read by sha, no sub-issue; `f<NN>` ledger rows; the short record); protocol, four agent files, hansei, ledger.sh.
- 350-merge-gate: the gate reads `plan-check.sh item` from `--plan`; a standard item or no plan pauses (exit 10) after blocked and always-human, which keep their output; step 8.1 (F1) narrowed only.
- 350-router-items: D1 rewording (step 4, step 5, integrator, board, role tasks, parallel line); D2 a new `Kind` option `item`, judged a two-way door (additive, fallback `slice`, nothing parses it); D3 to D6 deferred with triggers.
- 350-release: 3.17.0 minor per item (class line quoted), changelog, 18 stale texts, 21 pin rows, guards, criteria map.
- Byte budget is tight: Light walk has 205 bytes left; router growth planned about +125, ceiling 180 (unverified, developer measures).
- Proof A: about 25 changed router lines; QA chooses retiring it (#343) or raising both caps.
Artifacts: contracts/350-item-band.md, contracts/350-merge-gate.md, contracts/350-router-items.md, contracts/350-release.md, docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md, CONTEXT.md
Decisions:
- File-task brief: lead-committed file read by sha / rejected brief in the spawn prompt, issue comment / an hour
- File-task times: author times of brief and result commits / rejected new ledger table, no times / an hour
- Light item: lightest band and no product-owner, architect or devops / rejected band only / an hour
- Docs on a light item: prose rule on the ownership table / rejected flow-size adds docs-writer / an hour
- Integrator tasks of a light item: sub-issues of the run ticket / rejected file tasks / an hour
- Gate without --plan: pause / rejected auto-merge as today / an hour
- Band pause after blocked and always-human, with a general validation script / rejected first, or a bare pause / an hour
- Band rule lives in plan-check.sh item / rejected a copy in the gate / an hour
- D2 Kind: new option `item`, `slice` kept as map-route kind and fallback / rejected no kind in a direct run, rename of slice / an hour plus the person's board edit
- Kind name `item` / rejected `ticket` / an hour
- Event name "slice ready" kept as a machine name / rejected router-only rename / an hour
- No light-item pointer in Role tasks (item-band.md governs, reached from step 5) / rejected a pointer line (90 of 205 bytes) / an hour
- D1 scope: the six places the scope comment names / rejected every router slice (moves F3 and run-cycle pins) / the next slice
- run-parallel.md not edited (D3 stays deferred) / rejected full reword (Light walk, test_parallel pins) / the next slice
Open questions: none
