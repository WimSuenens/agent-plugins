---
title: Wayfinding
---

The `wayfinding` plugin charts a large effort as a map of the decisions that cannot be undone, settles only those first, and clears the rest by shipping thin slices.

## Install

```
claude plugin install wayfinding@wimsuenens
```

It is a layer over `mattpocock-skills`: its setup skill and its wayfinder call skills of it, which you install beside it (see [Getting started](/getting-started/)).

## The idea

A large effort has a destination, but the way there is wrapped in fog: you cannot see it yet. The plugin charts it as a map on your issue tracker. The map is deliberately incomplete. It settles only the **one-way doors**, the decisions whose reversal costs a rewrite rather than a refactor. A decision you can walk back for the price of an ordinary change is a **two-way door**: it is deferred, with a written trigger that says when it comes back.

The fog clears by moving. A slice that ships to your main branch teaches more than a conversation, so the map is **resurveyed** after each one: what did it teach, what did it invalidate, which deferred decisions are now due.

The first slice is the **beachhead**: the thinnest slice that runs end to end and tests the decisions you doubt most, while being wrong about them is still cheap. It is real code that stays, not a prototype.

Every decision is sorted by the cost of being wrong, which is its **reversibility**:

- **Lock now**: a one-way door on the route. It gets a ticket and, once settled, a record of the decision.
- **Defer**: a two-way door. It gets one line and a trigger.
- **Out of scope**: beyond the destination.

A decision is **provisional** until it is **locked**: either shipped code has exercised it, or it cannot be undone by nature and the trade-off was made on purpose.

## The skills

Run these in this order. The first is once per repository; the third repeats after each resurvey.

| Command | What it does |
|---|---|
| `/wayfinding:setup-wayfinding-skill` | Prepares your issue tracker doc for the map: the `slice` ticket type, the locked and provisional tags and the deferred list. It also creates the `wayfinder:slice` label. |
| `/wayfinding:wayfinder` | Charts the map from a loose idea, works its tickets, and resurveys the map after each one. |
| `/wayfinding:beachhead` | Picks the thin slice that would prove the doubtful decisions wrong soonest and frames it. It builds nothing; the build skills do. |

Use these when they help:

| Command | What it does |
|---|---|
| `/wayfinding:reversibility` | The vocabulary of doors. Use it when the question is whether a decision must be settled now. |
| `/wayfinding:dbml` | Draws the shared data model as one `.dbml` file, a plain-text description of tables and how they relate, with notes and a worked example. |
| `/wayfinding:model-playground` | Turns that file into a throwaway app filled with the worked example, so you can react to the shape before it locks. |
| `/wayfinding:ask-me` | Asks which skill or flow fits your situation. |

Upstream's own wayfinder stays installed, for an effort whose destination is a document rather than running software.

## In the factory

The factory uses this map to chart the route to your destination. See [How the factory works](/how-the-factory-works/).
