---
status: accepted
---

# The factory bundles tickets into items by path overlap and organises the run itself

Decided by the person in a grilling session on 2026-11-29, after run [#325](https://github.com/WimSuenens/agent-plugins/issues/325). Amends [0007](0007-factory-owns-destination-and-slicing.md), [0016](0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md) and [0017](0017-a-run-is-a-cycle-over-a-standing-backlog.md).

The person thinks in tickets and their dependencies, not in slices. In the direct route, wayfinder plays no part, yet its word "slice" and its one-cut-at-a-time thinking still shaped the run. The person wants the factory to organise itself from the dependencies it finds.

## Decision

1. **The person sees tickets and dependencies.** Inside the run, the factory builds **items**. An item is one branch and one PR, and it holds one or more tickets. The word **slice** is used only in a map-route run, where `/wayfinding:beachhead` cuts slices. Each slice is built as one item.
2. **The Lead estimates, the integrator computes.** Before an item exists, the Lead estimates each ticket's path list from its brief and the code. That estimate is judgement. A script of the integrator then bundles tickets whose lists overlap into one item, runs items without overlap side by side, and orders them by `depends_on`. `depends_on` records a dependency the paths do not show. The same input always gives the same bundling. QA still checks the diff against the list, and a path outside it is a finding.
3. **A late overlap merges or waits.** When an architect's contract shows an overlap that the estimate missed, the integrator merges the two items if neither has started its build, and otherwise makes the later one wait (as [0016](0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md) does).
4. **The Lead resolves a conflict between the person's wish and a repository rule itself.** It picks the option that keeps the rule and reports the choice in one line. It asks only when the choice is a one-way door.
5. **Wayfinder stays** for foggy, large destinations (the map route). Its language does not enter a run that does not use it.

## Considered options

- **One ticket per item, overlapping tickets wait for each other**: rejected. Tickets that touch the same file run in series, so the run gets longer without a reason.
- **The integrator estimates the path lists**: rejected. Estimating is judgement. The integrator's rule is that the same board gives the same plan.
- **The architect always makes the path list first**: rejected. A light item has no architect ([0029](0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md)).
- **Remove wayfinder from the factory**: rejected for now. It solves a different problem (fog and one-way doors before building), and [0006](0006-factory-builds-wayfinder-slices.md) and 0007 rest on it.

## Consequences

Built by [#349](https://github.com/WimSuenens/agent-plugins/issues/349). The choices below were made there as two-way doors, by the architect; each can be changed with an ordinary change.

- **The bundling is part of the integrator's plan.** A board snapshot that holds the tickets, each with the Lead's path estimate, gives bundle lines before the plan's other lines: a new item and its tickets, a ticket that joins an item, two items that merge, and what waits. There is no new command, so the integrator's shell line in the protocol (fence F6) is unchanged. A snapshot without tickets gives the plan as before: that is the map route, where each slice is one item.
- **A shared entry alone does not bundle.** Two tickets whose lists meet only in a shared entry (a file the merge train resolves, `CONTEXT.md`, the ADR number) become two items, and the start gate keeps them one after the other as [0016](0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md) does. Bundling on them would put every ticket that touches the changelog into one item.
- **An item is numbered after its first ticket** in the board's order. An item that exists keeps its number, and in a merge the item that started first keeps its number. "Later" in decision 3 is the item that started later.
- **The estimate is a comment on the ticket** with a `Paths:` block in the contract grammar, so the one overlap rule reads estimates and contracts alike.
- **A ticket whose estimate overlaps an item whose build has started waits**, without an item, until that item has merged.
- **The person's wish against a repository rule** (decision 4) is one sentence of the run skill's *Who is asked*: the Lead keeps the rule and says so in one line of the next stage summary.
- **The start order reads the ledger's own time.** An item's `started` is accepted in the ledger's minute form and in the seconds form. Any other value is refused, because reading it as "no time" would fall back to board order and merge the earlier item into the later one. A ticket field with a line break or control character, and an estimate path with a space or glob character, are refused by place, never echoed.
- **The plan's field names.** A direct run's plan may name its last two required fields `expected items` and `first item leaves out`, beside the map route's `expected slices` and `first slice leaves out`. The plan check reads either name in either route, so earlier plans stay valid. A plan with both names of one pair is refused.
- **The procedure has its own reference**, `references/items.md`, with one pointer from the direct route's text. The run skill's other references have little room left under their size and wording checks, and `items.md` is read only in a direct run.
- **A merged item's ledger is copied into the survivor's.** Every wait, task and touch of the merged item goes into the survivor's ledger, with its origin in the text. Whether a wait held the item is judged again for the two items together, the survivor's own waits included. A wait that held one item while the other's agent worked does not count as blocked time, so the adjusted run duration does not shrink by minutes in which an agent worked.
- **Deferred**, each a two-way door with its trigger:
  - The word slice stays in the run skill's text that both routes share (step 4's heading and board line, step 5, the integrator's events, the board, role tasks, parallel slices). That text is pinned word for word until the router is rewritten. Trigger: the slice of [0029](0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md) (#350) changes the router, and its contract takes these words with it.
  - The word slice stays in machine names: the snapshot key, the start gate's flag and event, the board's `Kind` value, the integrator's reasons and measure lines, and the flow table row. Renaming them is a migration of every project's board and table. Trigger: the first change to the board's `Kind` options (a setup migration), or #350, whichever comes first.
  - The parallel-run reference keeps "a slice's list exists only after the architect stage" and "a new overlap pauses the slice that started later". Both still hold in the map route, `items.md` governs a direct run, and the wording check's allowance for changed lines is full. Trigger: the slice that drops that check (#343's recommendation), or #350 if it edits the parallel-run reference.
- **Unverified** until a direct run bundles real tickets: whether the Lead's estimates are close enough that late overlaps stay rare.
