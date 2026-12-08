---
name: screen
description: Design or redesign one real screen of an app or site from reference examples, built in the project's own stack, checked with screenshots, and judged by the owner. Use when one screen needs to look and feel finished and distinct.
---

# Screen

Take one screen from reference examples to a built result the owner approved. Designing is the only task while this skill runs.

## 1. Gather

- **The screen**: who uses it, the job it does, its real content and data shapes.
- **What must not move**: read the contracts and tests that pin its text, field names, structure and behaviour. A redesign changes look and arrangement; if it needs more, stop and ask the owner.
- **References**: read `design/references/` first. Missing or thin: ask the owner for examples, or, when they leave the choice to you, pick 3 to 6 contemporary screens of the same kind. Record each as a link plus what is worth taking from it.
- **Direction**: `design/direction.md` if present; it binds every choice.
- **Baseline**: run the project, capture the screen at 1440 and 390 px, and write `design/baseline-<screen>.md`: one line per thing the screen fails to do today.

Done when: the first four are known and the baseline note exists, also when a direction already settles the look.

## 2. Commit

Turn the references into counted commitments (concept, colour, type, shape, structure, icons, motion): rules someone can build from, not mood words. Take qualities from references, never their logo, text or artwork. Give the project its own character. Write the commitments down before building, in `design/direction.md` marked as proposed (per variant when there are several).

## 3. Build

- **No direction yet**: build 3 variants that differ in structure and character, using `/prototype`'s UI branch for the switching. Each is fully finished, which overrides `/prototype`'s advice to skip the polish. With one builder per variant (ask before spawning agents), each builds only its own on its own branch; tell them apart in colour as well as structure, since builders working alone drift to the same palette.
- **Direction exists**: build one.

Build in the project's own stack, on a throwaway branch while variants are open. Add a dependency only with the owner's yes. A handful of icons can be copied from an openly licensed set, with its notice, without one. List every text you add beyond the old screen for the owner's approval. Claim a feature, such as a keyboard shortcut, only after you have exercised it.

Every version shows its real states: filled, empty, error or refusal, long values, and many items. When the real backend is costly to run, a throwaway stub that serves each state is enough while exploring. Give its values the real shape and length.

Quality floor: WCAG 2.2 AA contrast, measured as computed colours for text, control borders and focus, in each state and each colour scheme the screen offers; visible keyboard focus; native controls and labels; reduced motion respected; no horizontal page scroll at 390 px or any width up to 1440.

## 4. Critique

Capture every state at 1440 and 390 px, plus one or two widths between, and look at each image. Fix what fails the commitments or the floor, then capture again. At most 2 rounds; after that, repair only what your own fixes broke, and list the rest.

Done when: no known blocker or major fault remains, and what is still weak or unchecked is listed.

## 5. Owner verdict

Show the screenshots and a running page with realistic data, opened for them, beside the baseline, with the weak points. The owner decides; do not pick for them. Ask for the choice and its reason: with one build, what makes it right and what still bothers them; with several, also why each other one lost. A bare approval, such as "merge it", gets that question once.

The owner asks to see a component library or another stack: build it as a throwaway variant with the same layout and colours, and report what it breaks, weighs and adds beside how it looks. Ask which details they like: one such as icons often needs no library.

Write every verdict to `design/references/verdicts.md` with the reason in the owner's words, and the chosen commitments to `design/direction.md`.

Done when: each verdict has a reason, or records that the owner was asked and gave none.

## 6. Make it real

Rewrite the pick as production code: the prototype was written without that care. Remove the other variants and the switcher. Shared styles or layout changed: check the other screens that use them, error pages included, and say which you could not render. Keep the exploration screenshots and variants off the branch you merge. Run the project's tests; where one pins an element's exact content, decorate around it or from CSS and leave the test as it is. Repeat step 4 on the real screen with real data, and compare it with the approved screenshots. Deliver as a pull request the owner decides on.
