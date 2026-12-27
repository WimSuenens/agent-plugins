# Result: developer — 494
Status: done
Abnormality: 7 other — tests/run.sh fails ac45-no-home-path-or-token-in-changed-files on a home-shaped path in the lead's state file, not in any file of this build — work/494/00-lead-state.md:26
Progress:
  Done: loaders and unit tests first (e83e44c), pages, strings and styles (b8969a6), fixture-build state tests, loader fix for plugin folders without a manifest, role notes; npm test, npm run build, browser suite and tests/run.sh run
  Next: none
Summary:
- Hooks and Manifests exist in EN and NL (tree entries after Skills and Agents, Dutch draft); the Reference overview has four sections; counts are computed.
- Loaders `lib/hooks.mjs`, `lib/manifests.mjs` (a bad or unreadable file fails the build naming it); unit tests were written first and failed (module missing), now green: `npm test` 65 pass, 0 fail.
- Growth, empty, thin and minimal states are tested on fixtures by building the site (`test/states.test.mjs`); no sample data ships.
- Built page bodies equal the prototype's byte for byte (hooks, manifests, overview, EN and NL); computed styles equal in looks G, D, A, light and dark, 1280 and 390 px, 0 differences.
- `npm run build` green: a11y 16 pages 0 violations; perf heaviest page 141 of 200 KB, fonts 118 of 160, script 2 of 10, slowest LCP 944 of 2500 ms.
- Browser suite: 384 tests, 10 fail (all expectations on the old page list or counts, listed below, not edited); tests/run.sh: one FAIL, not mine (Abnormality).
Artifacts: apps/site/src/lib/hooks.mjs, apps/site/src/lib/manifests.mjs, apps/site/src/lib/command.mjs, apps/site/src/lib/text.mjs, apps/site/src/components/HooksBody.astro, apps/site/src/components/ManifestsBody.astro, apps/site/src/components/ReferenceOverview.astro, apps/site/src/components/registry.mjs, apps/site/src/data/pages.mjs, apps/site/src/i18n/ui.mjs, apps/site/src/styles/base.css, apps/site/src/styles/look-d.css, apps/site/src/styles/look-a.css, apps/site/test/hooks.test.mjs, apps/site/test/manifests.test.mjs, apps/site/test/command.test.mjs, apps/site/test/states.test.mjs, apps/site/test/pages.test.mjs, apps/site/test/ui.test.mjs, docs/agents/roles/developer.md, work/494/02-result-developer.md
Decisions:
- Manifests loader returns the empty list when no plugin.json exists / rejected: throw as Skills does (it broke 5 QA fixture builds that have only skills or agents) / cost to undo: one line.
- A manifest's description is optional (no paragraph when absent); only `name` is required / rejected: require both like skills / cost: one check.
- Hook rows follow the Data map by type: Command only for type command, Prompt only for prompt, any other type shows the Type row; events and groups without hooks, and plugins without any hook, are left out / rejected: showing empty boxes / cost: small.
- Links only for http(s) addresses (author url, homepage, repository), other text is plain; an author given as a plain string and a repository as `{url}` are accepted; a wrong type in a known field fails the build naming file and field / rejected: silent skip / cost: small.
- Heading ids are lower-case slugs (`factory-pretooluse`); other top-level string fields show with the raw key (rule for "other fields"), objects and lists are not shown / rejected: none / cost: small.
- Styles moved as designed: shared and look G into base.css, D and A nested in their look files; no aria-labels on matcher boxes; rule between plugin sections on the two new pages only.
- Unit tests for the page tree and strings updated in apps/site/test (pages.test.mjs, ui.test.mjs) for the two new pages.
Open questions:
- Findings for QA (tests under tests/site/, not edited), 10 failing in the full browser run:
  1. a11y.test.mjs:34 "AC-24/25 the real build command exits 0 and checks every built page": `16 !== 10` (expects ten pages; branding already made it 12).
  2. agents.test.mjs:140 "AC-8 real plugins ...", :357 "AC-8 fixture ...", :416 "AC-7 / AC-8 rebuild ...": "en/reference: each count shown once, no others"; the overview now also shows `hooks`, `hook-plugins`, `plugins`.
  3. pages.test.mjs:28 "AC-3 the built pages are exactly the pages of the page tree": the expected list lacks hooks, manifests (and branding, which was already missing).
  4. section.test.mjs:17 "AC-10/12/13 page tree data", :47 "AC-10 explicit: Reference is a group ...", :96 "AC-11 the en / nl Reference overview ... two sections": expect Skills and Agents only (and no Branding); now Hooks and Manifests follow; Branding was already missing.
  5. wiki.test.mjs:24 "the routes the browser tests walk are the pages of the build": the ten-pages list lacks branding, hooks, manifests.
- The tests of hooks and manifests pages themselves (routes, a11y of both pages, browser states) are QA's next scenario tests; the built pages have `data-hook-event`, `data-hook-group`, `data-hook`, `data-manifest-entry`, `data-plugin-section`, `data-count="hooks|hook-plugins|plugins"`.
- Not run: the person's visual judgment of D and A on long pages (hand-over weak point); the 160 KB font and 10 KB script budgets are unchanged by this build.
Missing: none
