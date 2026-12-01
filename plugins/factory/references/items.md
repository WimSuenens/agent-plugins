# Run skill: tickets and items

Read this in a direct run: when tickets are ready, at every integrator event, and when the plan prints a bundle line. It is part of the run skill. Here `${CLAUDE_PLUGIN_ROOT}` is not substituted (only the router is): read it as the path on the `Plugin root:` line of `skills/run/SKILL.md`, and write that path in every shell command.

An item is one branch and one pull request; it holds one or more tickets. You estimate each ticket's paths; the integrator bundles the tickets into items, and the same board always gives the same bundling.

## Tickets

The person's tickets, and the dependencies the person named between them, are the work. When the person gave only a destination, cut tickets from its **Done when** with the four-part frame (**Under test** taken from the Done-when outcomes). Each ticket is on the board as step 4 says, and a dependency is written as `depends_on` in the snapshot.

## The path estimate

Before any item holds a ticket, estimate the paths it will change, from its text and the code. Post the estimate as one comment on the ticket, scanned first (*Scan before posting*): its first line is exactly `<!-- factory:paths v1 -->`, then a `Paths:` block in the contract grammar (the `- <path>` lines and a `shared:` line). Check the block with `bash "${CLAUDE_PLUGIN_ROOT}/scripts/paths.sh" list <file>` (exit 0) before posting. A changed estimate is a new comment; the newest counts. The estimate is your judgement; the bundling is the integrator's, and you do not bundle by hand.

## The snapshot

At every integrator event of a direct run the snapshot also carries `tickets`: every open ticket of the run and each Done ticket a dependency names, in priority order, each with its `status`, its `depends_on`, its `item` once an item holds it, and its `estimate` (the newest estimate comment by your own login, saved to a scratch file). Each item's entry also carries `"build_started"` (true from its first developer role task) and `started` (its ledger's `started:`), and its contracts are read from its own worktree. The header of `scripts/integrator.sh` gives the shape.

## The bundle lines

They come first in the plan. Act on each before any start, merge or pause line of the items it names.

- `item <id>: <t> ...`: start the item as step 5 does, with `<id>` as its number (worktree, lead state, ledger, role tasks and record on ticket `#<id>`). Its lead state lists its tickets (`- tickets: #<id>, #<t>`). Every other ticket gets one comment `Built in item #<id>.` and its card follows the item's card. Every brief names every ticket.
- `join <id>: <t> ...`: add the tickets to the item the same way. When the item's contracts exist, brief its architect again with the joined tickets before its next build role. Then size the item again (`references/item-band.md`, *Sizing an item*) before its next role starts; a light item's next brief files carry the joined tickets' paths.
- `merge-items <x> <y>`: `<y>`'s running roles finish the step in hand, and no further role starts for it. Its tickets join `<x>`. Its contracts and requirement, read from its worktree, are inputs to `<x>`'s next product-owner or architect task, which writes them under `<x>`'s number. Size `<x>` again first (`references/item-band.md`, *Sizing an item*). When `<y>` has contracts or a requirement and `<x>`'s plan names no architect or product-owner (a light item), the new plan adds the role that wrote them, so `<x>` runs as a standard item from its next role on and that role's task writes them under `<x>`'s number; when neither item has any, `<y>`'s path list joins `<x>`'s. `<y>`'s ledger rows are copied into `<x>`'s ledger (below). The `in flight:` line drops `<y>`, and ticket `#<y>` gets the comment `Merged into item #<x>.` `<y>`'s worktree and branch go with `<x>`'s clean-up after `<x>`'s merge.
- `wait`: a ticket stays `Ready` without an item, and an item not started stays `Ready`. An item in flight takes the pause of a new overlap: needs-you comment `Cause: resurvey pause`, `Waiting on you`, its running roles finish the step in hand.

**Copying a merged item's ledger.** After the merge `<y>` is no longer an item of the run: the `in flight:` line drops it, `closed in this run` never names it, and no reader reads its ledger again. Every wait, task and touch of `<y>` lives on only in `<x>`'s ledger, in the grammar its readers parse:

1. **Waits first**, in `<y>`'s table order, each with `ledger.sh add-wait` on `<x>`'s ledger: `Kind`, `Agent`, `Start` and `End` unchanged; `What` is `from item #<y>: ` followed by `<y>`'s `What`; `Held item` is `yes` or `no`, never an item number or any other word (a wait counts only when the cell is `yes`). `ledger.sh` gives each row the next `W<n>` of `<x>`; note which new id each id of `<y>` became.
2. **`Held item` is judged for the merged item**, by the ledger's rule (`hansei.md`, *`Held item`*), where the item is now `<x>` and `<y>` together: a copied wait is `yes` only when no role agent of `<x>` or `<y>` worked during it, and `no` otherwise. A wait that changes inside its interval is two rows. The same judgement applies to `<x>`'s own Waits rows from `<y>`'s `started:` to the merge: a row that was `yes` while a role agent of `<y>` worked is set to `no`, or split, by a hand edit checked with `ledger.sh check <before> <after>` before posting.
3. **Then the Tasks rows**, in `<y>`'s table order, with `ledger.sh add-task`: every cell unchanged except `Waits`, which names the new ids of step 1 (`-` stays `-`; a split wait names both rows), and `Notes`, which becomes `from item #<y>: ` followed by `<y>`'s `Notes`, or `from item #<y>` when it was `-`.
4. **Then the Person's touches rows**, with `ledger.sh add-touch`: `Time` and `Kind` unchanged, `What` prefixed the same way.
5. A row `<y>` gets after the merge (a running role finishing the step in hand) is written to `<x>`'s ledger in the same form, never to `<y>`'s.
6. Pass each copied cell to `ledger.sh` as one argument in single quotes, a `'` inside written `'\''`.

The prefix keeps a `waste: <type>` token in `What` or `Notes` readable, and keeps a copied row distinct from a row of `<x>` with the same text.

## A late overlap

The architect's contracts join the item's estimates as its path list. At the path comparison after the architect's result, run the integrator's plan before the start gate: its `merge-items` or `wait` line decides. In a direct run this governs where the run skill's *When the list is compared* says otherwise: the list exists before the architect stage, and a new overlap merges the two items when neither build has started, and otherwise the later item waits. A shared entry alone (a file the merge train resolves, such as `CONTEXT.md`) never bundles; the start gate keeps such items one after the other.

## Closing an item

Every ticket of the item closes with it. After the merge, close each other ticket with the comment `Merged with item #<id>.` and set its card `Done`. QA's check of the diff against the list reads `contracts/<id>-*.md`, as for any item, and a light item's brief file (`references/item-band.md`).
