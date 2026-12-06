# Result: qa-engineer — 436
Status: done
Abnormality: none
Progress:
  Done: changed expectations applied (2bf66e1), shell tests (a49fc70), look G tests and role note (97be43c), this result
  Next: none; verification comes after the build
Summary:
- Targeted test, from the repository root: `node --test --test-concurrency=1 tests/site/shell.test.mjs`. Today 32 of 41 fail (no Starlight shell: skip link `#main`, no theme select, no Menu button); the other 9 guard kept behaviour.
- Then `node --test --test-concurrency=1 tests/site/look.test.mjs`. Today 26 of 55 fail on missing look G, 1 more hit the 45 s limit of my run (Copy, English), 28 guard kept behaviour.
- Whole suite: `(cd apps/site && npm ci && npx playwright install chromium)`, then `node --test --test-concurrency=1 tests/site/*.test.mjs`. Name files, not the folder.
- NOT validated: no test has run against a Starlight build, and no reference site was built (stopped by the lead).
- NOT run after editing: the a11y, agents, getting-started, names, pages, reference, routes, section, switcher and wiki tests (syntax check only); `oracle.checkPage` ran only to its first assertion.
- The developer sends a test that looks wrong back as a question; the likeliest places are the hooks assumed under Decisions.
- Removed as untrue: the #225 slice guard, the one-script rule, English-only fixtures, the no-class/no-div check on built content.
- No server or test process is left. The test runs leave their usual build folders in the system temp folder.
Artifacts: tests/site/shell.test.mjs, tests/site/look.test.mjs, tests/site/lib.mjs, tests/site/oracle.mjs, tests/site/pages.test.mjs, tests/site/section.test.mjs, tests/site/routes.test.mjs, tests/site/switcher.test.mjs, tests/site/wiki.test.mjs, tests/site/getting-started.test.mjs, tests/site/names.mjs, tests/site/names.test.mjs, tests/site/a11y.test.mjs, tests/site/agents.test.mjs, tests/site/reference.test.mjs, docs/agents/roles/qa-engineer.md
Decisions:
- "Storage still empty" means no stored value; the theme control may create an empty key / no key at all / minutes.
- A throwing language key must give no page error; with all storage blocked only the page and switcher are checked / no error from any script / minutes.
- Window edges are measured on `main` (1.5 px slack, so a 1 px wrapper border passes) / a new hook for the window / minutes.
- Panel items are `li`; each panel element itself has 14 px padding and a 1 px border / any markup / minutes.
- Ornaments, the note mark and the step marker are looked for on `::before` or `::after` / pixel comparison / minutes.
- Hanging indent sits on each `[data-line]`, with a newline between lines in the `pre` / on `code` / minutes.
- Font request file names contain `jetbrains-mono` and end in `.woff2` / any file name / minutes.
- The menu is a `button` named exactly "Menu" with `aria-expanded`; the theme `select` has an option `auto` / other names / minutes.
- Both Getting started notes lie inside step 2 / anywhere in `main` / minutes.
- A heading may wrap after a hyphen; that is not a broken word / no break at all / minutes.
Open questions: none
Missing: none
