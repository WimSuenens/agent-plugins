# Contract 350 — The router's shared text speaks of items, and a direct run's card is an `item`

Slice [#350](https://github.com/WimSuenens/agent-plugins/issues/350) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Takes the deferrals D1 and D2 of [349-direct-route](349-direct-route.md) section 8 (the scope comment on #350) under [ADR 0028](../docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md) decision 5 · Sister contracts [350-item-band](350-item-band.md), [350-merge-gate](350-merge-gate.md) and [350-release](350-release.md)

## Paths

Paths:
- plugins/factory/skills/run/SKILL.md
- plugins/factory/scripts/board.sh
- plugins/factory/skills/setup-factory-skill/SKILL.md
- plugins/factory/skills/setup-factory-skill/assets/factory.md
- tests/factory/test_item_band_350.sh
- tests/factory/fixtures/items350/
- contracts/350-router-items.md
shared: none

The plugin files are the developer's; the test QA's; this contract the architect's.

## 1. Seams

| Seam | Where | What QA observes |
|---|---|---|
| R1 the router's shared text | `skills/run/SKILL.md`: step 4's heading and board line, step 5, *The integrator*, *The board*, *Role tasks*, *Parallel slices* | the exact lines of section 3; in these places no `slice` except the kept names of section 3.7 |
| R2 the board's `Kind` | `board.sh` (field creation, the History view's filter), setup skill steps 7 and 8, the setup asset's `Kind` table | section 4 |
| R3 the deferrals | ADR 0029's Consequences ([350-item-band](350-item-band.md) section 10) | section 6, each with its trigger |

## 2. The `Kind` option `item` is a two-way door (the brief's question)

Adding the option `item` to the board's `Kind` field is a setup migration, and it is a **two-way door**, so no question goes to the lead:

