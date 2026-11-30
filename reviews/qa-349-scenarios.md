# QA proof — 349: tickets bundled into items by path overlap (ADR 0028)

Build verified: commit 8a928ee on `item/349`, in the item worktree (no other role ran in it during this task, as the brief says). It holds the architect's contracts and rework (54a2048), the developer's build (4050447 to c2fa643), the docs-writer's texts (c08c4c8) and QA's tests (39382a9, 8a928ee). Commits after it touch only review and result files. Nothing ran in a live factory session: every board, ticket, estimate, plan and ledger below is a fixture.

## P1 — run-log: the targeted test, the replay of 5.1 and the release checks

`bash tests/factory/test_items_349.sh`: 133 passed, 0 skipped, fail=0 (117 from the tests stage, 16 added in this task for 349-direct-route 5.1).

| Group | What the run showed |
|---|---|
| `a-*` (example A) | three tickets, 102 overlapping 101's estimate: `item 101: 101 102` and `item 103: 103`, then today's lines; the same board twice and from another directory gives the same bytes (shasum `288b68d5…` both runs in an independent probe) |
| `b-*`, `c-*` (examples B, C) | B, neither build started: `merge-items 101 103 -- overlaps on docs/x.md docs/x.md`; C, a build started on 101 or on 103: `wait 103 -- overlaps 101 on docs/x.md docs/x.md (a build has started)` (the later item waits whichever build started) |
| `d-*`, `e-*`, `f`, `g`, `i` to `n`, `w` | a shared entry alone gives `wait … (a shared entry)` and two items; dependencies order the item lines and map to item `depends_on`; a ticket against a built item waits; a ticket joins a live item; survivor union; merge-pending pause; start order |
| `refuse-*` | each bad snapshot (tickets not an array, an unreadable estimate, a bad estimate block, …): exit 2, empty stdout, one stderr line naming the place, never the value |
| `no-tickets-*`, `empty-*` | a snapshot without `tickets` (or an empty array) gives the ab0a955 integrator's plan byte for byte |
| `output-*`, `no-*`, `script-*` | what the scripts print for a direct run holds no `slice`/`beachhead`; the script writes no file and uses no `mktemp`; its header names the new keys and none of the guard words |
| `plan-*` | plan-check.sh reads `expected items` and `first item leaves out` in either route; a missing pair is named by the route's name; both names refused with `keep one`; the leave-out line follows the name used |
| `route-*`, `router-*`, `items-*`, `agent-*`, `adr-*`, `context-*` | the router's step-2 and step-4 lines; run-route.md's 4.1 to 4.4 text; items.md's seven headings in order and seven key phrases once each, balanced fences, no guard words, no `one at a time`; ADR 0028 `status: accepted` with Consequences after Considered options; CONTEXT.md *Late overlap* after *Path list* and the shared-entry parenthesis |
| `items-copy-*`, `s51-*` (new) | the 5.1 copy rule replayed with the real `ledger.sh` and `run-timing.sh` (below) |

