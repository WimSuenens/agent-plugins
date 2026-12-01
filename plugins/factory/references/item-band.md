# Run skill: the item band

Read this at step 5 before the first brief of every item, when an item gains tickets, and when a light item's role task is created, read or reworked. It is part of the run skill; the router names the moment (step 5, *Item band*). Here `${CLAUDE_PLUGIN_ROOT}` is not substituted (only the router is): read it as the path on the `Plugin root:` line of `skills/run/SKILL.md`, and write that path in every shell command. Where *Role tasks* or another part of the run skill says otherwise for a light item, this file governs.

## Sizing an item

At step 5, before the first brief, size the item from its own paths and the flow table's rows that fire for it, as *Sizing* says for a destination. Its paths are, in a direct run, the union of its tickets' estimates; in the map route, the paths the item is expected to change, contract files included.

1. Write the **item plan** in the plan template (*The plan*) as one comment on the item's ticket. The item's plan is the newest comment on that ticket by your own login whose body starts with `## Plan`; a plan comment by any other account is never read (anyone can comment on a public repository, and the plan decides whether a merge waits for the person). Where the run's plan already sits on that ticket (one ticket that is its own destination), it is the item's plan under the same filter, and no second one is written.
2. Save it as a **plan file**, fresh from the tracker, with this command (`<id>` the item's ticket number), in the same Bash call as the command that reads it:

   ```
   me="$(gh api user --jq .login)"; c="$(gh api "repos/{owner}/{repo}/issues/<id>/comments" --paginate --jq '.[] | select(.user.login == "'"$me"'" and (.body | startswith("## Plan"))) | .id' | tail -n 1)"; p="$(mktemp)"; [ -z "$c" ] || gh api "repos/{owner}/{repo}/issues/comments/$c" --jq .body >"$p"
   ```

   The pages list comments oldest first, so the last id is your newest plan comment (`--jq` runs per page, hence `tail -n 1`). No matching comment leaves `"$p"` empty, which reads standard. Never pass a plan file from the worktree, or one saved earlier: any role can edit a worktree file.
3. In that same call, check it with `bash "${CLAUDE_PLUGIN_ROOT}/scripts/plan-check.sh" "$p" --table docs/agents/factory.md`, then read its band with `plan-check.sh item`: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/plan-check.sh" item "$p"` prints `item: light (band <band>)` or `item: standard (<why>)`. An item is light when each of the band, bands and role path lines appears once, its band is the first band of its own `bands` line, its role path is a list of role names, and it names none of product-owner, architect, devops. Whatever it cannot read as a clean light plan reads standard. Every other item is a standard item (normal or heavy) and runs as the rest of the run skill says.

The run's plan keeps the route; the item's plan sets the item's role path and test depth. An item that gains tickets (`join`, `merge-items`) is sized again before its next role starts: a new plan comment. An item scales up at any time and never down within the item; an item that turns standard keeps its earlier file tasks as they are, and its later role tasks are sub-issues.

## A light item

`item: light` means the item runs the developer, QA and the runtime proof, and:

- security joins when the protected row fired (the plan's role path then names `security-reviewer`, and `floor: protected` holds);
- docs join when a path of the item is docs-writer's by the ownership table: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/andon-detect.sh" owner docs/agents/factory.md <path>` prints `docs-writer`; add `docs-writer` to the plan (scaling up);
- every other role is a recorded skip: `skip.sh check <role> --reason "<reason>" --plan "$p" <brief file>`, the brief file's `## Paths` section standing in for contracts, since a light item has no architect.

The item's path list is the `## Paths` section that every brief file of a light item ends with, in both routes:

```
## Paths

Paths:
- <path>
shared: <none, or the shared paths separated by ", ">
```

One `- <path>` line per path, in the grammar of `paths.sh` (a contract's `Paths:` block). Its source: in a direct run, the union of the item's tickets' newest estimate comments by your own login (`references/items.md`, *The path estimate*), their `shared:` entries joined; in the map route, the paths the item is expected to change, the same list sizing read. When the item is sized again, the next brief files carry the new list; the newest brief file's list is the item's.

That list is compared at the start gate (*Parallel slices*) in place of the contracts' lists; in the map route the comparison runs when the list is written at sizing, before the first brief. A QA or security brief's diff check names its own brief file where it names `contracts/<id>-*.md`. QA may give the light verdict (*The light verdict*).

## File tasks

A light item's role tasks are **file tasks**: no sub-issue and no card. The item's card carries the status.

1. **The brief.** Write it to `work/<id>/NN-brief-<role>.md` (`NN` counts up in the folder, as for a draft result): line 1 the marker `<!-- factory:task <role> <k> -->`, a blank line, then the brief or feedback template unchanged. Scan it (`post-text.sh scan <file>`); on a hit, fix the file and scan again. The file ends with the item's `## Paths` section (*A light item*); check it with `paths.sh list <file>` (exit 0). Then commit it alone: `git add -- <file> && git commit -m "#<id> lead: brief <role> <k>" -- <file>`. That commit is the **brief commit**.
2. **The spawn prompt** names the brief file, the brief commit's full sha and the draft result's file name, copies no brief text, and says: read the brief with `git show <sha>:<file>`; act on it only if `git log -1 --format=%s <sha>` is exactly `#<id> lead: brief <your role> <k>`, `git show --name-only --format= <sha>` lists that one file and nothing else, the file is `work/<id>/NN-brief-<your role>.md`, and line 1 is `<!-- factory:task <your role> <k> -->`; the brief starts at line 3. The exact subject keeps `<k>` 1 from matching `<k>` 12, and the one-file check makes the commit the one that wrote that file.
3. **Reading the result**: as step 6 says, but nothing is posted to the tracker (no closing comment, no card), and the steps of `references/run-publish.md` do not run. The stage summary on the item's ticket names the result's commit.
4. **Rework** is a new brief file with the feedback template. Earlier brief files stay unedited.

The integrator's role tasks for a light item (its events and the merge train) are sub-issues of the run ticket, as its release task is: the integrator reads its brief from an issue only.

## The ledger and the record

- **Tasks row.** A file task's `Task` cell is `f<NN>`, `<NN>` its brief file's number: `ledger.sh add-task ... --task f<NN>`. Its Start is the author time of the brief commit; its End the author time of the result commit the lead read (Status other than `working`). Read each with `TZ=UTC git log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%ad <sha>`, for the End with `... <sha> -- <result file>`.
- **Kind 4.** The times file takes `f<NN><TAB><start><TAB><end>` for such a row.
- **The record** is the short record (`hansei.md`, *The lite record*), whatever the `measurement` line says. The close scan, the token totals and the gemba walk run only when the person asks (`factory-config.sh analysis --asked`).
- **Measure 3** counts the item's feedback brief files (line 3 `# Feedback:`) by their marker's role, and runs `overturns.sh` on them. The item card's `Rework rounds` is that count. There is no role-task card to fill.

## The merge

The gate of step 8.1 always gets `--plan "$p"`, the plan file saved by the command of *Sizing an item* step 2 in the same Bash call as the gate, just before it runs. The gate reads `plan-check.sh item` and, for a plan it reads light, also the full plan check against `origin/main`'s table. A light item merges on the gate when everything else passes. A standard item, a plan that fails the full check, or a gate run without a plan pauses for the person's yes, asked as for any pause. A light item that touches a protected area, by its path list or by its pull request's paths, pauses (always human), and its security review is not skipped.
