---
status: proposed
---

# Roles are sized per item, and a light item runs lean

Decided by the person in a grilling session on 2026-11-29, after run [#325](https://github.com/WimSuenens/agent-plugins/issues/325). Amends [0014](0014-each-role-task-is-a-sub-issue-with-its-brief-as-body-and-its-result-as-closing-comment.md) and [0018](0018-the-factory-merges-its-own-pr-on-runtime-proof.md) for light items.

Run #325 put eleven small text changes through the full role chain, and the person found that too heavy. The plan is sized once per run, so a small ticket inside a larger run gets the larger run's ceremony.

## Decision

1. **The flow table sizes each item**, not only the run. The band of an item sets its role path and its test depth.
2. **A light item gets developer and QA.** Security and docs join only when the item touches their areas (the protected areas of `scripts/protected-areas.sh`). QA and the runtime proof are never left out, as before.
3. **A light item has no role-task sub-issues.** Its briefs and results live in the item's work files. The person's tickets carry the status on the board. Normal and heavy items keep their sub-issues so they can be read back.
4. **A light item merges on the gate** (`scripts/merge-gate.sh`) without the person's per-item approval. A normal or heavy item waits for the person's yes. Under one release per run ([0027](0027-a-project-releases-once-per-run-by-default.md)), the release is the person's natural checkpoint.
5. **Records stay per item.** The ledger and the hansei record remain per item, so the baseline and the A3 stay comparable. A light item gets the short record of `measurement: lite`.

## Considered options

- **One fixed light path (developer, QA, docs)**: rejected. The flow table already sizes work, and sizing per item lets it do so again.
- **Keep role-task sub-issues for every item**: rejected. On a light item they are most of the noise on the tracker.
- **Every merge on the gate**: rejected. The person wants to step in on normal and heavy work.
- **One record per run**: rejected. It would start a new measurement series and break comparison with earlier runs.
