<!-- factory:task developer 1 -->

# Brief: developer — 509
Goal: Add four hand-written pages to the documentation site, each in English and Dutch: How the factory works, Wayfinding, Design, and Toolkit and Discover, plus their entries in the page tree.
Inputs: ticket #509 (the four fields and the content decisions are in its body; read it with `gh issue view 509`); map #146 (Destination and Decisions so far); `design/direction.md` (the site's visual direction; the pages follow it, no new look); `apps/site/src/data/pages.mjs` and the existing hand-written pages `apps/site/src/content/docs/branding.md` and `.../nl/branding.md` (form, tone, front matter); `apps/site/src/components/RunDiagram.astro` and `apps/site/src/i18n/ui.mjs` (the diagram form and the UI strings); `docs/agents/docs-claims.md` (claims the hand-written pages make; the docs-writer adds rows later); the sources named per page below. Worktree `.claude/worktrees/509`, branch `item/509`. Install the site's dependencies from its lockfile (`npm ci` in `apps/site`) when `node_modules` is missing. Test commands: `node --test apps/site/test/*.test.mjs` and, from the repository root, `node --test tests/site/*.test.mjs` (pass the files, not the directory); the site's own build is `npm run build` in `apps/site`.
Constraints:
- **Public text.** Name no private project, product or customer anywhere in a page, a commit or the result. Say "a project" or "your project". Every sentence is a claim a reader can check against the plugins: write only what the sources below say. Backticked command and file names are checked by `tests/site/names.test.mjs`: they must exist.
- **Plain words, short.** A reader who has never used Claude Code plugins. Each page opens with what it is for in one or two sentences, then at most a handful of sections. Explain a term once where it first appears (one-way door, fog of war, hansei, A3). Pages in the same voice as `branding.md`.
- **How the factory works** (`how-the-factory-works`). The idea: the agents do the work, you decide only what cannot be undone (a one-way door). The roles in plain words, one line each: the lead, product owner, architect, UX designer, developer, QA engineer, security reviewer, devops, docs writer, and the integrator that orders the merges. The Lean loop in one picture of four steps: slice (work in thin pieces), board (status lives in one place), hansei (a short record after each item), A3 (one page per run that turns what was learned into one improvement). The picture reuses the form of the run diagram (a figure with an ordered list, drawings `aria-hidden`, the meaning in text), works in all three looks (G, D, A) and at phone width, adds no dependency and no script. Link to Getting started for the first command. Sources: `README.md` section The factory, `docs/agents/factory.md`, `plugins/factory/agents/*.md` (the `description` lines), `plugins/factory/skills/run/SKILL.md`, `plugins/factory/references/hansei.md` and `a3.md` (only to check what the terms mean).
- **Wayfinding** (`wayfinding`). What the plugin does: a large effort becomes a map of one-way doors; only those are settled first; the fog clears by shipping thin slices; a beachhead is the first thin slice that tests the doubtful decisions; reversibility sorts decisions by the cost of being wrong. List its skills with one line each and the order to use them. Source: `plugins/wayfinding/skills/*/SKILL.md` (frontmatter and the first sections) and the plugin's `plugin.json`. The factory's own use of the map stays on the factory page, one sentence and a link.
- **Design** (`design`). The design plugin: UX-psychology vocabulary graded by evidence, UI review that flags dark patterns, a design direction written as counted commitments, one screen designed from references, a design system built from mechanism, per-project setup. List its skills with one line each and a suggested order. Say in one sentence how it differs from Branding (the company's brand versus how a product looks) and link to the Branding page. Source: `plugins/design/skills/*/SKILL.md` and `plugin.json`.
- **Toolkit and Discover** (`toolkit-and-discover`). One short page with two small sections: `toolkit` (`source-to-pptx`) and `discover` (`debrief`), each with its install command and what it does in two or three sentences. A closing section credits `mattpocock-skills` (Matt Pocock's `mattpocock/skills`): the wayfinding, design and factory plugins build on its skills, which this marketplace fetches unmodified from upstream; link to the upstream repository. Sources: the two `plugin.json` files and `skills/*/SKILL.md`, `.claude-plugin/marketplace.json`, `README.md` lines 1-14.
- **Dutch.** Write natural Dutch ("je", plain words), not word-for-word translation. Keep product and command names in English as the existing Dutch pages do. Dutch page titles: choose short ones and keep them different from English where a good Dutch word exists. Every new Dutch page stays `review: { nl: "draft" }`; the owner reviews the Dutch once at the end.
- **Page tree.** Add four entries to `apps/site/src/data/pages.mjs`, children of Home, placed after Branding and before Reference in this order: how-the-factory-works, wayfinding, design, toolkit-and-discover. `seeAlso` links the neighbours that make sense (for example the factory page to Getting started and Wayfinding; Design to Branding). Add any UI string a page needs to `apps/site/src/i18n/ui.mjs` in both languages. No change to the look, the shell, or the existing pages' text.
- **Tests.** Tests under `tests/site/` belong to QA: where an existing test there goes stale because there are now twelve pages (page lists, tree order, counts), leave it and list the failing test names under Open questions; QA fixes them. Tests under `apps/site/test/` are yours: update them when a page count or list there changes. Run `node --test apps/site/test/*.test.mjs` and `npm run build` in `apps/site` (this runs the accessibility and performance checks) and make both pass.
- Commit your own paths; each commit starts with `#509 developer: <what>`. End each commit message with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to the file named on the Output line as soon as you start (`Status: working`) and keep Progress current.
Output: `work/509/02-result-developer.md` (draft result, protocol template), the eight page files, `apps/site/src/data/pages.mjs`, `apps/site/src/i18n/ui.mjs`, and `apps/site/src/styles/` for the picture's styles if it needs any.
Done: The eight pages exist and read well; the four entries are in the page tree in the order above; the picture works in the three looks; the applicable tests (`apps/site/test`, the site build with its checks) exit 0; the repo was searched (`grep -rn`) for other places that state the page list or page count (README, Home, Getting started, tests) and each is updated if yours or named under Open questions; the result lists changed files, the stale `tests/site/` tests by name, and open questions; Summary at most 10 lines.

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
- apps/site/src/styles/
- apps/site/test/
- tests/site/
- README.md
- docs/agents/docs-claims.md
- work/509/
- reviews/qa-509.md
- reviews/qa-509-proof/
shared: none
