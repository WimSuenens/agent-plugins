# Result: developer — 456
Status: done
Abnormality: none
Progress:
  Done: switcher (45f83d6), look D (f3f98a5), look A (815692f), two fixes after the first whole-suite run (ce0a00d, c69e920), whole suite, unit tests and build
  Next: qa-engineer verification and security review
Summary:
- Looks D and A and the look switcher are built on the same markup; G keeps its look apart from the new select.
- Targeted test 40 of 40; whole suite 380 pass, 0 fail, 1 skipped (`actionlint` not installed).
- In `apps/site`: `npm test` 34 of 34; `npm run build` green, accessibility check 0 violations (it sees G only).
- Run: `cd apps/site && npm ci && npm run build`; whole suite from the root: `node --test --test-concurrency=1 tests/site/*.test.mjs`.
- New dependencies: only the five approved font packages, pinned.
- Screenshots of Home and Getting started in D and A (1280 and 390, light and dark) compared with the prototypes; recognition is the owner's call.
- Dutch drafts for the owner: Uiterlijk (label), Werkbank, Eenrichtingsdeur, Montageblad.
Artifacts: apps/site/astro.config.mjs, apps/site/package.json, apps/site/package-lock.json, apps/site/src/components/LookSwitcher.astro, apps/site/src/components/starlight/Header.astro, apps/site/src/components/starlight/PageFrame.astro, apps/site/src/i18n/ui.mjs, apps/site/src/lib/langScript.mjs, apps/site/src/styles/base.css, apps/site/src/styles/tokens.css, apps/site/src/styles/look-d.css, apps/site/src/styles/look-a.css, docs/agents/roles/developer.md
Decisions:
- On a phone the look control is a drawn icon over the select, like the theme control / a select showing its word (does not fit the one-row bar in page order) / a few CSS lines
- The select's label "Look" is for screen readers only / a visible word in the top bar / one class
- A blocked storage is replaced by an empty one in the head script, because Starlight's theme select reads it unguarded and throws / override Starlight's theme select / one line
- Bricolage Grotesque is loaded at 600 and 800, so the 750 headings render at 800 / 700 / one line
- D's top bar scrolls away, as in its prototype; A's stays at the top / sticky in D too / one rule
- A's Dutch "Vaardigheden" title is sized down to fit its column / break the word or shrink every title / one rule
- The section in view is the first at the top of a page and the last at its end / none marked there / one line of script
- D's run diagram stacks where G's does (by the figure's width), not below 1040 px / its own breakpoint / one container query
- A's notes have the label in a left strip, on top on a phone / on top everywhere / two rules
Open questions:
- The approved `@fontsource/bricolage-grotesque` has no 750 weight. An exact 750 needs `@fontsource-variable/bricolage-grotesque`, which is not approved. Keep 800?
- `contracts/436-look-g.md` (sections 2 and the font line) and `contracts/436-starlight-shell.md` (the `html` row) still describe G only; they are the architect's.
