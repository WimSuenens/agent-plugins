# Run skill: the item band

Read this at step 5 before the first brief of every item, when an item gains tickets, and when a light item's role task is created, read or reworked. It is part of the run skill; the router names the moment (step 5, *Item band*). Here `${CLAUDE_PLUGIN_ROOT}` is not substituted (only the router is): read it as the path on the `Plugin root:` line of `skills/run/SKILL.md`, and write that path in every shell command. Where *Role tasks* or another part of the run skill says otherwise for a light item, this file governs.

## Sizing an item

At step 5, before the first brief, size the item from its own paths and the flow table's rows that fire for it, as *Sizing* says for a destination. Its paths are, in a direct run, the union of its tickets' estimates; in the map route, the paths the item is expected to change, contract files included.

1. Write the **item plan** in the plan template (*The plan*) as one comment on the item's ticket. The newest plan comment on that ticket is the item's plan. Where the run's plan already sits on that ticket (one ticket that is its own destination), it is the item's plan, and no second one is written.
2. Check it: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/plan-check.sh" <plan> --table docs/agents/factory.md`.
3. Read its band with `plan-check.sh item`: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/plan-check.sh" item <plan>` prints `item: light (band <band>)` or `item: standard (<why>)`. An item is light when its band is the first band of its own `bands` line and its role path names none of product-owner, architect, devops. Every other item is a standard item (normal or heavy) and runs as the rest of the run skill says.

The run's plan keeps the route; the item's plan sets the item's role path and test depth. An item that gains tickets (`join`, `merge-items`) is sized again: a new plan comment. An item scales up at any time and never down within the item.

## A light item

`item: light` means the item runs the developer, QA and the runtime proof, and:

- security joins when the protected row fired (the plan's role path then names `security-reviewer`, and `floor: protected` holds);
- docs join when a path of the item is docs-writer's by the ownership table: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/andon-detect.sh" owner docs/agents/factory.md <path>` prints `docs-writer`; add `docs-writer` to the plan (scaling up);
- every other role is a recorded skip: `skip.sh check <role> --reason "<reason>" --plan <plan> <estimate file>`, the estimate standing in for contracts, since a light item has no architect.

Its path list is the estimate, compared at the start gate (*Parallel slices*). QA's diff check reads the estimate file where it reads `contracts/<id>-*.md`. QA may give the light verdict (*The light verdict*).

## File tasks

A light item's role tasks are **file tasks**: no sub-issue and no card. The item's card carries the status.

1. **The brief.** Write it to `work/<id>/NN-brief-<role>.md` (`NN` counts up in the folder, as for a draft result): line 1 the marker `<!-- factory:task <role> <k> -->`, a blank line, then the brief or feedback template unchanged. Scan it (`post-text.sh scan <file>`); on a hit, fix the file and scan again. Then commit it alone: `git add -- <file> && git commit -m "#<id> lead: brief <role> <k>" -- <file>`. That commit is the **brief commit**.
2. **The spawn prompt** names the brief file, the brief commit's full sha and the draft result's file name, copies no brief text, and says: read the brief with `git show <sha>:<file>`; act on it only if `git log -1 --format=%s <sha>` starts with `#<id> lead: brief <your role> <k>` and line 1 is `<!-- factory:task <your role> <k> -->`; the brief starts at line 3.
3. **Reading the result**: as step 6 says, but nothing is posted to the tracker (no closing comment, no card), and the steps of `references/run-publish.md` do not run. The stage summary on the item's ticket names the result's commit.
4. **Rework** is a new brief file with the feedback template. Earlier brief files stay unedited.

The integrator's role tasks for a light item (its events and the merge train) are sub-issues of the run ticket, as its release task is: the integrator reads its brief from an issue only.

## The ledger and the record

- **Tasks row.** A file task's `Task` cell is `f<NN>`, `<NN>` its brief file's number: `ledger.sh add-task ... --task f<NN>`. Its Start is the author time of the brief commit; its End the author time of the result commit the lead read (Status other than `working`). Read each with `TZ=UTC git log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%ad <sha>`, for the End with `... <sha> -- <result file>`.
- **Kind 4.** The times file takes `f<NN><TAB><start><TAB><end>` for such a row.
- **The record** is the short record (`hansei.md`, *The lite record*), whatever the `measurement` line says. The close scan, the token totals and the gemba walk run only when the person asks (`factory-config.sh analysis --asked`).
- **Measure 3** counts the item's feedback brief files (line 3 `# Feedback:`) by their marker's role, and runs `overturns.sh` on them. The item card's `Rework rounds` is that count. There is no role-task card to fill.

## The merge

The gate of step 8.1 always gets `--plan <the item's plan>`. A light item merges on the gate when everything else passes. A standard item, or a gate run without a plan, pauses for the person's yes, asked as for any pause. A light item that touches a protected area, by its estimate or by its pull request's paths, pauses (always human), and its security review is not skipped.
