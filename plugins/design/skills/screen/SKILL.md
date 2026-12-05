---
name: screen
description: Design or redesign one real screen of an app or site from reference examples, built in the project's own stack, checked with screenshots, and judged by the owner. Use when a screen needs to look and feel finished and distinct, or a project has no visual direction yet.
---

# Screen

Take one screen from reference examples to a built result the owner approved. Designing is the only task while this skill runs.

## 1. Gather

- **The screen**: who uses it, the job it does, its real content and data shapes.
- **What must not move**: read the contracts and tests that pin its text, field names, structure and behaviour. A redesign changes look and arrangement; if it needs more, stop and ask the owner.
- **References**: read `design/references/` first. Missing or thin: ask the owner for examples, or, when they leave the choice to you, pick 3 to 6 contemporary screens of the same kind. Record each as a link plus what is worth taking from it.
- **Direction**: `design/direction.md` if present; it binds every choice.
- **Baseline**: run the project and capture the screen at 1440 and 390 px.

Done when: all five are written down.

## 2. Commit

Turn the references into counted commitments (concept, colour, type, shape, structure, motion): rules someone can build from, not mood words. Take qualities from references, never their logo, text or artwork. Give the project its own character.

## 3. Build

- **No direction yet**: build 3 variants that differ in structure and character, using `/prototype`'s UI branch for the switching. Each is fully finished, which overrides `/prototype`'s advice to skip the polish.
- **Direction exists**: build one.

Build in the project's own stack, on a throwaway branch while variants are open. Add a dependency only with the owner's yes.

Every version shows its real states: filled, empty, error or refusal, long values, and many items.

Quality floor: WCAG 2.2 AA contrast, measured; visible keyboard focus; native controls and labels; reduced motion respected; no horizontal page scroll at 390 px.

## 4. Critique

Capture every state at 1440 and 390 px and look at each image. Fix what fails the commitments or the floor, then capture again. At most 2 rounds.

Done when: no known blocker or major fault remains, and what is still weak or unchecked is listed.

## 5. Owner verdict

Show the screenshots and a running page, with the weak points. Ask which to take and why, for each one rejected too. The owner decides; do not pick for them.

Write every verdict with its reason to `design/references/verdicts.md`. Write the chosen commitments to `design/direction.md`.

## 6. Make it real

Rewrite the pick as production code: the prototype was written without that care. Remove the other variants and the switcher. Run the project's tests, repeat step 4 on the real screen, and compare it with the approved screenshots. Deliver as a pull request the owner decides on.