**The 5.1 replay** (fixtures `tests/factory/fixtures/items349/ledger-run.md`, `ledger-101.md`, `ledger-103.md`; example B's items, merge at 10:00). The copy ran through `ledger.sh add-wait` (W1 of 103 as `no`, W2 as `yes`), a hand edit of 101's W1 to `no` passed `ledger.sh check` (exit 0), `add-task` for #120 with `Waits` `W2, W3` and `Notes` `from item #103`, `add-touch` for 103's touch; every call exit 0, nothing on stderr. 101's Waits table then equals the contract's three rows exactly. `run-timing.sh line --ledger <101's ledger>`, close 12:00:

| Ledger | Line | Exit |
|---|---|---|
| as the rule gives it | `- run timing: raw 3h00m; adjusted 2h50m; blocked: person 0m, limits 10m, stalled 0m, interrupted 0m` (the contract's line; run twice, same bytes) | 0 |
| copied W3 with `Held item` `103` (round 1's form) | `… adjusted 3h00m; blocked: person 0m, limits 0m, …` | 0 |
| copied W2 left `yes` | `… adjusted 2h40m; blocked: person 10m, limits 10m, …` | 0 |
| 101's own W1 not re-judged | `… adjusted 2h40m; blocked: person 10m, limits 10m, …` | 0 |
| 101's ledger and 103's ledger together | `run-timing: the ledger of #103 is not of an item of this run` | 2 |

The architect's hand computation (unverified by a run in the contract) holds: every line equals the contract's. Note that `ledger.sh add-wait --held 103` is accepted (exit 0): the script does not check the cell, so the yes-or-no rule lives in items.md's text only (finding F2 of the verdict).

**Release checks.** `plugin.json` 3.16.0; `fingerprint.sh plugins/factory` on 8a928ee prints standard `ecab8ffb…b855b5`, tooling `71ab9727…6b13`, equal to the changelog entry's last line (no plugin file changed after c2fa643). Independent grep of the five places of 349-direct-route section 2 for `slice|beachhead`, case-insensitive: 0, 0, 0, 0 (items.md, run-route.md *The direct route*, the two router lines, the 4.3 sentence); place 5 by the test.

## P2 — scenario-transcript: walks through the text as the Lead reads it

Each walk follows the text a Lead reads in a direct run, from the router onwards, with the fixtures of P1 standing for the board. Each names the criteria it covers.

**Walk 1 (B1, B4, U1, U3, F1).** The plan says `route: direct`. Router step 2: "When the plan's route is `direct`: read `references/run-route.md` (*The direct route*: … the tickets bundled into items)". run-route.md *The direct route* item 3, **Tickets and items**: take the person's tickets, the integrator bundles them, "read `references/items.md`". items.md *Tickets*: the tickets and "the dependencies the person named" are the work. *The path estimate*: one comment per ticket, first line `<!-- factory:paths v1 -->`, a `Paths:` block, checked with `paths.sh list` before posting; "you do not bundle by hand". *The snapshot*: `tickets` with `estimate` paths. With example A's board the integrator prints `item 101: 101 102` and `item 103: 103`; *The bundle lines*, `item <id>`: start item 101 with tickets 101 and 102 (lead state `- tickets: #101, #102`, comment `Built in item #101.` on 102), and item 103 beside it. The Lead reads no `slice` or `beachhead` on this path; step 4 points it to run-route.md in one line. Same board twice: same plan (P1).

**Walk 2 (B2, U2).** Items 101 and 103 run; 103's architect returns a contract that names `docs/x.md`, which 101's contract also names. items.md *A late overlap*: at the path comparison after the architect's result, run the integrator's plan before the start gate. Neither build started (example B): `merge-items 101 103`. *The bundle lines*, `merge-items`: 103's roles finish the step in hand, its tickets join 101, its contracts are inputs to 101's next architect task, its ledger is copied (walk 4), the `in flight:` line drops 103, ticket #103 gets `Merged into item #101.` With 101's build started (example C): `wait 103 … (a build has started)`, and `wait` says 103 takes the pause of a new overlap (`Cause: resurvey pause`). items.md states this governs in a direct run where run-parallel's *When the list is compared* says otherwise.

**Walk 3 (B3).** The person asks, during sizing, to skip the security review for a slice in a protected area. run-route.md *The plan*, *Who is asked*: "A wish of the person that breaks a repository rule is not asked either: keep the rule and say so in one line of the next stage summary (`Kept the rule: <rule>.`); only a one-way door goes to the person (step 7)." The Lead keeps the review and writes one `Kept the rule:` line; it opens no decision card, because the wish is not a one-way door. Router line 94 sends the Lead to run-route.md for who is asked, so the sentence is on its path at every sizing. Whether a live Lead applies it is human-only.

**Walk 4 (B2, 5.1).** After `merge-items 101 103`, items.md's copy rule, steps 1 to 6, applied to `ledger-103.md` into `ledger-101.md` with the shell commands it names (P1, the replay): waits first with `from item #103: ` in `What` and `Held item` judged for the merged item, 101's own W1 re-judged by a checked hand edit, then the task with the new W ids and `Notes` `from item #103`, then the touch. The run's timing line is the contract's; the three wrong forms give the lines the contract names.

**Walk 5 (B5, B6).** Item 101 merges. items.md *Closing an item*: every ticket closes with it, 102 and 103 get `Merged with item #101.` and their cards `Done`; QA's diff check reads `contracts/101-*.md` as for any item. This verification ran the same check on this item (`paths.sh check` against `contracts/349-*.md`, nothing off the list). ADR 0028 reads `status: accepted` with a Consequences section.

**Walk 6 (R).** The release: `plugin.json` 3.16.0, the changelog entry `## factory 3.16.0 (#349)` above 3.15.0 with the four bullets for the person, Tests, Old texts, Unverified and the fingerprints line (equal to a recomputation, P1); README names 3.16.0 the newest with the direct-run bundling sentence; the reference page is release 3.16.0, Forty-four contracts, the three 349 entries. The moved pins (349-release section 4, rows 1 to 3) are green in the suite.
