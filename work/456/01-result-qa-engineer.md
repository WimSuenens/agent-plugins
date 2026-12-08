# Result: qa-engineer — 456
Status: done
Abnormality: none
Progress:
  Done: targeted test written, one existing test adjusted, run on today's build (commit `#456 qa-engineer: tests for looks D and A and the look switcher`)
  Next: verification after the build
Summary:
- Targeted test: `(cd apps/site && npm ci && npx playwright install chromium) && node --test --test-concurrency=1 tests/site/looks.test.mjs`
- Expected failure today: 40 of 40 fail (no `select[data-look-select]`, or the stored look "d" / "a" is not applied); about 35 s.
- Changed existing test: only `look.test.mjs` "JetBrains Mono for all text..." (D and A faces may now be declared, none loaded in G); passes today.
- The section "For the developer brief" below holds what the test fixes beyond the lead's seams.
- The whole suite is `node --test --test-concurrency=1 tests/site/*.test.mjs`; the rest of it was not run in this task.
- No stand-in site: layout figures of D and A are unproven against a real D or A build.
Artifacts: tests/site/looks.test.mjs, tests/site/look.test.mjs, docs/agents/roles/qa-engineer.md
Decisions:
- With storage blocked the select still switches the current page / reload to g only without switching / one assert
- The look select sits between the brand and the language pair, as direction.md lists the top bar / any place in the bar / one assert
- "step n/4" is hidden with an absolute 1px box or `clip-path: inset(50%)` / any hiding that screen readers keep / one helper
- "You" names in D's run diagram may be amber, as in the prototype / white and pale only / one list entry
- Font files are recognised by their @fontsource file names and Archivo must carry the width axis / test package names / one regex table
- Left to human review: motion in D and A, run diagram marks, D's requirements box and "your turn" door, label type, A's "Plugin" label, reference rows and previous/next halves / automate each / more tests
Open questions: none

## For the developer brief

- `data-look` is `g`, `d` or `a`; nothing is written to storage on load (`switcher.test.mjs` already requires this).
- Colour values only in `src/styles/tokens.css` (existing check in `look.test.mjs`).
- The brand cell and D's 32px bar side are read from `nav[data-nav=site]`; A's accent block is `[data-start]`, clickable to its corners.
- D's step circle and A's 84px (44px) numeral are CSS pseudo-elements inside the step `li`; A fills the number column of the step in view with `accent` (read from the pixel 4px inside the band's left edge).
- D's current tree entry: `inline` fill with an inset 3px bar. A's: `accent` fill with a `::after` holding `■`.
