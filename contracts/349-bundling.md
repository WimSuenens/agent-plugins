# Contract 349 — Bundling: the integrator's plan bundles tickets into items by path overlap

Slice [#349](https://github.com/WimSuenens/agent-plugins/issues/349) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0028](../docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md) decisions 2 and 3 · Extends [112-integrator](112-integrator.md) section 2 · Sister contracts [349-direct-route](349-direct-route.md) (the run texts and the plan fields) and [349-release](349-release.md) (version, stale texts, pins, guards, criteria map)

## Paths

Paths:
- plugins/factory/scripts/integrator.sh
- plugins/factory/agents/integrator.md
- tests/factory/test_items_349.sh
- tests/factory/fixtures/items349/
- contracts/349-bundling.md
shared: none

`integrator.sh` and the agent file are the developer's; the test and its fixtures QA's (the names are this contract's choice; QA may rename them and tell the lead, who re-runs the path comparison). The slice's list is the union of the three `349-*` blocks.

## 1. Seams

| Seam | Where | What QA observes |
|---|---|---|
| S1 the snapshot | the JSON file `integrator.sh plan <board.json>` reads | the new optional keys of section 2 |
| S2 the bundle lines | stdout of `integrator.sh plan`, before its `merge` lines | the lines of section 3, byte for byte |
| S3 the start section with tickets | the existing `merge`, `order`, `advise`, `start`, `pause` lines | section 4: an item's list and dependencies come from its tickets too |
| S4 the refusals | exit code and one stderr line | section 5 |
| S5 the agent text | `plugins/factory/agents/integrator.md`, sections *Input* and *Plan* | section 6 |

No new command and no new script: bundling is part of `integrator.sh plan`, so the protocol's *Shell* line for the integrator ("run `scripts/integrator.sh plan` on a board snapshot", fence F6) stays true word for word. A snapshot **without** a `tickets` key gives today's plan byte for byte (every existing fixture of `test_integrator.sh`, `test_maintenance.sh`, `test_lite_skip.sh`, `test_slice4_run.sh` and `test_slice6_scripts.sh`); that is the map route, where each slice is one item and nothing is bundled.

## 2. The snapshot (S1)

Today's shape (`{"now", "slices": [...]}`, the header of `integrator.sh`) stays. Two additions, both optional:

- **`slices[]`** (an item; in a map run a slice) gains `"build_started": true` (the item's Build stage has started: its first developer role task exists; default `false`; `"merge_ready": true` counts as started) and `"started"` (the item's `started:` copied from its ledger; may be left out). `started` is read in two forms: the **minute form** `YYYY-MM-DDTHH:MMZ`, which the ledger writes (`2026-12-01T09:00Z`), and the **seconds form** `YYYY-MM-DDTHH:MM:SSZ` (`2026-12-01T09:00:00Z`). The minute form is read as that minute's `:00` second, so the two forms compare with each other. When the snapshot has a `tickets` key, a `started` that is absent or `null` is left out, and any other value (a fraction of a second, an offset, a date alone, a number, an empty string) is refused (section 5), never read as "no time". A silent fallback to board order would merge the earlier-started item into the later one. Without a `tickets` key, `started` is not read, as today.
- **`"tickets": [<ticket>, ...]`**, in the priority order of the Lead and the person. A ticket: `"id"` (required; `[A-Za-z0-9_-]+` after `tostring`), `"status"` (required; a board status, as for a slice), `"estimate"` (a file holding a `Paths:` block in the contract grammar: the Lead's estimated path list, the newest estimate comment of the ticket saved to a file, [349-direct-route](349-direct-route.md) section 4), `"depends_on"` (ticket ids), `"item"` (the id of the `slices` entry whose item holds the ticket, once that item exists).

Terms used below:

- **Free ticket**: a ticket with status `Ready` and no `item`. Only free tickets are bundled. A ticket in `Backlog`, or with another status and no `item`, takes no part and gets no line.
- **Live item**: a `slices` entry whose status is not `Done`. Its **list** is the union of the `Paths:` blocks of its `contracts` files and of the `estimate` files of every ticket whose `item` names it. A live item with no such file has no list and takes no part in sections 3.1 and 3.2. A list is **unreadable** when one of its files is unreadable or `paths.sh list` refuses it (exit 2 or 3).
- **Start order** of live items: by `started`, earliest first; an item without `started` comes after every item with one; equal or missing times keep the `slices` order.
- **Overlap** of two file sets A and B is `bash paths.sh overlap <A> -- <B>`, the one definition (run-parallel, *Overlap*), with A the ticket's or the later item's files. Its answer after `overlap: yes ` is written `<pair>` below (`<p> <q>`, or `shared <s>`). A **bundling overlap** is one whose answer is not `overlap: yes shared …`: path against path, or a path against the other list's shared entry (rules 1 and 3). A **shared-only overlap** is `overlap: yes shared <s>` (rule 2: both lists name the same shared entry). `paths.sh` reports rule 2 only when rules 1 and 3 find nothing, so the two never mix in one answer.

A shared-only overlap never bundles: a shared entry is a file the merge train resolves (the release hook's files, `CONTEXT.md`, `adr-number`), and bundling on it would put every ticket that touches the changelog into one item. Two items that share only such an entry stay two items, and the start section (section 4) keeps them one after the other, as [ADR 0016](../docs/adr/0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md) does today.

## 3. The bundle lines (S2)

Printed only when the snapshot has a `tickets` key (an empty array prints none), **before** the first `merge` line, in this order: 3.1, then 3.2, then the `join` lines, then the `item` lines.

### 3.1 A late overlap between two live items

Take the live items with a readable list in start order. For each item `y`, compare its list with each earlier item `x` in start order (an item already merged away in this step is skipped; a survivor's list includes what merged into it). The first `x` with a bundling overlap decides; when there is none, the first `x` with a shared-only overlap; `y` gets one line, or none when it overlaps no earlier item:

| Overlap of `y` with `x` | Line | Effect inside this plan |
|---|---|---|
| bundling, and neither build has started | `merge-items <x> <y> -- overlaps on <pair>` | `y` merges into `x`: `x`'s list is now the union, later comparisons use it |
| bundling, and either build has started | `wait <y> -- overlaps <x> on <pair> (a build has started)` | none: both stay |
| shared-only | `wait <y> -- overlaps <x> on <s> (a shared entry)` | none |

A live item whose list is unreadable gets `wait <i> -- its path list is unreadable` (in start order, among these lines) and takes no part.

### 3.2 Free tickets

Take the free tickets in snapshot order. For each ticket `t`, one of these, the first that holds:

1. no `estimate` → `wait <t> -- no path estimate yet`;
2. its estimate is unreadable → `wait <t> -- its path estimate is unreadable`;
3. some live item has an unreadable list → `wait <t> -- item <i> has an unreadable path list` (the first such item in start order);
4. a bundling overlap with a live item whose build has started → `wait <t> -- overlaps <i> on <pair> (its build has started)` (the first such item in start order);
5. otherwise let **S** be the live items whose build has not started and the new bundles made so far in this step that `t` has a bundling overlap with:
   - S empty: `t` starts a new bundle;
   - S not empty: `t` joins the first member of S (live items first, in start order, then bundles, in the order they were made). Every other member of S merges into that first member as well: a live item prints `merge-items <first> <other> -- through ticket <t>` here; a bundle's tickets move silently.

A waiting ticket is not bundled in this plan; it is compared again at the next call. Then:

- **`join <i>: <t> [<t> …]`**: one line per live item that free tickets joined, items in start order, tickets in snapshot order. (A live item `x` that absorbed another by `merge-items` lists only tickets that joined it in 3.2.)
- **`item <id>: <t> [<t> …]`**: one line per new bundle; its tickets in snapshot order; `<id>` is its first ticket in snapshot order, the number the new item will carry. The lines come **dependencies first**: a bundle whose ticket depends on a ticket of another new bundle comes after that bundle; a cycle keeps snapshot order for the rest (the rule of today's `deps_first`). Dependencies on anything else do not reorder `item` lines; section 4 applies them once the item exists.

The bundle lines are a proposal the Lead acts on ([349-direct-route](349-direct-route.md) section 5); the next snapshot shows the result, and a plan computed from it prints no line for work already done (a ticket that has an `item` is not free; two merged items are one entry).

## 4. The start section with tickets (S3)

When the snapshot has a `tickets` key, three things differ from today; without it nothing differs.

1. **An item's list** is its list as defined in section 2 (contracts and its tickets' estimates), both for the Ready item being started and for every item that holds paths. So an item can start on its estimates before its architect stage; `no path list yet (the architect stage is not done)` stays the reason when an item has no list at all.
2. **An item's dependencies** are its own `depends_on` plus the `depends_on` of its tickets, each mapped: a ticket held by an item becomes that item's id (dropped when it is the item itself); any other ticket stays its own id. A dependency is done when the `slices` entry with that id, or else the ticket with that id, has status `Done`; it is on the board when either exists. The merge block, `order:`, `advise:` and the `start`/`pause` lines all use these dependencies, with today's wording (`waits for <d> (dependency not done)`, `(dependency not on the board)`).
3. **A Ready item named on a `merge-items` line** gets `pause <id> -- item merge pending (merge-items <x> <y>)` in place of its `start` or `pause` line; it still holds its paths.

Measures are unchanged (they count `slices` entries).

## 5. Refusals (S4)

Exit 2 with one stderr line, nothing on stdout, for a snapshot whose `tickets` is present and not an array: the line is `integrator: <file>: tickets is not an array` (examples: `"tickets":{"id":"7"}`, `"tickets":null`; the line is the same for every such value and never echoes it). The same exit and output apply when `tickets` is an array and a ticket is malformed. The line names the place, never the value: `integrator: <file>: ticket <k> of <n>: <reason>`, where `<k>` counts from 1. Each ticket is checked in snapshot order, and for each ticket the reasons below are tried in this order; the first that holds is printed:

| # | The ticket has | `<reason>` |
|---|---|---|
| 1 | no `id`, or a `status` that is not a string (or is not an object) | `no id or status` |
| 2 | a line break or another control character (U+0000 to U+001F, or U+007F) in `status`, or in `estimate` or `item` as a string (`tostring`) | `a field holds a line break or a control character` |
| 3 | an `id` that does not match `[A-Za-z0-9_-]+` | `malformed id` |
| 4 | an `id` given twice | `id given twice` |
| 5 | an `item` that names no `slices` entry | `its item is not on the board` |
| 6 | as a free ticket, an `id` that is the id of a `slices` entry | `its id is an item's but it is not in that item` |
| 7 | a `depends_on` that is not an array, or an entry that does not match `[A-Za-z0-9_-]+` | `malformed dependency` |
| 8 | an `estimate` (as a string) that holds a space or one of the glob characters `*`, `?`, `[` | `malformed estimate` |

Rows 2 and 8 exist because the script joins a ticket's fields into one row with a separator and passes estimates to `paths.sh` unquoted. A line break or separator would split the row, and a space or glob character would be word-split or expanded against the current directory (security review L1 and L2 of #349). An estimate is a scratch file the Lead names, so it never needs either.

After the tickets, while `tickets` is present (after the `not an array` check), each `slices` entry's `started` is checked (section 2): present, not `null`, and in neither the minute nor the seconds form gives `integrator: <file>: item <k> of <n>: started is not a time`, where `<k>` counts `slices` entries from 1 and `<n>` is their number. The first such entry is named, and the value is never echoed. Today's refusals (usage, no `jq`, unreadable file, not a snapshot) are unchanged and come first.

The script stays stateless (no file written, no `mktemp`: `test_integrator.sh` `no-state-in-script`), bash 3.2, and reads no clock: the same snapshot gives the same output, from any directory. No field of the output is stamped per call (the only time it reads is the snapshot's `now`), so an equality check of two calls compares the whole output.

## 6. The agent text (S5)

`plugins/factory/agents/integrator.md` gains, in observable terms:

- *Input*: the snapshot may also hold the tickets with the Lead's path estimates and, per item, whether its build has started and when it started.
- *Plan*, a bullet before the `merge` bullet: when the snapshot holds tickets, the plan starts with the bundle lines (`merge-items`, `wait`, `join`, `item`): tickets whose estimated path lists overlap are one item; a late overlap merges two items when neither build has started, and otherwise the later item waits; a shared entry alone never bundles. Copy them unchanged, like every other line.

The integrator's description, its *Merge train*, *The run's release*, *Principles* and *Done* do not change. The script header (lines 2 to 25) documents S1 and S2 in the same style, keeping the two phrases `test_bundle_326.sh` pins (`(slices with merge_ready, dependencies first, else in priority order)`, `pause <id> -- waits for <d>`); a header example names no file the shipped-plugin word guard refuses ([349-release](349-release.md) section 5). The header's `started` entry (line 7, today `its ledger's started:, UTC ISO`) names both forms: `"started" (its ledger's started:, YYYY-MM-DDTHH:MMZ or YYYY-MM-DDTHH:MM:SSZ; any other value is refused when "tickets" is present)`. Its exit line names the new refusals as malformed tickets and items, by place.

`plugins/factory/scripts/start-gate.sh` passes the plan through unchanged, bundle lines included (it prints every plan line). Only its header line 10 changes, from `merge, order, advise, start, pause and measure lines, as integrator.sh prints them` to `the bundle lines (merge-items, wait, join, item) when the board has tickets, then the merge, order, advise, start, pause and measure lines, as integrator.sh prints them`. A gate on a Ready item named on a `merge-items` line reads `gate: stay <id> -- item merge pending (merge-items <x> <y>)` (the plan's `pause` reason, section 4.3). No script line of `start-gate.sh` changes.

## 7. Worked examples

Estimate and contract files hold one `Paths:` block each; `e<t>` is ticket `t`'s estimate, `c<i>` item `i`'s contract. `now` is `2026-12-01T10:00:00Z` in every snapshot. The plan lines after the bundle lines are given in full only for example A.

**A. Three tickets, two overlap (Under test 1).** `e101`: `a/`; `e102`: `a/x.md`; `e103`: `b/`; each `shared: none`.

```json
{"now":"2026-12-01T10:00:00Z","slices":[],"tickets":[
 {"id":"101","status":"Ready","estimate":"e101.md"},
 {"id":"102","status":"Ready","estimate":"e102.md"},
 {"id":"103","status":"Ready","estimate":"e103.md"}]}
```

```
item 101: 101 102
item 103: 103
order:
measure batch-size 0
measure in-flight 0
measure skipped 0 roles in 0 slices
measure rework skipped not captured
measure rework full not captured
```

Ticket 102 overlaps the bundle of 101 (`paths.sh overlap e102.md -- e101.md` answers `overlap: yes a/x.md a/`); 103 overlaps nothing. Run twice, and once from another directory: the same output.

**B. A late overlap before any build (Under test 2, first half).** Items 101 (tickets 101, 102) and 103 (ticket 103) are `Running`; their contracts `c101` (`a/`, `docs/x.md`) and `c103` (`b/`, `docs/x.md`) show `docs/x.md` in both.

```json
{"now":"2026-12-01T10:00:00Z","slices":[
 {"id":"101","status":"Running","started":"2026-12-01T09:00:00Z","contracts":["c101.md"]},
 {"id":"103","status":"Running","started":"2026-12-01T09:05:00Z","contracts":["c103.md"]}],
 "tickets":[
 {"id":"101","status":"Running","estimate":"e101.md","item":"101"},
 {"id":"102","status":"Running","estimate":"e102.md","item":"101"},
 {"id":"103","status":"Running","estimate":"e103.md","item":"103"}]}
```

First line: `merge-items 101 103 -- overlaps on docs/x.md docs/x.md` (103 started later: it merges into 101). The answer's pair is `paths.sh`'s first pair for `overlap <103's files> -- <101's files>`; QA takes it from `paths.sh` for the fixture it writes, the example's lists are chosen so only one pair exists.

**C. The same after a build started (Under test 2, second half).** As B, with `"build_started": true` on item 101: `wait 103 -- overlaps 101 on docs/x.md docs/x.md (a build has started)`. With `"build_started": true` on 103 instead, the same line: the later item waits whichever build started.

**D. A shared entry alone.** As B, but `c101` and `c103` list disjoint paths and both say `shared: CONTEXT.md`: `wait 103 -- overlaps 101 on CONTEXT.md (a shared entry)`. Two free tickets whose estimates share only `CONTEXT.md` give two `item` lines.

**E. Dependencies.** Free tickets 201 (`e201`: `c/`, `"depends_on":["202"]`) and 202 (`e202`: `d/`), in that order, no items: `item 202: 202`, then `item 201: 201`. Next call: `slices` lists `Ready` entries 201 then 202 (the priority order), neither with a `depends_on` of its own; tickets 201 and 202 carry `"item"` 201 and 202 and status `Ready`. The plan prints no bundle line, then `order: 202 201`, `advise: 202 before 201 -- 201 depends on 202`, `start 202 -- …` and `pause 201 -- waits for 202 (dependency not done)` (section 4.2: ticket 201's dependency maps to item 202).

**F. A ticket against a built item.** Only item 101 of C (`build_started`) and its tickets 101 and 102, plus free ticket 104 with `e104`: `docs/x.md`: `wait 104 -- overlaps 101 on docs/x.md docs/x.md (its build has started)`, and no `item` line for 104.

**G. A ticket that joins.** Item 101 `Running`, build not started, no contracts, ticket 101 (`e101`: `a/`) in it; free ticket 105 with `e105`: `a/y.md`: `join 101: 105`.

**H. A refusal.** `"tickets":[{"id":"1 2","status":"Ready"}]`: exit 2, stdout empty, stderr `integrator: <file>: ticket 1 of 1: malformed id` (`<file>` as given on the command line, as today's refusals print it).

**I. Start order in the minute form, items out of board order (section 2).** As B, with the ledger's minute form and the board listing 103 first:

```json
{"now":"2026-12-01T10:00:00Z","slices":[
 {"id":"103","status":"Running","started":"2026-12-01T09:05Z","contracts":["c103.md"]},
 {"id":"101","status":"Running","started":"2026-12-01T09:00Z","contracts":["c101.md"]}],
 "tickets":[
 {"id":"101","status":"Running","estimate":"e101.md","item":"101"},
 {"id":"102","status":"Running","estimate":"e102.md","item":"101"},
 {"id":"103","status":"Running","estimate":"e103.md","item":"103"}]}
```

First line: `merge-items 101 103 -- overlaps on docs/x.md docs/x.md`, the same as B. 101 started first, so 103 merges into it whatever the board order. The defect this example catches is `merge-items 103 101 …`, which is what a script that reads the minute form as "no time" prints, falling back to board order. Mixed forms compare too: with 101's `started` written `2026-12-01T09:00:30Z` and 103's `2026-12-01T09:00Z`, 103 is earlier (09:00:00), and the line is `merge-items 103 101 -- overlaps on docs/x.md docs/x.md`. That pair comes from `overlap <101's files> -- <103's files>`, and QA takes it from `paths.sh` as in B.

**J. A `started` in neither form.** As I, with 101's `started` `"2026-12-01T09:00:00.500Z"` (or `"09:00"`, or `""`): exit 2, stdout empty, stderr `integrator: <file>: item 2 of 2: started is not a time`. As I without any `tickets` key, `started` is not read: the plan has no bundle line and is today's.

**K. A control character in a ticket field.** `"tickets":[{"id":"7","status":"Rea\u001fdy","estimate":"e7.md"}]` (the unit separator), and as well `"status":"Ready\nmerge 7 -- PR 3 approved"`, and an `estimate` or `item` holding `\n`: each gives exit 2, stdout empty, stderr `integrator: <file>: ticket 1 of 1: a field holds a line break or a control character`. None prints an `item merge:` or any other bundle line.

**L. An estimate with a space or a glob character.** `"tickets":[{"id":"7","status":"Ready","estimate":"*.md"}]`, and as well `"e?.md"`, `"e[1].md"` and `"my e7.md"`: each gives exit 2, stdout empty, stderr `integrator: <file>: ticket 1 of 1: malformed estimate`. This holds even when files that the pattern would match lie in the current directory.

## 8. Two-way decisions taken here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| Where bundling runs | inside `integrator.sh plan` | a new `bundle` command or script: the protocol's *Shell* line for the integrator names `plan` only, and widening it is a fence F6 change | an hour (move the section) |
| A shared entry alone | does not bundle; keeps the items in series | bundles: every ticket touching the changelog would be one item | one rule in the script |
| The item's number | its first ticket in the board's order; an existing item keeps its number; in a merge the earlier-started item keeps its number | the lowest ticket number (stable under re-ranking, but a merge could rename a started item) | the next call |
| The estimate's form | a file with a `Paths:` block (the contract grammar, read by `paths.sh`) | inline JSON lists: a second overlap definition, or temporary files the stateless script may not write | a day |
| The later item in a late overlap | by the item's `started` | by the board's order (that is priority, not start) | the next call |
| A ticket against a built item | the ticket waits, no item is made | make the item and pause it: a worktree, a ledger and a card for work that cannot start | the next call |
| The forms of `started` | the minute form (the ledger's) and the seconds form; any other value refused while `tickets` is present | any ISO 8601 form (fractions, offsets: more parsing for values no Lead writes); reading a bad value as "no time" (a silent fallback to board order that merges the earlier item into the later one) | an hour |
| Control characters, odd estimates | refused by place (rows 2 and 8 of section 5) | `set -f` and quoting around the unquoted expansions: an estimate path with a space would still split the space-joined file lists | an hour |
| The same gaps in `slices` fields (`status`, `id`, contract paths) | deferred, unchanged from main. Trigger: the next change to how `integrator.sh` reads `slices` or contract paths, or a maintenance ticket from security's L1 and L2 | fixing them here: every existing fixture's snapshot is read through that code, and the slice does not change it | n/a |
| Map route | no `tickets` key, no bundling, no merge of slices | merging slices: ADR 0028 decision 1 builds each slice as one item | n/a |
