<!-- factory:task developer 2 -->

# Feedback: developer — 509
Source: qa
Overturns: none
Findings:
1. `apps/site/src/styles/base.css` lines 317 to 322 (the `figure[data-run] [data-art]::after` draw animation and its container-query variant) — medium, blocks QA's verdict — the rule was written for the Home run diagram, but the Lean loop picture is also `figure[data-run]` (it has `data-loop`), so on `/agent-plugins/how-the-factory-works/` the strokes animate (`draw-right`) where `tests/site/look.test.mjs` "motion, no-preference: no animation outside Home and a transition is at most 0.3s" expects `none`. Required fix: the picture shows still. Scope the draw animation (and the delays on the `li:nth-child` lines) to the Home figure, for example with `[data-page="home"]` in front or `:not([data-loop])`, whichever fits the file's existing form; do not loosen or edit the test (it is QA's). The picture must still look finished without the animation, in the three looks, light and dark, at phone width. Read `reviews/qa-509.md` finding F1 for QA's reproduction.
2. Dutch Design page, "De skills" table (`apps/site/src/content/docs/nl/design.md`; QA's screenshot `reviews/qa-509-proof/design-nl-g-light-desktop.png`) — minor — the command column is narrow at 1280 px, so `/design:setup-design-skill` breaks mid-word over three lines. Make the command column hold a command on one line (a style rule for such tables, or a layout of the page that does); check the English Design and Wayfinding tables and the Dutch Wayfinding table for the same, and do not touch tables of the other pages.
Re-verify: run `node --test --test-concurrency=1 tests/site/look.test.mjs` (the full `tests/site` suite takes about 18 minutes: leave it to QA), `npm test` in `apps/site`, and `npm run build` in `apps/site` (a11y and performance checks stay green); take screenshots of the factory page's picture in looks G, D and A at 1440 and 390 px and of the Dutch Design table at 1280 px and read them. Never run the build while a test run is going: both write `apps/site/.astro`.
Constraints: you are a fresh agent: read your predecessor's result `work/509/02-result-developer.md`, and `docs/agents/roles/developer.md` (its notes on the content pipeline). Your own paths only; each commit starts with `#509 developer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/06-result-developer.md` as soon as you start (`Status: working`); Summary at most 10 lines. Public text: name no private project.
Output: `work/509/06-result-developer.md`, `apps/site/src/styles/`, and the page file if the fix needs it.

## Paths

Paths:
- apps/site/src/content/docs/how-the-factory-works.md
- apps/site/src/content/docs/nl/how-the-factory-works.md
- apps/site/src/content/docs/wayfinding.md
- apps/site/src/content/docs/nl/wayfinding.md
- apps/site/src/content/docs/design.md
- apps/site/src/content/docs/nl/design.md
- apps/site/src/content/docs/toolkit-and-discover.md
- apps/site/src/content/docs/nl/toolkit-and-discover.md
- apps/site/src/data/pages.mjs
- apps/site/src/i18n/ui.mjs
- apps/site/src/lib/rehypePage.mjs
- apps/site/astro.config.mjs
- apps/site/src/styles/
- apps/site/test/
- docs/agents/roles/developer.md
- tests/site/
- README.md
- docs/agents/docs-claims.md
- work/509/
- reviews/qa-509.md
- reviews/qa-509-proof/
shared: none
