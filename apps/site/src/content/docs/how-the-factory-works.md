---
title: How the factory works
---

The factory is a team of agents that takes your idea from a few questions to merged pull requests. The agents do the work; you decide only what cannot be undone.

## The idea

You start it with one command, `/factory:run`, and answer a few questions about where you want to end up. Then the agents plan, build, test, review and document the work in thin slices, and several slices can run side by side when they touch different files.

The factory comes back to you for a **one-way door**: a decision that would cost a rewrite to undo. An agent never decides one. The product owner writes it up as a decision card in everyday words, with the consequences, the cost, the effort to undo it and a recommendation, and you answer it.

Everything else is a **two-way door**: a decision you can walk back for the price of an ordinary change. The agents decide those themselves and list them for you at the next stage boundary. You can overturn one, and the work does not stop for it.

A merge asks for your yes too. Only a small (light) slice merges without asking, and only when QA and security pass, the checks are green, the proof is attached and no one-way door is open.

## Who does what

The session where you type the command becomes the **lead**. It asks you the questions, has [wayfinding](/wayfinding/) chart the route, cuts the work into slices, briefs the roles and stands between them and you. The roles are agents, each with one job:

- **Product owner**: turns a slice into a requirement with tests it must pass, decides what is in scope, and writes the decision cards.
- **Architect**: defines the parts and the contracts between them, chooses the technology, and records each decided one-way door.
- **UX designer**: for work with a visible result, designs the screen as a prototype before the build and compares the result with it afterwards.
- **Developer**: builds the slice against the requirement and the contract.
- **QA engineer**: derives tests from the requirement's acceptance criteria and gives the verdict on whether the slice can ship.
- **Security reviewer**: reviews code, dependencies, sign-in, permissions and data handling, independently, before the merge.
- **DevOps**: looks after pipelines, environments, deployment, rollback, monitoring and secrets.
- **Docs writer**: once QA and security pass, updates the docs and the changelog before the merge.
- **Integrator**: works out which slices can start and in which order, which merges come first, and does the mechanical merge once the lead marks a slice approved.

Not every slice uses every role: a small one runs with fewer.

## The Lean loop

Around the work runs a loop of four steps.

```loop
Slice | Work in thin pieces, each merged on its own pull request.
Board | Status lives in one place: the board of your GitHub Project.
Hansei | After each item, a short record of how it went.
A3 | After each run, one page: the one problem it worked on and the change tried against it.
```

The hansei record and the A3 hold figures taken from the work. They stay in your own project's tracker.

## Where to go next

To try it, follow [Getting started](/getting-started/). The factory needs a GitHub repository and the `gh` tool. For how it finds the route to your destination, see [Wayfinding](/wayfinding/).

The [README](https://github.com/WimSuenens/agent-plugins#the-factory) goes deeper: how work stops when something looks wrong (the andon), local overrides, the Obeya browser view and the baseline of reference figures. The decisions behind the factory are the architecture decision records in [docs/adr](https://github.com/WimSuenens/agent-plugins/tree/main/docs/adr).
