---
title: Design
---

The `design` plugin helps you design and review how a product looks and behaves: a vocabulary of how people perceive and decide, reviews that flag dark patterns, a written visual direction, and a design system you can build from.

## Install

```
claude plugin install design@wimsuenens
```

It is a layer over the skills of `mattpocock-skills`, which you install beside it (see [Getting started](/getting-started/)).

## The skills

Each skill also works on its own. This is a suggested order:

| Command | What it does |
|---|---|
| `/design:setup-design-skill` | Once per repository: writes `docs/agents/design.md` and a pointer to it in `AGENTS.md`, so every skill that touches the interface builds from your design system and names findings with the same vocabulary. |
| `/design:direction` | Writes the project's visual direction as counted commitments (concept, colour, type, shape, structure, icons, motion) in `design/direction.md`: numbers, names and rules, not mood words. |
| `/design:screen` | Designs one real screen from reference examples, built in your project's own stack, checked with screenshots and judged by you. |
| `/design:design-system` | Builds a design system, with foundations, components and their states, written as `design/system.md` plus tokens. Every rule carries the mechanism it serves, so whoever applies it knows when it bends. |
| `/design:ux-review` | Reviews a screenshot, a live page or component code. Each finding has a severity, the principle behind it, the evidence and a fix, and dark patterns are flagged. |

One more skill is the vocabulary the others use. `/design:ux-psychology` names the principles of perception, memory and decision, each with its mechanism and an evidence grade: **replicated**, **contested** or **folklore**. It also judges when a persuasion technique turns manipulative: that is a **dark pattern**. Use it any time you want to justify a design choice.

## Design and Branding

The `branding` plugin decides the company's brand, and `design` decides how a product looks and behaves, taking an approved brand's colours and fonts as given. See the [Branding](/branding/) page.
