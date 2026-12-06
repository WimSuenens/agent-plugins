# Contract 436 — Expectations this change makes untrue

Slice [#436](https://github.com/WimSuenens/agent-plugins/issues/436), step 1 · Siblings: [Starlight shell](436-starlight-shell.md), [look G](436-look-g.md)

## Paths

Paths:
- tests/site/
- apps/site/test/
- contracts/436-changed-expectations.md
shared: none

## 1. Seam

The files under `tests/site/` (QA's), `apps/site/test/` (the developer's), the older contracts and the prose that states the old site. Expected behaviour: after QA's update, `node --test tests/site/` passes on the built site and no test states an old rule. Found by reading; no test was run.

## 2. `tests/site/` (QA)

| File | Check | Now | After |
|---|---|---|---|
| `section.test.mjs` | "AC-9 the branch changes under apps/site/ only the contracts' Paths" | frozen shell, 225's paths only | slice guard of #225: remove; it fails on this branch |
| `section.test.mjs` | tree nesting (AC-10), top bar link and "AC-13", "AC-18" one script | nested under Home; Reference link in the top bar; one script | shell sections 4, 5, 2 |
| `section.test.mjs` | overview (AC-11) | all of `main` | scope to `[data-page-body]` (previous/next and footer are in `main`) |
| `oracle.mjs` | `checkPage`, `tree()` | tree depth, `alsoListedIn`, contents inside `main`, `.skip-link`, Reference in top bar, `details` 0, one script | shell sections 4, 5; one `details[data-toc]` where there is an `h2` |
| `lib.mjs` | `readPage` tree items, `order`, `mainContains` | every `li` has an `a` | group items have none; "On this page" follows `main` |
| `pages.test.mjs` | two route files `[...slug].astro` | asserted | no catch-all route (shell section 1) |
| `pages.test.mjs` | English-only fixtures (credits, see-also drop, parent without Dutch, `alsoListedIn`) | allowed | `missing Dutch title`; every fixture page has both languages |
| `pages.test.mjs`, `a11y.test.mjs`, `agents.test.mjs`, `getting-started.test.mjs`, `names.mjs`, `names.test.mjs` | content under `src/content/pages/<lang>/`, no front matter | | `src/content/docs/` and `docs/nl/`, with `title`; `handWrittenPages` must read the English files at the top of `docs/` |
| `routes.test.mjs` | switcher text "English" / "Nederlands"; "exactly one inline head script", no script file | | "EN English" / "NL Nederlands"; shell section 2 |
| `switcher.test.mjs` | 320px: every top-bar link visible, at least 4, "Naslag" among them; AC-15 top-bar Reference link | | brand, EN, NL visible; GitHub hidden; no Reference link |
| `look.test.mjs` | `--color-*`, `--measure`, `color-scheme: light`, serif, rules and no boxes, no font file | editorial look | look G sections 2, 3, 6 |
| `look.test.mjs` | skip link `#main`, `main` `tabindex="-1"`, switcher after the Reference link, every `a[href]` reachable | | `#_top`; links inside a closed `details` or a hidden column are not reachable; add the dark theme to the contrast walk |
| `look.test.mjs` | never smooth scrolling; source scan of built CSS for unguarded motion | | rendered checks only (the built CSS holds the library's): look G section 7 |
| `wiki.test.mjs` | no `details`, one script; tree open above `main` at 320px; breakpoint 48rem; skip to `main`; contents inside `main`; no `class` or `div` in built content | | shell sections 4, 5; look G sections 3, 4 (breakpoints 50rem and 72rem) |
| `reference.test.mjs` | `nav[aria-label="On this page"]` | `aria-label`, nested `ol` | select `nav[data-nav="contents"]` (name by label or labelledby; list may be `ul`) |

Expected to stay true (unverified until run): `workflow.test.mjs`, `links.test.mjs`, the generator and loader checks of `reference.test.mjs` and `agents.test.mjs`, the storage and redirect rows of `switcher.test.mjs`, the landmark faults of `a11y.test.mjs`.

## 3. `apps/site/test/` (developer)

`pages.test.mjs` (content paths, languages, the Markdown step, `alsoListedIn`) and `ui.test.mjs` (new keys) follow the shell contract.

## 4. Older contracts

| Contract | No longer true | Still true |
|---|---|---|
| 156 site skeleton | sections 2, 4, 5 (labels), 6 (one script), 8; route files | routes, the language table of section 6, entry markup of section 9 |
| 188 page tree | optional Dutch, `alsoListedIn`, content location, no front matter, route files, Sätteri step | data fields, validation of slugs, parents and see-also, drafts |
| 188 wiki components | sections 1, 2, 4, 7, 8 | breadcrumb, draft notice, see-also |
| 188 a11y landmarks, 156 a11y check, 156 generator, 156 deploy, 225 agents loader | nothing | all |
| 225 reference section | its frozen-files rule was for that slice | page content and hooks |
| 244 inline names check | the content folder | the rules |

The architect adds a "superseded in part by 436" line to the 156 skeleton, both 188 contracts and 244.

## 5. Stale texts

| Where | Text now | Role |
|---|---|---|
| `README.md`, *Documentation site* | the wiki shell list (tree open below 48rem, contents, the switcher "is the only script"), `src/content/pages/`, "no front matter", "`nl` optional", "a page without a Dutch title gets no Dutch version" | docs-writer |
| `CONTEXT.md`, *Documentation site* | editorial look, ADR 0022 | architect (this slice) |
| `docs/adr/0022` | `status: accepted` | architect (this slice) |
| comments in `apps/site/` naming the 188 contracts | old seams | developer |

Searched with `git grep -n` (role files and skills folders excluded) for: `content/pages`, `navigation tree`, `wiki shell`, `editorial`, `top bar`, `language switcher`, `breadcrumb`, `0022`; over `tests/site` and `apps/site/test` also `#main`, `skip-link`, `details`, `scripts`, `alsoListedIn`, `color-scheme`, `woff`, `Naslag`, `smooth`, `48rem`, `[...slug]`. `docs/requirements/` and `docs/research/` record past slices and stay.

## 6. Worked example

`look.test.mjs`, "AC-19 no font file in the output": now `allFiles(dist)` holds no `woff`. After: opening a page requests only `woff2` files of JetBrains Mono, from the site's own origin.
