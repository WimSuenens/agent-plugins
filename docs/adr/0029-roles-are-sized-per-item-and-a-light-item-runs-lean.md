---
status: accepted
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

## Consequences

Built by [#350](https://github.com/WimSuenens/agent-plugins/issues/350). The choices below were made there as two-way doors, by the architect; each can be changed with an ordinary change.

- **Each item has its own plan.** At item start the Lead sizes the item from its own paths and triggers and writes the plan on the item's ticket. The run's plan keeps the route. An item that gains tickets is sized again, upwards only.
- **One rule says what a light item is.** The item's plan is in the lightest band of its own bands line, and its role path names no product-owner, architect or devops. A Light-band item that needs one of those three runs as a normal item: those agents read their brief from an issue, and the ADR's light item has developer and QA only. `plan-check.sh item` states the rule, and the merge gate reads it there. The rule fails closed: a repeated band or role path line, a missing role path, or a role path that is not a list of known roles reads standard. Since the plan now decides whether a merge waits for the person, only the newest plan comment by the Lead's own login counts, saved fresh just before each reader runs, and the gate also runs the full plan check against the table on main for a plan it reads light, so its points and band must agree.
- **Docs join by the ownership table.** Docs join a light item when one of its paths belongs to the docs-writer by the project's ownership table. Security joins by the protected areas, as the sizing already does.
- **A light item's role task is a file task.** The Lead commits the brief as a file in the item's work folder and names that commit in the spawn prompt; the role reads the brief from the commit, so no later commit can change what it reads; the role acts only when the commit's subject is exactly the brief's and the commit wrote that one file. Every brief file ends with the item's path list, which stands in for contracts in both routes: the Lead's estimates in a direct run, the paths sizing read in the map route. Nothing is posted to the tracker for the task. The task's times are the author times of its brief and result commits; its ledger row names it `f<NN>`. The integrator's tasks for a light item hang under the run ticket, like its release task.
- **A light item keeps the short record** whatever the project's measurement line says. Its rework is counted from its feedback brief files.
- **The gate needs the item's plan.** Without a plan, or with a normal or heavy item's plan, it pauses for the person's yes. That pause comes after the existing block and always-human outcomes, which do not change.
- **A direct run's card has the kind `item`.** New boards get the option; an older board keeps working with `slice` until the person adds it. Nothing reads the kind but the person's History view.
- **Deferred**, each a two-way door with its trigger:
  - The word slice stays in the run skill's other shared text (its opening, step 0, the run cycle, steps 3, 6 and 8, the `run-route.md` sizing lines) and in the heading *Parallel slices* with its citations and the whole parallel-run reference. Most of that text is pinned word for word or sits in the Light walk's last bytes. Trigger: the slice that replaces the word-for-word pins (#343's recommendation), or the first slice that edits the parallel-run reference.
  - The run's plan and the record's plan files keep no login filter, since neither decides a merge. Trigger: the first slice in which the run's plan decides an approval. The gate does not re-size from the pull request's paths; QA's check of the diff against the path list catches a path off the list. Trigger: the first light item whose review finds an off-list path.
  - The machine names stay: the snapshot key, the start gate's flag and event, the integrator's reasons and measure lines, the flow table row. Trigger: the slice that renames one for another reason, or the person asking to see no slice in the Lead's text.
- **Unverified** until a live run has light items: whether light items are as small as their band says, and how often a light item is sized up mid-way.