- **Additive, with a fallback.** A new board gets the option from `board.sh`; an existing board keeps working without it: a direct run's ticket is set to `slice` there, as an idea stayed off a board without the `idea` option (setup step 8 since 2.5.0, the same path). No project is forced to migrate, and no run stops on a missing option.
- **Nothing parses it.** No script, record, marker or measure reads a card's `Kind` value; only the History view's filter names it, and the view is the person's to edit.
- **The undo is an ordinary change.** Stop setting `item` (one router line, one `board.sh` argument), set the few `item` cards back to `slice` (a card's kind is derivable from its ticket: a direct run's ticket or a map's child), and drop the option. Nothing recorded is lost.

The three ADR criteria do not all hold (it is easy to reverse and not surprising beside the `idea` precedent), so it is not an ADR. The renames ADR 0028 called a migration (the snapshot key `slices`, the start gate's `--slice` and `slice-ready`, the integrator's reasons and measure lines, the flow table row) stay deferred (section 6): they are machine names, and D2's comment allows them to stay internal.

## 3. The router (R1)

Every edit below replaces text in place; old → new is exact. Lines are those of the router at `c40138a`.

**3.1 Step 4**

- Line 168: `## 4. Cut the next slice` → `## 4. The next item`.
- Line 178: `Add the new ticket to the board now: `Kind` slice, `Factory status` `Ready`. A slice may be cut while another is in flight;` → `Add the new ticket to the board now: `Kind` (*The board*), `Factory status` `Ready`. An item may be added while another is in flight;` (the rest of the line is unchanged).
- Line 180: `**Done when** one slice ticket with a complete frame (Question, Behaviour, Under test, Deliberately faked) is the item and is on the board.` → `**Done when** every ticket of the next item has a complete frame (Question, Behaviour, Under test, Deliberately faked) and is on the board.`
- Lines 170 to 176 do not change: they are the map route's own text (the beachhead) and the direct route's pointer.

**3.2 Step 5**

- Line 184: `the slice stays `Ready`` → `the item stays `Ready``; `There is no count of slices in flight to check.` → `There is no count of items in flight to check.` The command (`--slice <id> --event slice-ready|pr-opened`) does not change.
- Line 185: `1. The ticket is on the board with `Kind` slice (added when it was cut).` → `1. The ticket is on the board with its `Kind` (added in step 4).`
- Line 188: `the ADR number assigned to this slice` → `the ADR number assigned to this item`; `the board holds the slice's status` → `the board holds the item's status`.
- Line 190: `whether this slice's CI proof needs a fix from another slice in flight; when it does, give it `depends_on` on that slice` → `whether this item's CI proof needs a fix from another item in flight; when it does, give it `depends_on` on that item`.
- Line 194: `take the role path and the test depth from the plan (` → `take the role path and the test depth from the item's plan (`; `(*Role path and test depth*, *UI self-review*)` → `(*Role path and test depth*, *Item band*, *UI self-review*)`. This is the way into [350-item-band](350-item-band.md) section 6 at every item start.
- Line 198: `a role's first task in a new slice gets a fresh agent` → `a role's first task in a new item gets a fresh agent`.

**3.3 *The integrator***

- Line 70: `which slices start` → `which items start`.
- Line 74: `the worktree of each approved slice` → `the worktree of each approved item`; `for each slice in turn` → `for each item in turn`; `each slice is approved by the person or has passed the gate` → `each item is approved by the person or has passed the gate`.
- Line 72 does not change: `slice ready` is the event's name, the machine name `slice-ready` of `start-gate.sh` (section 6, D2).

**3.4 *The board***

- Line 346: `` `map`, `slice`, `role task`, `frontier ticket`, `idea` `` → `` `map`, `slice`, `item`, `role task`, `frontier ticket`, `idea` ``.
- Line 350: after `a tracker issue labelled `idea` is `idea`.` insert ` A direct run's ticket is `item` (`slice` on an older board); `item` below means either.` The rest of the line does not change.
- Lines 364 to 371: the `Card` cell `slice` → `item` in all eight rows; row 364's event `it is cut and may start (step 4)` → `it may start (step 4)`; row 370's event `you stop work on the slice for an andon` → `you stop work on the item for an andon`.
- Line 380: `(the slice, the frontier ticket or the map;` → `(the item, the frontier ticket or the map;`.

**3.5 *Role tasks***

- Line 406, the `parent` row: `the slice ticket for an item;` → `the item's ticket for an item;`.
- Line 415: `keep the slice `Running`` → `keep the item `Running``.
- Line 421: `a `Waiting on you` slice` → `a `Waiting on you` item`.
- Line 444: `counting the slice's rework tasks from 1` → `counting the item's rework tasks from 1`.
- Line 399 does not change. A light item's role tasks are file tasks; `references/item-band.md` says so and governs where *Role tasks* says otherwise ([350-item-band](350-item-band.md) section 5), and the Lead reaches it through step 5's line 194 before any role task of the item is created. (No line is added here: the Light walk has about 205 bytes left, section 5.)

**3.6 *Parallel slices***

- Line 460: `when another slice could start (the start gate)` → `when another item could start (the start gate)`. The heading stays (section 6, D5).

**3.7 What QA checks.** Over the lines of 3.1 to 3.6 after the edit (line 168, 178, 180, 184, 185, 188, 190, 194, 198, 70, 74, 346, 350, 364 to 371, 380, 406, 415, 421, 444, 460), `grep -ci 'slice'` counts only these kept names: `--slice <id> --event slice-ready` (184), `` `slice` `` in the `Kind` row and sentence (346, 350: the map route's option and `wayfinder:slice`), and the heading's name `*Parallel slices*` (178, 184, and 460's pointer `(*Parallel slices*: …)`). Step 8.1 changes as [350-merge-gate](350-merge-gate.md) section 3 says. Nothing else in the router changes: no heading but step 4's (`h1`), no line of step 6, step 7, *The run cycle*, *Scan before posting*, *Role knowledge* or *Context*.

## 4. The board's `Kind` (R2)

- `board.sh`, `create_fields`: the `Kind` options become `map,slice,item,role task,frontier ticket,idea` (in that order). `view_filter` for `History`: `is:closed kind:slice,item,"role task"`. No other line of `board.sh` changes: `finish` already writes the `Kind` table from the field's options, so a board with `item` gets its row and id.
- `assets/factory.md`, the `Kind` table: a row `| item | |` after `| slice | |`.
- Setup skill, step 7's first paragraph: `the `Kind` (map, slice, role task, frontier ticket, idea)` → `the `Kind` (map, slice, item, role task, frontier ticket, idea)`. Step 7.5: `` `History`: `is:closed kind:slice,"role task"` `` → `` `History`: `is:closed kind:slice,item,"role task"` ``.
- Setup skill, step 8, exactly:

  ```
  8. **The `idea` and `item` kinds.** A new board gets the `Kind` options `map`, `slice`, `item`, `role task`, `frontier ticket` and `idea`. A board made before 2.5.0 has no `idea` option, and an older board may have no `item` option: for each one missing, ask the person to open the project's settings, add the option to the `Kind` field by hand, and then run `board.sh finish ... --views-confirmed` again so that the `Kind` table of `docs/agents/factory.md` gets its id; for `item`, also ask them to add `item` to the History view's filter (`is:closed kind:slice,item,"role task"`). Until then ideas are triaged from the tracker and stay off the board, and a direct run's ticket is set to `slice`; nothing else waits on it.
  ```

Worked example (the fake `gh` of `test_board_script.sh`): `board.sh apply … --yes` on an empty project creates `Kind` with the options `["map","slice","item","role task","frontier ticket","idea"]`, requests the History view with the filter `is:closed kind:slice,item,"role task"` and prints `view: History: requested; open it once and confirm it shows the filter is:closed kind:slice,item,"role task"`; `finish` writes a `Kind` table of six rows. The fake records no field stamped per call that these checks compare. Derived by hand, **unverified by a run**.

This repository's own board gets the option when the person adds it (setup step 8) after the release; until then its direct runs set `slice`, as the fallback says. That is the person's setup step, not a change in this slice.

## 5. Byte budget of the router

The router is in the Light walk of `test_slice4_text.sh` (router + `run-route.md` + the six start and item references < 129,587 bytes, the 3.1.0 sum). At `c40138a` the sum is 129,382 (git object sizes: router 67,842, `run-route.md` 10,935, the six references 50,605), so about **205 bytes** are left; this slice changes neither `run-route.md` nor the six references. Round 1's text, built exactly by QA on a scratch copy, grew the router by 213 bytes (67,842 to 68,055): the edits of this section 3 +77 (line 350 +88, line 194 +20, line 178 +10, line 346 +8, the words `slice` → `item` −49) and step 8.1 with the line before it +136. Round 2 cuts only step 8.1's text ([350-merge-gate](350-merge-gate.md) section 3.4: +52), so the router grows by about **+129 bytes** (77 measured by QA + 52 by my hand count): within the lead's ceiling of **150 bytes** and 76 below the Light walk's 205. The lines of this section 3 do not change in round 2. **Unverified**: QA measures the router with `wc -c` after the build; when it grows by more than 150 bytes, the developer or QA stops and asks (a question to the lead naming this section) rather than shortening a pinned phrase. The run-size cap (`test_slice3_table.sh`, router plus every `run-*.md` ≤ 165,000, 164,179 now) takes this plus `run-roles.md`'s growth ([350-item-band](350-item-band.md) section 6, about 380 bytes, and [350-merge-gate](350-merge-gate.md) section 4, about 150): about 659 of the 821 left (unverified). The router stays far below 70,000.

## 6. Deferred (two-way doors, each with its trigger)

| # | What keeps the word `slice` | Why not here | Trigger |
|---|---|---|---|
| D2 | machine names: the snapshot key `slices`, `start-gate.sh --slice` and `--event slice-ready` (and the event name *slice ready* in the router, `run-parallel.md`, `integrator.md` and `start-gate.sh`), the integrator's reasons and `measure … slices` lines, the flow table row `More than 3 expected slices` | parsed by scripts, tests and every project's table; D2's comment lets script names stay internal; the person does not see them | the slice that renames a machine name for another reason, or the person asking to see no `slice` in the Lead's own text |
| D3 | `run-parallel.md`, the whole reference (its title, `## Parallel slices`, *When the list is compared*) | this slice does not edit it; it is in the Light walk with no room, and `test_parallel.sh` pins most of its sentences; `items.md` and `item-band.md` govern a direct run and a light item | the slice that replaces the word-for-word pins (#343's recommendation), or the first slice that edits `run-parallel.md` |
| D4 | the router's other shared lines: the opening (lines 21, 25, 27), step 0 (37, 48), *The run cycle* (52 to 60), step 3 (156), step 6 (210 to 283, fence F3), step 8.1 (328, 332, fence F1) | not in D1's list; *The run cycle* and step 6 are pinned word for word, and the fenced steps change only where a rule changes | the slice that replaces the word-for-word pins (#343's recommendation) |
| D5 | the heading `## Parallel slices` of the router and of `run-parallel.md`, and the italic citations of it (router lines 25, 178, 184, 229; `run-close-item.md` line 12; `run-interruptions.md` line 13) | a heading rename moves every citation, one of them in step 6 (fence F3) | with D3 |
| D6 | `run-route.md`'s shared lines (*Sizing* "the next slice", *The plan* "(a slice: on the slice ticket)", *Who is asked*, *Before the first slice is built*) | in the Light walk with no room; `item-band.md` states the item's plan | with D3 |

## 7. Two-way decisions taken here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| D2, the board's `Kind` | a new option `item` for a direct run's ticket, `slice` kept for the map route and as the fallback | `slice` only in the map route and no kind in a direct run: the History view would lose those cards; a rename of `slice` to `item`: every existing board migrates and the map route's word goes | an hour, plus the person's own board edit |
| The kind's name | `item` (the scope comment's word, ADR 0028's unit) | `ticket`: the person's word, but a role task is a ticket too | an hour |
| The event name *slice ready* | kept, as a machine name | renamed in the router only: the router would disagree with `run-parallel.md`, `integrator.md` and `start-gate.sh` | an hour |
| A light-item pointer in *Role tasks* | none; step 5 leads to `item-band.md`, which governs | a pointer line: about 90 bytes of the Light walk's 205 | an hour |
| Scope of D1 | the six places the scope comment names | every `slice` of the router: moves the pins of step 6 (F3) and *The run cycle* too | the next slice |
