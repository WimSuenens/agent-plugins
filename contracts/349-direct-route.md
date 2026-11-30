# Contract 349 — The direct route speaks of tickets and items

Slice [#349](https://github.com/WimSuenens/agent-plugins/issues/349) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0028](../docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md) decisions 1, 2, 4 and 5, and its acceptance · Sister contracts [349-bundling](349-bundling.md) (the integrator's plan) and [349-release](349-release.md) (version, stale texts, pins, guards, criteria map)

## Paths

Paths:
- plugins/factory/skills/run/SKILL.md
- plugins/factory/references/run-route.md
- plugins/factory/references/items.md
- plugins/factory/scripts/plan-check.sh
- docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md
- CONTEXT.md
- tests/factory/test_slice4_text.sh
- tests/factory/test_slice4_size.sh
- tests/factory/fixtures/split/slice4-added.txt
- contracts/349-direct-route.md
shared: CONTEXT.md

The plugin files are the developer's; the ADR, `CONTEXT.md` and this contract the architect's; the three tests and the fixture QA's (pin rows 1 to 3 of [349-release](349-release.md) section 4). `test_items_349.sh` and its fixtures, which check this contract too, are listed in [349-bundling](349-bundling.md).

## 1. Seams

| Seam | Where | What QA observes |
|---|---|---|
| T1 the direct run's texts | the five places of section 2 | no `slice` and no `beachhead`, in any case |
| T2 the router | `skills/run/SKILL.md`, step 2 and step 4 | the exact lines of section 3 |
| T3 the direct route | `references/run-route.md`, *The direct route*, *The plan* | the exact text of section 4 |
| T4 tickets and items | `references/items.md` (new) | the headings and key phrases of section 5 |
| T5 the plan's field names | `plan-check.sh` stdout and exit | section 6 |
| T6 the person's wish against a rule | `references/run-route.md`, *The plan*, the *Who is asked* paragraph | section 4.4 |
| T7 the decision record | ADR 0028's status and Consequences; `CONTEXT.md` | section 7 |

## 2. What "a direct run's texts" means (Under test 3)

A direct run reads texts it shares with the map route (the router's steps 4 to 8, *The integrator*, *The board*, *Role tasks*, run-parallel), and most of those are pinned word for word or line for line (`test_run_split.sh` sections f and A, both full). This slice makes clean the texts that are read **only** in a direct run or that the person sees only from one, and leaves the shared text to the slice that rewrites the router (section 8, D1). For this slice the direct run's texts are:

1. `plugins/factory/references/items.md`, the whole file;
2. `plugins/factory/references/run-route.md`, the section `## The direct route` (from that heading to the next `## `);
3. the two router lines that name the direct route and nothing else: the step-2 line that starts ``When the plan's route is `direct`: read`` and the step-4 line that starts `In the direct route`;
4. the run-route.md sentence of section 4.3 (the direct route's plan fields);
5. what the scripts print for a direct run that this slice adds: the bundle lines of [349-bundling](349-bundling.md) section 3 and the section-4 `pause … item merge pending` reason, and `plan-check.sh`'s leave-out line for a plan with item fields (section 6).

**The check:** `grep -ciE 'slice|beachhead'` over each is 0. In 3 the step-2 line and the step-4 line are each one line of the router; in 5 the lines are those of the worked examples of [349-bundling](349-bundling.md) section 7 and of section 6 here. The word `wayfinding` is allowed (run-route.md line 43 says the wayfinding skills are not read).

## 3. The router (T2)

Two edits, both outside the sections `test_run_split.sh` pins word for word (step 2 and step 4 are not among them).

**3.1 Step 2**, the pointer line (line 102 at `ab0a955`): only the parenthesis's last item changes, from `the slices cut from Done when` to `the tickets bundled into items`:

```
When the plan's route is `direct`: read `references/run-route.md` (*The direct route*: the run ticket, the decision cards, the ADRs in one PR, the tickets bundled into items).
```

**3.2 Step 4**, the first paragraph (line 170) becomes two paragraphs, a blank line between them:

```
In the map route, invoke `/wayfinding:beachhead` to pick and frame the next slice from what is unblocked; its number is `<id>`.

In the direct route the person's tickets are bundled into items, each item numbered after one of its tickets: read `references/run-route.md` (*The direct route*).
```

The second line names `references/run-` and so counts as a pointer in proof A; the first replaces line 8 of `fixtures/split/slice4-added.txt` (pin row 2). Nothing else of the router changes: no heading (`h1`), no line of step 6, step 7, 8.1, *The run cycle*, *The integrator*, *The board*, *Role tasks*, *Scan before posting*, *Role knowledge* or *Context* (`f-section-unchanged-in-router`). Router line 94 already sends the Lead to run-route.md for "who is asked", which section 4.4 extends.

## 4. run-route.md (T3, T6)

**4.1 *The direct route*, item 2**: `before the first slice that rests on them is built` becomes `before the first item that rests on them is built`. Nothing else of items 1 and 2 changes.

**4.2 *The direct route*, items 3 and 4** become:

```
3. **Tickets and items.** Take the person's tickets, or cut tickets straight from the destination's **Done when** as step 4's *No one-way doors* paragraph does (the four-part frame, **Under test** taken from the Done-when outcomes). The integrator bundles them into items: read `references/items.md`. Take the order from `start-gate.sh` (`order:`), which prints the integrator's advice; the integrator advises and does not choose the route.
4. **The board.** Tickets are added as in step 4. The destination ticket gets no map card.
```

The sentences `test_slice4_text.sh` pins in this section stay: `There is no map and no frontier round: steps 2 and 3 do not run`, `The destination ticket is the run ticket`, `decisions land as ADRs in one PR`, ``Take the order from `start-gate.sh` ``, `fence F1 is unchanged`.

**4.3 *The plan***, one paragraph added directly after the fenced template (the template's lines stay; `test_slice4_text.sh` pins `- expected slices: ` and `- first slice leaves out: `):

```
In the direct route the two fields just above `artefact` are named `expected items` and `first item leaves out`; `plan-check.sh` reads either name of each.
```

(Round 3: "the last two fields" read literally named `first slice leaves out` and the optional `artefact`, QA F1. The sentence still holds no `slice`: it is place 4 of section 2. It adds 22 bytes to run-route.md. QA measured the two files' growth at 475 before this change, so it is now about 497 of the 702, inside the budget below.)

**4.4 *Who is asked*** (decision 4): one sentence appended to that paragraph, after `… only at the next slice.`:

```
A wish of the person that breaks a repository rule is not asked either: keep the rule and say so in one line of the next stage summary (`Kept the rule: <rule>.`); only a one-way door goes to the person (step 7).
```

The rest of run-route.md (the header, *Sizing*, the template, *Before the first slice is built*, *Resume after a release change*, *Escalation*, *Heavy band*, *The beachhead is the plan's*) does not change: it is shared or map-route text. run-route.md names no `references/run-` file (`b4`); it may name `references/items.md`.

**Byte budget.** run-route.md and the router are both in the Light walk of `test_slice4_text.sh` (`walk-light-item-reads-fewer-bytes-than-today`: router + the six start and item references + run-route.md must stay below the 3.1.0 sum of 129,587 bytes). At `ab0a955` the sum is 128,884 (from the git object sizes: router 67,778, run-route.md 10,501, the six references 50,605), a margin of 703 bytes; **unverified by a run**, QA confirms. The texts above add about 65 bytes to the router and about 420 to run-route.md (by hand count): about 485 of the 702. Any wording the developer changes keeps the net growth of the two files together at or below 650 bytes. `items.md` is in neither walk (it is not named `run-*.md`).

## 5. references/items.md (T4)

A new reference, read only in a direct run. It may name any file but no `references/run-` file is needed; it holds none of the shipped-plugin guard words ([349-release](349-release.md) section 5), no `slice`, no `beachhead`, no `one at a time`. Its code fences balance. Its parts, in this order, with the key phrase QA checks for each rule (one phrase per rule, exact; the prose around it is the developer's):

| Part | Says | Key phrase |
|---|---|---|
| title and trigger | `# Run skill: tickets and items`; read in a direct run, when tickets are ready, at every integrator event and when the plan prints a bundle line; `${CLAUDE_PLUGIN_ROOT}` is not substituted here (the `Plugin root:` line) | `is not substituted` |
| `## Tickets` | the person's tickets and the dependencies the person named are the work; when the person gave only a destination, tickets are cut from its **Done when** with the four-part frame; each ticket is on the board as step 4 says | `the dependencies the person named` |
| `## The path estimate` | before any item holds a ticket, the Lead estimates the paths it will change from its text and the code: one comment on the ticket, scanned first, first line exactly `<!-- factory:paths v1 -->`, then a `Paths:` block in the contract grammar, checked with `paths.sh list` (exit 0) before posting; a changed estimate is a new comment and the newest counts; the estimate is judgement, the bundling is the integrator's | `<!-- factory:paths v1 -->` |
| `## The snapshot` | at every integrator event of a direct run the snapshot also carries `tickets` (every open ticket of the run and each Done ticket a dependency names, in priority order; `status`, `depends_on`, `item` once an item holds it, `estimate` = the newest estimate comment saved to a scratch file), and each item's `build_started` (true from its first developer role task) and `started` (its ledger's `started:`), its contracts read from its own worktree; the script's header gives the shape | `"build_started"` |
| `## The bundle lines` | they come first in the plan; act on each before any start, merge or pause line of the items it names. `item <id>`: start the item as step 5 does with `<id>` as its number (worktree, lead state, ledger, role tasks and record on ticket `#<id>`), its lead state lists its tickets (`- tickets: #<id>, #<t>`), every other ticket gets one comment `Built in item #<id>.` and its card follows the item's card, every brief names every ticket. `join <id>`: add the tickets the same way; when the item's contracts exist, brief its architect again with the joined tickets before its next build role. `merge-items <x> <y>`: `<y>`'s running roles finish the step in hand and no further role starts for it; its tickets join `<x>`; its contracts and requirement, read from its worktree, are inputs to `<x>`'s next product-owner or architect task, which writes them under `<x>`'s number; `<y>`'s ledger rows are copied into `<x>`'s ledger as section 5.1 says (origin in `What` and `Notes`, `Held item` `yes` or `no` for the merged item, new W ids); the `in flight:` line drops `<y>`; ticket `#<y>` gets the comment `Merged into item #<x>.`; `<y>`'s worktree and branch go with `<x>`'s clean-up after `<x>`'s merge. `wait`: a ticket stays `Ready` without an item; an item not started stays `Ready`; an item in flight takes the pause of a new overlap (needs-you comment `Cause: resurvey pause`, `Waiting on you`, running roles finish the step in hand) | `Merged into item #<x>.` |
| `## A late overlap` | the architect's contracts join the item's estimates as its list; at the path comparison after the architect's result, the integrator's plan runs before the start gate and its `merge-items` or `wait` line decides; in a direct run this governs where the run skill's *When the list is compared* says otherwise (the list exists before the architect stage; a new overlap merges the two items when neither build has started, and otherwise the later item waits) | `neither build has started` |
| `## Closing an item` | every ticket of the item closes with it: after the merge each other ticket is closed with the comment `Merged with item #<id>.` and its card set `Done`; QA's check of the diff against the list reads `contracts/<id>-*.md` as for any item | `Merged with item #<id>.` |

What a reader can observe: the seven headings in this order (`grep -n '^## '`), the seven key phrases once each, and T1. The copy rule of section 5.1 sits inside `## The bundle lines` (no eighth heading) and carries one more key phrase, `from item #<y>: `.

### 5.1 Copying a merged item's ledger (merge-items)

After a merge `<y>` is no longer an item of the run (the `in flight:` line drops it and `closed in this run` never names it), so `run-timing.sh` reads no ledger of `<y>` (one passed with `--ledger` exits 2: not an item of this run), and the A3's `waste` line reads only the ledgers of `closed in this run`. Every wait, task and touch of `<y>` therefore lives on only in `<x>`'s ledger, and each copied row must be in the grammar its readers parse. `items.md` states, in the Lead's words:

1. **Waits first**, in `<y>`'s table order, each with `ledger.sh add-wait` on `<x>`'s ledger: `Kind`, `Agent`, `Start`, `End` unchanged; `What` is `from item #<y>: <y's What>`; `Held item` is `yes` or `no` (never an item number or any other word: `run-timing.sh` and measure 1 count a wait only when the cell is `yes`, and skip every other value silently). `ledger.sh` gives each row the next `W<n>` of `<x>`; the Lead notes which new id each `<y>` id became.
2. **`Held item` is judged for the merged item**, by `hansei.md`'s existing rule (*`Held item`*: `yes` when no role agent of the item worked during the wait), where the item is now `<x>` and `<y>` together: a copied wait is `yes` only when no role agent of `<x>` or `<y>` worked during it, and `no` otherwise. A wait that changes inside its interval is two rows (the existing split rule). The same judgement applies to `<x>`'s own Waits rows from `<y>`'s `started:` to the merge: a row that was `yes` while a role agent of `<y>` worked is set to `no` (or split) by a hand edit, checked with `ledger.sh check <before> <after>` before posting. Why: before the merge a minute was blocked only when both items held (`run-timing.sh`, "every item in flight"); after it, one ledger stands for both, so a wait that held one item while the other worked must not count, or the adjusted time shrinks by minutes in which an agent worked.
3. **Then the Tasks rows**, in `<y>`'s table order, with `ledger.sh add-task`: every cell unchanged except `Waits`, which names the new ids of step 1 (`-` stays `-`; a split wait names both rows), and `Notes`, which becomes `from item #<y>: <y's Notes>`, or `from item #<y>` when it was `-`.
4. **Then the Person's touches rows** with `ledger.sh add-touch`: `Time` and `Kind` unchanged, `What` `from item #<y>: <y's What>`. `<y>` has no `approval` row (no build started), so `<x>`'s in-flight window is unchanged.
5. A row `<y>` gets after the merge (a running role finishing the step in hand) is written to `<x>`'s ledger in the same form, never to `<y>`'s.
6. Each copied cell is passed to `ledger.sh` as one argument in single quotes, a `'` inside written `'\''`; a cell already holds no `|` and no newline (`ledger.sh` refuses them, exit 2).

The `from item #<y>: ` prefix keeps a `waste: <type>` token in `What` or `Notes` readable (`a3.md`, *What is counted*: a token anywhere in the cell). `ledger.sh` dedupes waits and touches on every cell but the id, so the prefix also keeps a copied row distinct from a row of `<x>` with the same text.

**Scenario for QA** (example B's items; all times 2026-12-01, UTC; QA writes the run section and the two ledgers in the form of its existing `run-timing.sh` fixtures):

| What | Item 101 (`x`, started 09:00) | Item 103 (`y`, started 09:05) |
|---|---|---|
| role tasks (sub-issue open to closed) | #110 product-owner 09:00–09:40; #111 architect 10:05–10:45 | #120 architect 09:05–10:00 |
| own waits | W1 person 09:30–09:40, `yes`, `decision card on #101: export format` (on #110) | W1 person 09:20–09:30, `yes`, `decision card on #103: retention`; W2 limits 09:50–10:00, `yes`, `architect failed: session limit, resumed at reset` (both on #120) |

`merge-items 101 103` at 10:00. Who worked: 09:20–09:30 #110 worked (101 had no wait); 09:30–09:40 #120 worked (103 had no wait); 09:50–10:00 nobody (#110 closed, #111 not yet created, #120 at its limit). So 101's Waits after the copy are:

| Id | Kind | Agent | Start (UTC) | End (UTC) | Held item | What |
|---|---|---|---|---|---|---|
| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | no | decision card on #101: export format |
| W2 | person | - | 2026-12-01T09:20Z | 2026-12-01T09:30Z | no | from item #103: decision card on #103: retention |
| W3 | limits | `<agent of #120>` | 2026-12-01T09:50Z | 2026-12-01T10:00Z | yes | from item #103: architect failed: session limit, resumed at reset |

and the copied task is the Tasks row of #120 with `Waits` `W2, W3` and `Notes` `from item #103` (it had `-`). Run section: `started:` 09:00, `closed in this run: #101`, `in flight: none`, an empty Run waits table; 101's Person's touches end with `approval` at 11:30; close 12:00. `run-timing.sh line --ledger <101's ledger>` prints `- run timing: raw 3h00m; adjusted 2h50m; blocked: person 0m, limits 10m, stalled 0m, interrupted 0m`, exit 0. The wrong forms it tells apart: the copied W3 dropped (a `Held item` naming `103`, the form of round 1): adjusted `3h00m` and limits `0m`; copied W2 left `yes`: adjusted `2h40m` with person `10m`; 101's W1 not re-judged: adjusted `2h40m` with person `10m`. This is a hand computation from `run-timing.sh`'s stated rule, **unverified by a run** (my shell runs no script): QA replays it. `run-timing.sh` reads no field stamped per call, so a second run of the same files gives the same line.

## 6. plan-check.sh: the item field names (T5)

The two pairs: `expected slices` / `expected items` and `first slice leaves out` / `first item leaves out`.

- Each field of a pair is present when either of its two names has a non-empty value, in either route.
- A plan with neither name of a pair fails `missing: <name>`, where `<name>` is the item name when the plan's `route` is `direct` and the slice name otherwise. The field order of the check is unchanged (`route` is checked first, so `missing: route` still comes before these).
- A plan with both names of a pair fails `<item name>: the plan has both <slice name> and <item name>; keep one` (exit 1), at that field's place in the order.
- The leave-out line, after `plan ok`: `tell the person in the stage summary: the first item leaves out: <list>` when the plan used `first item leaves out`, today's `… the first slice leaves out: <list>` when it used the slice name; nothing for `none`.
- The `--release` path of a crossed plan and `plan-check.sh release` do not change (they read neither field).
- The header (lines 4 to 6 and 13 to 14) says both names.

Worked example: the plan of `test_slice4_size.sh` (route `direct`) with its last two lines written `- expected items: 1. the shell and the first page; 2. the content pages` and `- first item leaves out: the wiki structure of the approved ADR` prints `plan ok`, then `tell the person in the stage summary: the first item leaves out: the wiki structure of the approved ADR`, exit 0. The same plan without `expected items` (and without `expected slices`): `missing: expected items`, exit 1. With both `expected items` and `expected slices`: `expected items: the plan has both expected slices and expected items; keep one`, exit 1. The unchanged plan (slice names, route `direct`): today's output, exit 0.

## 7. ADR 0028 and the glossary (T7)

- ADR 0028: `status: accepted`, and a `## Consequences` section after *Considered options* that records what this slice built and the two-way choices of [349-bundling](349-bundling.md) section 8 and section 9 here, in prose, with the deferrals of section 8 and their triggers. Its *Decision* and *Considered options* do not change. The ADRs it amends already say so in their status lines (0007, 0016, 0017).
- `CONTEXT.md`: one new term, **Late overlap**, after **Path list**: an overlap between two items that an architect's contract shows and the estimates missed; the integrator merges the two items when neither build has started, and otherwise the later item waits ([0028]). **Path list** gains "(a shared entry alone does not bundle them)" after "Tickets whose lists overlap form one item" ([349-bundling](349-bundling.md) section 2). **Item**, **Slice** and **Integrator** already state ADR 0028 (PR #341) and do not change.

## 8. Deferred (two-way doors, each with its trigger)

| # | What keeps the word `slice` in a direct run | Why not here | Trigger |
|---|---|---|---|
| D1 | the router's shared text: step 4's heading and its board line (`Kind` slice), step 5, *The integrator* (`slice ready`), *The board*, *Role tasks* (`slice ticket`), *Parallel slices* | pinned word for word or line for line (`test_run_split.sh` f, h1, A with its caps full); the router is rewritten by the next slice | slice #350 (ADR 0029) changes the router: its contract takes the shared words with it. The lead records this trigger on #350. |
| D2 | machine names: the snapshot key `slices`, `start-gate.sh --slice` and `--event slice-ready`, the board's `Kind` value `slice`, the integrator's reason `no overlap with a slice in flight or an earlier start`, the `measure … slices` lines, the flow table row `More than 3 expected slices` | parsed by scripts, tests and every project's board and table; a rename is a migration, not a text change | the first change to the board's `Kind` options (a setup migration), or #350, whichever comes first |
| D3 | run-parallel.md *When the list is compared* ("A slice's list exists only after the architect stage", "a new overlap pauses the slice that started **later**") | a 3.0.0 line of proof A, whose allowed-missing list (18) is full; the sentence stays true in the map route, and items.md governs in a direct run | the slice that drops proof A (#343's recommendation), or #350 if it edits run-parallel.md |

## 9. Two-way decisions taken here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| Scope of "a direct run's texts" | the texts read only in a direct run or added for it (section 2) | every text a direct run reads: needs the router rewrite the brief leaves to #350 | the next slice |
| Where the procedure lives | a new `references/items.md`, one pointer in run-route.md | run-route.md or run-parallel.md: the Light walk has 703 bytes left and run-parallel.md's proof-A caps are full | an hour |
| Plan field names | an item pair beside the slice pair, read in either route; the missing message follows the route | required by route: every direct plan fixture and every resumed direct plan would fail | an hour |
| The person's wish against a rule | one sentence in *Who is asked* | a router line: no free line in the router's pinned sections, and the Lead reads *Who is asked* at every sizing | an hour |
| A merged item's ledger | copy `<y>`'s Waits, Tasks and touches into `<x>`'s ledger, origin in `What` and `Notes`, `Held item` judged for the merged item (`<x>`'s own rows too) (section 5.1) | keep `<y>`'s `Held item` as it was: a wait that held `<y>` while `<x>` worked would count as blocked (round 2 of this contract) | an hour |
| Late overlap, map route | unchanged (0016's pause) | merge slices: decision 1 builds each slice as one item | n/a |
