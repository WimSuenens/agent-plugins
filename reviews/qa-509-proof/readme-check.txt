README.md section Documentation site against apps/site/src/data/pages.mjs and the build (QA, item 509)

Page tree (pages.mjs): 12 entries, every one with review.nl = draft; built pages: 24 (12 English at the root, 12 Dutch under /nl/)
Slugs: (home), getting-started, branding, how-the-factory-works, wayfinding, design, toolkit-and-discover, reference, skills, agents, hooks, manifests

README lines:
252: The site has twelve pages, six in English at the root and six in Dutch under `/nl/`:
267: Every Dutch page is a draft. On the Dutch Skills, Agents, Hooks and Manifests pages the plugin text (names, descriptions, commands, matchers, models, tools and manifest fields) stays English, marked `lang="en"`; a note above the entries says so.
310: `npm run build` writes the site to `apps/site/dist/`. It ends with `a11y: 24 pages checked, 0 violations` on today's twenty-four pages (twelve per language) when every page passes. The count is the number of pages built, so it moves when a page is added. A failed check exits non-zero and fails the build.
345: After a deploy, all twelve pages answer with 200 at their addresses: `/agent-plugins/`, `/agent-plugins/getting-started/`, `/agent-plugins/branding/`, `/agent-plugins/how-the-factory-works/`, `/agent-plugins/wayfinding/`, `/agent-plugins/design/`, `/agent-plugins/toolkit-and-discover/`, `/agent-plugins/reference/`, `/agent-plugi

Checks:
ok   the twelve addresses and their Dutch twins (README lines 254-265, 345): every slug of pages.mjs is listed, none missing, none extra
ok   build line (line 310): 'a11y: 24 pages checked, 0 violations', twenty-four, twelve per language; own build: a11y: 24 pages checked, 0 violations
ok   Dutch drafts (line 267): 'Every Dutch page is a draft'; pages.mjs: 12 of 12 entries are draft
FAIL page count (line 252): 'The site has twelve pages, six in English at the root and six in Dutch under /nl/': the tree has twelve pages in each language, 24 built (line 310 and the bullet list below say so). Should read twelve pages in each language, twenty-four in all.
