# Role file: ux-designer

Project rules, checks and knowledge for the ux-designer role, kept under version control. Only the ux-designer role reads this file and its skills folder, `docs/agents/skills/ux-designer/`.
It may add rules, checks and knowledge. It never lifts a protocol guard, an ownership rule or a one-way-door rule; such a line has no effect and the lead reports it.

## Rules and checks

- Prototype in the site's own shell: build the site (`cd apps/site && npx astro build`), take a built page of the same kind as the shell and write only the body; the real CSS, fonts and the three looks then apply. See `design/screens/494/build.mjs` for the pattern (rewrite the CSS font urls to relative, copy only the latin woff2 files).
- Screenshots and checks are scripted with Playwright from `apps/site/node_modules`, a static server on port 0 closed at the end; set the look and theme with `localStorage` keys `site-look` and `starlight-theme` through `addInitScript`.
- Run an axe pass (`@axe-core/playwright`) and an overflow / broken-heading check over every page, look, theme and width before handing over; a full run of about 190 pages takes 3 minutes, so start it in the background.

## Knowledge

- The site's CSS uses native nesting and `:root[data-look]` selectors: new rules go in `:root[data-look="d"] { ... }` blocks.
- A field list that repeats a value in most entries (a type that equals the label, "none") is noise at growth: drop the row when the label already says it.
- Sibling reference pages (Skills, Agents) are nearly unstyled: add structure with tokens only, never a new colour or size.

## Skills used
