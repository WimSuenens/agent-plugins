# Result: developer — 436
Status: done
Abnormality: 1 — qa-engineer test AC-7 in wiki.test.mjs counts links that are not shown as Tab stops and fails on a build that follows the contract — tests/site/wiki.test.mjs:68
Abnormality: 1 — qa-engineer harness siteCopy links node_modules from the system temp folder, so Starlight fixture builds fail there and needed a TMPDIR workaround — tests/site/lib.mjs:159
Progress:
  Done: build (198b37d), font order and own tests (26d414a), theme with blocked storage (c691f26), role note (f82c9f0), all runs, this result
  Next: none; QA and security verification
Summary:
- Step 1 is built in apps/site: Starlight with its routing and sidebar, look G light and dark on all ten pages, search off, no home page, other looks or switcher.
- Starlight assumptions: A1 to A4, A6 and A7 hold; A5 cannot be reached. Only the "how" differs: the Sätteri processor stays (Starlight supports it), and the built html says `data-theme="dark"`, so colours without scripts come from the site's CSS.
- Targeted: shell.test.mjs 41 of 41 and look.test.mjs 55 of 55 pass. In apps/site `npm ci`, `npm test` (32 of 32) and the build pass, accessibility 0 violations on 10 pages. `bash tests/run.sh` passes.
- Whole site suite, 334 tests, with `TMPDIR` set to a folder in the work tree: 326 pass, 1 skipped, 6 fail (AC-7, question 1), and AC-16 failed only because that folder sat in the work tree (passes alone after removing it).
- With the default temp folder 9 fixture builds fail as well (question 2). Real builds are not affected.
- New packages: starlight 0.43.2 (MIT), markdown-remark 7.3.10 (MIT), jetbrains-mono 5.3.1 (OFL-1.1). With transitive dependencies: 182 new lockfile entries, about 39 MB installed.
- Run, in apps/site: `npm ci && SITE_BASE=/agent-plugins npm run build && npx astro preview` (stop it with Ctrl+C). No server of mine is left running.
- Seen by eye: four screenshots (laptop light and dark, phone closed and menu open); no side-by-side comparison with the prototype.
Artifacts: apps/site/astro.config.mjs, apps/site/package-lock.json, apps/site/package.json, apps/site/public/favicon.svg, apps/site/src/components/AgentsBody.astro, apps/site/src/components/Breadcrumb.astro, apps/site/src/components/ComponentPage.astro, apps/site/src/components/Home.astro, apps/site/src/components/Icon.astro, apps/site/src/components/LangSwitcher.astro, apps/site/src/components/ReferenceOverview.astro, apps/site/src/components/SkillsBody.astro, apps/site/src/components/TocList.astro, apps/site/src/components/starlight/ContentPanel.astro, apps/site/src/components/starlight/Footer.astro, apps/site/src/components/starlight/Header.astro, apps/site/src/components/starlight/MarkdownContent.astro, apps/site/src/components/starlight/PageFrame.astro, apps/site/src/components/starlight/PageSidebar.astro, apps/site/src/components/starlight/PageTitle.astro, apps/site/src/components/starlight/Sidebar.astro, apps/site/src/components/starlight/SkipLink.astro, apps/site/src/components/starlight/ThemeProvider.astro, apps/site/src/components/starlight/TwoColumnContent.astro, apps/site/src/content.config.mjs, apps/site/src/content/docs/getting-started.md, apps/site/src/content/docs/nl/getting-started.md, apps/site/src/data/pages.mjs, apps/site/src/i18n/ui.mjs, apps/site/src/lib/componentPaths.mjs, apps/site/src/lib/contentHtml.mjs, apps/site/src/lib/langScript.mjs, apps/site/src/lib/pages.mjs, apps/site/src/lib/rehypePage.mjs, apps/site/src/lib/route.mjs, apps/site/src/lib/toc.mjs, apps/site/src/pages/[component].astro, apps/site/src/pages/index.astro, apps/site/src/pages/nl/[component].astro, apps/site/src/pages/nl/index.astro, apps/site/src/styles/base.css, apps/site/src/styles/tokens.css, apps/site/test/pages.test.mjs, docs/agents/roles/developer.md
Decisions:
- Component pages below Home come from one single-segment `[component]` route per language / one file per page / minutes.
- Starlight's code highlighter is off and the site builds the code figure itself / restyling the highlighter / an hour.
- The lede, steps and "your turn" mark are set on the rendered HTML of a hand-written page / a plugin over the Markdown tree / an hour.
- The sidebar override renders Starlight's list without its state persistence and mobile footer / keep both / minutes.
- On a phone the theme control is icon-only, the select lying over the drawing / a second row in the top bar / minutes.
- Without scripts the theme control and menu button are hidden / shown but dead / minutes.
- The theme script is overridden so that blocked storage still follows the system / Starlight's own / minutes.
- Starlight's link prefetching is off / prefetch every link / minutes.
- Only the latin and latin-ext font subsets are shipped / every subset / minutes.
- The favicon is a new drawing of my own (a prompt mark on G's green), since every page links one / another drawing / minutes.
- "Copied" shows for 2 seconds / up to 3 / minutes.
Open questions:
1. For qa-engineer, tests/site/wiki.test.mjs "AC-7 ... with scripts off" (6 routes): it counts every `a[href]` and `button` as a Tab stop, also the links of the closed narrow-screen "On this page" and hidden buttons (skills page: 65 counted, 40 shown). Tab wraps and the tree is seen twice. Count shown elements only, or stop at the first repeat.
2. For qa-engineer, tests/site/lib.mjs `siteCopy`: Astro cannot compile Starlight's component styles when the copy and the linked node_modules share no parent folder. Fails: a11y AC-26; pages AC-2/13/21, "component page is added", AC-11, AC-4 unknown component, AC-22, "steps: true", AC-3; section AC-12. With `TMPDIR` set to a folder in the work tree they all pass. Put the copy where it shares a parent with the site and trips no work-tree check, or copy node_modules.
3. For docs-writer: the README section on the documentation site is stale (contract 436 changed expectations, section 5). A page now needs `title` front matter, both languages and files under `src/content/docs/`.
4. For security-reviewer: new in the output are Starlight's scripts, a sitemap, canonical and social meta tags and a generator tag with the Starlight version; the search package is installed but unused; hand-written pages pass through `set:html` after rendering (repository content only); Copy writes the clipboard.
5. Known limit: with all storage blocked, Starlight's theme select logs a page error and does not switch.
Missing: none
