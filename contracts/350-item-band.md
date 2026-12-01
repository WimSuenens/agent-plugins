# Contract 350 — Each item is sized, and a light item runs lean

Slice [#350](https://github.com/WimSuenens/agent-plugins/issues/350) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0029](../docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md) decisions 1, 2, 3 and 5 · Sister contracts [350-merge-gate](350-merge-gate.md) (decision 4), [350-router-items](350-router-items.md) (the shared router words and the board's `Kind`) and [350-release](350-release.md) (version, stale texts, pins, guards, criteria map)

## Paths

Paths:
- plugins/factory/references/item-band.md
- plugins/factory/references/run-roles.md
- plugins/factory/references/protocol.md
- plugins/factory/references/hansei.md
- plugins/factory/agents/developer.md
- plugins/factory/agents/qa-engineer.md
- plugins/factory/agents/security-reviewer.md
- plugins/factory/agents/docs-writer.md
- plugins/factory/scripts/plan-check.sh
- plugins/factory/scripts/ledger.sh
- plugins/factory/scripts/andon-detect.sh
- docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md
- CONTEXT.md
- tests/factory/test_item_band_350.sh
- tests/factory/fixtures/items350/
- contracts/350-item-band.md
shared: CONTEXT.md

The plugin files are the developer's; the ADR, `CONTEXT.md` and this contract the architect's; the new test and its fixtures QA's (names are QA's to change; the slice's list is the union of the four `350-*` blocks, and the existing tests whose pins move are listed in [350-release](350-release.md) section 4).

## 1. Seams

| Seam | Where | What QA observes |
|---|---|---|
| S1 the light-item rule | `plan-check.sh item <plan file>` | one line on stdout, exit 0 (section 3) |
| S2 the role path of an item | `flow-size.sh` (unchanged) on fixture tables and paths | `role path:` and `floor:` lines (section 4) |
| S3 the procedure | `references/item-band.md` (new) | its headings in order and one key phrase per rule (section 5) |
| S4 the way in | `references/run-roles.md`, a new `## Item band` section; router step 5 names it ([350-router-items](350-router-items.md) 3.2) | the exact text of section 6 |
| S5 a file task's brief | protocol *Messages*; the four agent files | the exact sentences of section 7 |
| S6 a file task's ledger row | `ledger.sh add-task --task f<NN>`; `andon-detect.sh` header | section 8 |
| S7 the short record | `hansei.md` | the exact insertions of section 9 |
| S8 the decision record | ADR 0029, `CONTEXT.md` | section 10 |

## 2. Terms

- **Item plan**: the plan (the template of `references/run-route.md`, *The plan*) written as one comment on the item's ticket at step 5, sized from the item's own paths and triggers. The newest plan comment on that ticket is the item's plan. Where the run's plan already sits on that ticket (one ticket that is its own destination), it is the item's plan and no second one is written.
- **Light item**: an item whose plan's `band` is the first band of its own `bands` line **and** whose `role path` names none of `product-owner`, `architect`, `devops`. Every other item is a **standard item** (normal or heavy). One definition: `plan-check.sh item` (S1); `merge-gate.sh` reads the same command ([350-merge-gate](350-merge-gate.md)).
- **File task**: a role task of a light item. It has no sub-issue and no card. Its brief is a committed file `work/<id>/NN-brief-<role>.md`; its result is the draft `work/<id>/NN-result-<role>.md`, as for any role task.

Why the three roles: a light item gets developer and QA, plus security or docs for their areas (ADR 0029 decision 2). A Light-band plan that names an architect, a product-owner or devops is not the light item the ADR describes, and those three agents read their brief from an issue only; such an item runs as a standard item.

## 3. `plan-check.sh item` (S1)

`bash plan-check.sh item <plan file>` reads the first `- band:`, `- bands:` and `- role path:` lines (carriage return stripped, outer spaces trimmed), checks nothing else, and prints exactly one line, exit 0:

| Case (first that holds) | Line |
|---|---|
| no `band` or no `bands` value | `item: standard (the plan has no band or bands line)` |
| the band, or the first band name of `bands` (its first word), is not `^[A-Za-z][A-Za-z0-9-]{0,30}$` | `item: standard (the plan's band is not a name)` |
| band differs from the first band name | `item: standard (band <band>; the lightest is <first>)` |
| the role path, split on `,` and trimmed, names `product-owner`, `architect` or `devops` | `item: standard (band <band>, but its role path names <role>)`, `<role>` the first of the three in that order |
| otherwise | `item: light (band <band>)` |

A plan without a `role path` line is read as naming none of the three (the existing light-verdict fixtures have none). Exit 2 with the usage line on stderr: no plan file argument, an unreadable file, or a further argument. The usage line and the header name the new form. The plain `plan-check.sh <plan file> [--table …]` and `plan-check.sh release …` are unchanged byte for byte in their output.

**Worked example.** The plan file `light.md`:

```
## Plan
- route: direct
- role path: developer, qa-engineer, runtime-proof
- test depth: proof-only
- triggers: none
- points: 0
- band: Light
- bands: Light 0 to 2, Normal 3 to 6, Heavy 7 or more
- reason: one wording fix in a reference
- release: factory 3.17.0
- expected items: this item only
- first item leaves out: none
```

| Input | stdout | exit |
|---|---|---|
| `light.md` | `item: light (band Light)` | 0 |
| `light.md` with `- band: Normal` | `item: standard (band Normal; the lightest is Light)` | 0 |
| `light.md` with `- role path: architect, developer, qa-engineer, runtime-proof` | `item: standard (band Light, but its role path names architect)` | 0 |
| `light.md` with the `- bands:` line removed | `item: standard (the plan has no band or bands line)` | 0 |
| `light.md` with `- band: Li ght` | `item: standard (the plan's band is not a name)` | 0 |
| `light.md` with `security-reviewer, docs-writer` added to the role path | `item: light (band Light)` | 0 |
| a file that does not exist | nothing; usage on stderr | 2 |

The same file twice gives the same line (the command reads no time, no tracker, no git).

## 4. The role path of a light item (S2)

`flow-size.sh` does not change; these are the observable facts the procedure rests on, each on a fixture table QA writes in the form of `docs/agents/factory.md`'s flow table:

- No trigger, with `--paths "plugins/x/README.md"` on this repository's table: `points: 0`, `band: Light`, `role path: developer, qa-engineer, runtime-proof`, no `floor:` line.
- A table whose row `Protected area touched` has 2 points (bands `Light 0 to 2, …`), with `--paths "contracts/a.md"`: `band: Light`, `role path: developer, qa-engineer, runtime-proof, security-reviewer`, `floor: protected`, `protected: contract contracts/a.md`. The item is light by S1, and security joins it (ADR 0029 decision 2). On this repository's table the same paths give `points: 3`, `band: Normal`.
- **Docs join** a light item when its paths name a path the ownership table gives to docs-writer: `andon-detect.sh owner docs/agents/factory.md CHANGELOG.md` prints `docs-writer` (unverified by a run: QA confirms the owner lookup reads the row `` `docs/` (rest), `README.md`, `CHANGELOG.md` ``). The Lead then writes the plan with `docs-writer` added (scaling up, which `plan-check.sh` accepts). This is prose in `item-band.md`; no script adds the role.

## 5. `references/item-band.md` (S3)

A new reference, not named `run-*.md` (outside both walks, proof A and the run-size cap). It holds no shipped-plugin guard word ([350-release](350-release.md) section 5), no home path, no `slice` except inside the italic citation `*Parallel slices*` (the kept heading name, [350-router-items](350-router-items.md) D5, which the part *A light item* cites), no `beachhead`, no `one at a time`; its code fences balance; it names no `references/run-` file except `references/run-publish.md` (the part *File tasks*; the run references' own check `b4` does not read this file, which is not named `run-*.md`). Its parts in this order, with the key phrase QA checks once for each (exact; the prose around it is the developer's):

| Part | Says | Key phrase |
|---|---|---|
| title and trigger | `# Run skill: the item band`; read at step 5 before the first brief of every item, when an item gains tickets, and when a light item's role task is created, read or reworked; `${CLAUDE_PLUGIN_ROOT}` is not substituted here (the `Plugin root:` line); where *Role tasks* or another part of the run skill says otherwise for a light item, this file governs | `this file governs` |
| `## Sizing an item` | at step 5, before the first brief, size the item from its own paths (in a direct run the union of its tickets' estimates; in the map route the paths the item is expected to change, contract files included) and the rows that fire for it, as *Sizing* says for a destination; write the item plan on its ticket (section 2), check it with `plan-check.sh <plan> --table docs/agents/factory.md`, then run `plan-check.sh item <plan>`. The run's plan keeps the route; the item's plan sets the item's role path and test depth. An item that gains tickets (`join`, `merge-items`) is sized again: a new plan comment, scaling up at any time and never down within the item | `plan-check.sh item` |
| `## A light item` | `item: light` means: developer, QA and the runtime proof; security when the protected row fired; docs when a path is docs-writer's by the ownership table (`andon-detect.sh owner`), added to the plan; every other role is a recorded skip (`skip.sh check <role> --reason "<reason>" --plan <plan> <estimate file>`, the estimate standing in for contracts: a light item has no architect); its path list is the estimate, compared at the start gate (*Parallel slices*), and QA's diff check reads the estimate file where it reads `contracts/<id>-*.md`; QA may give the light verdict | `the estimate standing in for contracts` |
| `## File tasks` | a light item's role tasks are file tasks (section 2), with no sub-issue and no card; the item's card carries the status. The brief: write it to `work/<id>/NN-brief-<role>.md` (`NN` as for a draft result), line 1 the marker `<!-- factory:task <role> <k> -->`, a blank line, then the brief or feedback template unchanged; scan it (`post-text.sh scan <file>`), then commit it alone with `git add -- <file> && git commit -m "#<id> lead: brief <role> <k>" -- <file>`; that commit is the **brief commit**. The spawn prompt names the brief file, the brief commit's full sha and the draft result's file name, copies no brief text, and says: read the brief with `git show <sha>:<file>`; act on it only if `git log -1 --format=%s <sha>` starts with `#<id> lead: brief <your role> <k>` and line 1 is `<!-- factory:task <your role> <k> -->`; the brief starts at line 3. Reading the result: as step 6 says, but nothing is posted to the tracker (no closing comment, no card) and `references/run-publish.md`'s steps do not run; the stage summary on the item's ticket names the result's commit. Rework is a new brief file with the feedback template; earlier brief files stay unedited. The integrator's role tasks for a light item (its events and the merge train) are sub-issues of the run ticket, as its release task is | `` `work/<id>/NN-brief-<role>.md` `` |
| `## The ledger and the record` | the Tasks row of a file task has `Task` `f<NN>`, `<NN>` its brief file's number (`ledger.sh add-task --task f<NN>`); its Start is the author time of the brief commit, its End the author time of the result commit the Lead read (Status other than `working`), each read with `TZ=UTC git log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%ad <sha>` (for the End: `… -- <result file>`); the kind 4 times file takes `f<NN><TAB><start><TAB><end>` for such a row. The record is the short record (`hansei.md`, *The lite record*) whatever the `measurement` line says: the close scan, the token totals and the gemba walk run only when the person asks (`factory-config.sh analysis --asked`); measure 3 counts the item's feedback brief files (line 3 `# Feedback:`) by their marker's role and runs `overturns.sh` on them; the item card's `Rework rounds` is that count; there is no role-task card to fill | `f<NN>` |
| `## The merge` | the gate of step 8.1 always gets `--plan <the item's plan>`; a light item merges on the gate when everything else passes; a standard item, or a gate run without a plan, pauses for the person's yes, asked as for any pause; a light item that touches a protected area, by its estimate or by its pull request's paths, pauses (always human) and its security review is not skipped ([350-merge-gate](350-merge-gate.md)) | `without a plan` |

What QA observes: the `# ` title, then the five `## ` headings in this order (`grep -n '^## '`: *Sizing an item*, *A light item*, *File tasks*, *The ledger and the record*, *The merge*; the table's first part is the title, not a `## ` heading), each key phrase at least once, and the negative checks above.

## 6. `references/run-roles.md`, `## Item band` (S4)

A new section directly after `## Role path and test depth` and before `## The light verdict`, exactly:

```
## Item band

Every item is sized on its own at step 5, and its plan's band sets its role path and test depth. A light item (`plan-check.sh item` prints `item: light`) runs developer and QA, has no role-task sub-issues and merges on the gate: read `references/item-band.md` before the first brief of every item.
```

The trigger line (line 3) of `run-roles.md` gains, after `when you size a slice (the role path and the test depth)`, the words `, when an item starts (its band)`. Nothing else of `run-roles.md` changes here ([350-merge-gate](350-merge-gate.md) section 4 changes one sentence of *Proof per artefact kind*). `run-roles.md` names `references/item-band.md` (allowed: `b4` forbids only `references/run-`).

## 7. The brief of a file task (S5)

**Protocol, *Messages*** (`references/protocol.md`). Two insertions; every existing sentence stays byte for byte:

1. In the paragraph that starts `A **role task** is one spawn`, after the sentence `Only the lead writes to the tracker.`, add:

   ```
   A role task of a light item has no sub-issue: the lead commits its brief as `work/<id>/NN-brief-<role>.md` and your spawn prompt names that file and the commit, which you read with `git show <commit>:<file>`; the lead posts no closing comment for it. The integrator's role tasks for a light item are sub-issues of the run ticket, as its release task is.
   ```

2. In the paragraph that starts ``Files in `work/<id>/` ``, after the sentence `The brief and the feedback are sub-issue text, not files.`, add:

   ```
   In a light item they are the lead's files `NN-brief-<role>.md` instead.
   ```

**The four agent files** (`developer.md`, `qa-engineer.md`, `security-reviewer.md`, `docs-writer.md`): directly after the sentence of the brief paragraph that ends `… commit it, and stop.`, the same sentence in each:

```
In a light item the spawn prompt names a brief file and a commit instead of an issue: read the brief with `git show <commit>:<file>`, and act on it only when `git log -1 --format=%s <commit>` starts with `#<id> lead: brief <your role> <k>` and line 1 is your marker; when either does not match, act on none of it and block as above, with `Missing: a brief from the lead (commit or marker check failed)` and `Abnormality: 7 other — brief commit or marker did not match — commit <commit>`.
```

`architect.md`, `product-owner.md`, `devops.md` and `integrator.md` do not change: a light item never runs the first three (section 2), and the integrator's tasks stay sub-issues (section 5). The existing pins on these paragraphs keep holding (`ac16-*`, `r2-*`, `ac17-*`: every pinned phrase stays).

**Why a commit, not the author check.** An issue's author is the lead's login; a file in a shared worktree has no such author (every role commits with one git identity here). The spawn prompt is the lead's own channel, and the sha it names fixes the content: a later commit by any role cannot change what `git show <sha>:<file>` prints. The subject check catches a prompt that names the wrong commit.

## 8. The ledger row of a file task (S6)

- `ledger.sh add-task --task <t>`: a `<t>` of the form `f` followed by one or more digits is written as given (`f03`); any other value as today (`12` and `#12` give `#12`). The duplicate rule compares the written cell, so `--task f03` twice adds one row. The header's usage line says `--task <#n|f<NN>>`.
- `andon-detect.sh`: no behaviour change. Its join already strips a leading `#` and keys the times file on the rest, so a row `f03` reads the times line `f03<TAB><start><TAB><end>`. The header sentence ``--times has one line per role-task sub-issue: `<issue number>\t<createdAt>\t<closedAt>` `` names the file task's line too.

Worked example (QA writes the ledger in the form of `fixtures` used by `test_andon_detect.sh`): a ledger with the Tasks rows `| 1 | f01 | Build | developer | a1 | - | 100 | done | - |` and `| 2 | f02 | QA | qa-engineer | a2 | - | 100 | pass | - |`, an empty Waits table, and the times file `f01<TAB>2026-12-01T10:00:00Z<TAB>2026-12-01T10:40:00Z` and `f02<TAB>2026-12-01T10:41:00Z<TAB>2026-12-01T10:50:00Z`: `andon-detect.sh working --ledger <ledger> --times <times>` prints `1 developer 40` and `2 qa-engineer 9`, exit 0, and nothing on stderr. `andon-detect.sh working` reads no field stamped per call, so a second run gives the same lines. This is a hand computation from the script's stated rule, **unverified by a run** (my shell runs no script).

## 9. The short record (S7)

Insertions in `references/hansei.md`; every existing sentence stays byte for byte:

1. Line 5, after `The role tasks are sub-issues of the slice; their times are the sub-issues' own.`: `A light item's role tasks are file tasks, timed by their commits (`references/item-band.md`).`
2. *The ledger*, the Tasks table's `Task` row: at the end of its Content cell, before the closing ` |`: ` A light item's file task is `f<NN>`, the number of its brief file; its Start and End are the author times of the brief commit and of the result commit the lead read (`references/item-band.md`).`
3. *The lite record*, its first sentence becomes: ``Under `measurement: lite` (`factory-config.sh measurement`) the record is the short form, and for a light item whatever that line says (`references/item-band.md`).`` (the old sentence is its prefix).
4. Measure 3's Source cell: after `the `rework` sub-issues of the slice, counted by the `Role` of each (its marker's role)`, add `; for a light item, its feedback brief files, counted the same way`.
5. Section 7, the row `` slice `Rework rounds` ``: its Rule cell gains ` (a light item: its feedback brief files)`.

## 10. ADR 0029 and the glossary (S8)

- ADR 0029: `status: accepted`; a `## Consequences` section after *Considered options* that records, in prose, what this slice built and the two-way choices of the four `350-*` contracts (their decision tables), the deferrals with their triggers ([350-router-items](350-router-items.md) section 6), and what stays unverified until a live run (whether light items are as small as the band says). *Decision* and *Considered options* do not change. ADRs 0014 and 0018 already read `amended by 0029`.
- `CONTEXT.md`:
  - **Item band** (line 25) does not change.
  - **Role task** (line 99): after `rework is a new one.` add `A light item's role tasks are file tasks instead.`, and `The integrator's task for a release of the run is the one role task under the run ticket ([0027](…))` becomes `The integrator's task for a release of the run is under the run ticket ([0027](…)), and so are its tasks for a light item`.
  - **Ledger** (line 113): after `never copied.` add `A light item's file task is timed by the author times of its brief and result commits.`
  - New term **File task**, directly after **Role task**: `a role task of a light item: no sub-issue and no card; the lead commits its brief as a file in the item's work folder and names that commit in the spawn prompt, and the role reads the brief from the commit. See [0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md).`

## 11. Two-way decisions taken here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| Where a file task's brief lives | a lead-committed file, read by the sha the spawn prompt names | the brief in the spawn prompt (not durable, and the run skill says a prompt copies no brief text); an issue comment on the item ticket (a tracker post per task, the noise ADR 0029 removes) | an hour |
| A file task's times | author times of the brief and result commits, read during the item | a new ledger table with copied times (a second ledger grammar); no times (kind 4 would go blind on light items) | an hour |
| Light item definition | lightest band **and** no product-owner, architect or devops | band only: a Light-band plan with an architect would merge without the person and send an issue-only agent a file brief | an hour |
| Docs on a light item | prose rule on the ownership table, the Lead scales the plan up | `flow-size.sh` adds docs-writer from the ownership table: changes the sizing output of every existing fixture with a docs path | an hour |
| The integrator's tasks for a light item | sub-issues of the run ticket | file tasks: the integrator agent reads issues only, and its merge-train task outlives the item's `work/` | an hour |
| Record of a light item | the short record whatever `measurement` says | the full record: ADR 0029 decision 5 names the short one | n/a (decided by the ADR) |
