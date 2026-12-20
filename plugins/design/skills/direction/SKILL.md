---
name: direction
description: Write down a project's visual direction as counted commitments (concept, colour, type, shape, structure, icons, motion) in design/direction.md, from a look the owner already picked, from references, or from screen variants the owner judges. Use when a project needs one visual direction that every screen follows, or when its direction is missing, vague or only mood words.
---

# Direction

Turn one chosen look into `design/direction.md`: counted commitments someone can build from, not mood words. Writing the direction is the only task while this skill runs.

Read `references/counted.md` first: what counted and mood words look like per dimension.

## 1. Gather

- **The project**: what it is, who uses it, hard constraints (brand colours, accessibility, platform, dark mode, stack).
- **A pick or not**: the owner may already have chosen a look: a prototype, a screenshot, a running page, or a name from earlier work. Read it, and read `design/references/` and `design/direction.md` if they exist. An existing direction is revised, not replaced, unless the owner says so.
- **Look first**: measure the pick instead of describing it: computed colours, font families and sizes, radii, spacing, border and shadow rules, icon set, motion durations. Screenshot at 1440 and 390 px.
- **The brand file**: `branding/brand.md`, when it exists. It binds only when its front matter says `status: approved` and `format: 1`. Then its `colours` and `fonts` and its decisions under Colour, Type and Personality and tone are given, not asked: the colour, type and voice lines of the direction copy them with their decision numbers (D<n>), and the owner is asked only about what the brand leaves open (concept, shape, structure, icons, motion). A brand file that is still `draft`, or of another format, is not used; say so once and go on.

Done when: the pick, or its absence, the brand file's state and every constraint are written down.

## 2. Commit

Write one counted line per dimension: concept, colour, type, shape, structure, icons, motion. Add voice when the project has copy. Where the pick is measured, the numbers come from it; where it says nothing, choose and mark the choice as new. Where the brand file binds, the numbers come from the brand file: a pick that contradicts it is shown to the owner with the line it breaks, and the owner decides. A changed brand decision goes through `/branding:identity`, never through this skill. A mood word gets one forced-choice question to the owner, and the counted answer is what you write.

Several looks side by side: ask the owner which dimensions may differ between them and which every look shares, then give each look its own counted lines.

Optionally skim 1 or 2 files from `references/kits/` for how specific a direction can get. Take a kit whose domain differs from the project. Never reuse its colours, fonts, copy or devices.

Done when: every dimension holds numbers, names or rules, with no mood word left, and every line can be built within the quality floor of `/design:screen` step 3, in each frame of a motion too: text that fades in fails contrast halfway.

## 3. Variants (only when there is no pick)

No look is chosen yet: follow `/design:screen` steps 3 and 4 on one representative screen: three variants that differ in structure, character and colour, critiqued with screenshots. Then step 4 below. Do not duplicate that work here.

## 4. Owner verdict

Show the commitments next to the pick (or the variants) and ask the owner to confirm each dimension, and for a rejected look, why. The owner decides; do not pick for them. Write each verdict with its reason to `design/references/verdicts.md`.

## 5. Write

Write `design/direction.md`:

- heading, then one line "Chosen by the owner on <date> (see references/verdicts.md)";
- one counted line per dimension, as in `references/counted.md`;
- one line naming what binds: every screen follows these lines; a screen that needs to break one asks the owner first.

Several named directions kept side by side: `design/direction-<slug>.md`. Confirm path and name with the owner and honour an override.

Check the file against the pick: a screen built only from this file must look like the pick. Where it would not, a dimension is still too loose: fix the line, not the screen.

When the owner changes a choice, reread every dimension and rewrite each line that assumed the old one.

Report the path and the next step: `/design:screen` builds screens to it, and `/design:design-system` reads it when building the design system.
