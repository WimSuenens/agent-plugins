# Contract 436 — The documentation site on Starlight: routing, languages, page tree and shell (step 1)

Slice [#436](https://github.com/WimSuenens/agent-plugins/issues/436), step 1 · Map [#431](https://github.com/WimSuenens/agent-plugins/issues/431) · Site map [#146](https://github.com/WimSuenens/agent-plugins/issues/146) · [ADR 0031](../docs/adr/0031-the-documentation-site-is-a-starlight-site-with-its-own-theme-and-switchable-looks.md) · Siblings: [look G](436-look-g.md), [changed expectations](436-changed-expectations.md)

## Paths

Paths:
- apps/site/
- tests/site/
- contracts/436-starlight-shell.md
- contracts/436-look-g.md
- contracts/436-changed-expectations.md
- contracts/156-site-skeleton.md
- contracts/188-page-tree.md
- contracts/188-wiki-components.md
- contracts/244-inline-names-check.md
- docs/adr/
- CONTEXT.md
- README.md
shared: CONTEXT.md, adr-number

No path under `plugins/factory/` changes, so there is no factory release. `.github/workflows/site.yml` does not change: `npm ci`, the Chromium install, `npm test`, `npm run build` and the upload of `apps/site/dist` all stay. `apps/site/package-lock.json` is the only lockfile that changes. `apps/site/scripts/a11y-check.mjs` and `contracts/188-a11y-landmarks.md` do not change.

**In step 1:** Starlight, look G in light and dark on every page, search off. **Out:** the new home page (command block, run diagram, tiles, primary button, new home copy, home motion), looks D and A, the Look switcher, performance budgets ([#439](https://github.com/WimSuenens/agent-plugins/issues/439)).

Every page is public: a plain GET, no authentication. The site has no other network operation. Equality checks between two pages (English and Dutch, two builds) have no per-call stamped field except the hashed asset file names under `_astro/`, which are left out of a comparison.

## 1. Starlight assumptions and dependencies

| Dependency | Version | Licence | Note |
|---|---|---|---|
| `@astrojs/starlight` | 0.43.2 | MIT | peers `astro ^7.2.10` (installed 7.4.11) and `@astrojs/markdown-remark ^7.3.0` |
| `@astrojs/markdown-remark` | in the range `^7.3.0` | unverified, developer checks | required by the peer range |
| `@fontsource/jetbrains-mono` | 5.3.1 | OFL-1.1 | look G's font, weights 400, 500, 700 |

Versions and licences of the first and third come from the lead's registry lookup. Sizes are the developer's to measure and report in its result.

Everything below about Starlight is an **assumption, unverified, developer checks against the installed package** before building:

- A1 a `docs` content collection under `src/content/docs/`, with the root locale at the top and Dutch under `nl/`; each file needs a `title` in its front matter.
- A2 options for locales (root locale), `sidebar` items with `link`, `label`, `translations` and nested groups, component overrides, custom CSS, switching search off, switching the 404 route off, switching heading anchor links off.
- A3 a `StarlightPage` component gives a custom page under `src/pages/` the same shell, with headings passed in.
- A4 the default layout can be rearranged by overrides so that "On this page" follows `main` in the markup.
- A5 an untranslated page is served in Dutch with the English text (section 3 makes this unreachable).
- A6 theme is `data-theme` on `<html>`, chosen with a select (`light`, `dark`, `auto`); breakpoints are 50rem and 72rem.
- A7 asides can be written in Markdown with a title (`:::note[Title]`).

**Stop rule.** A wrong assumption that only changes *how* is adapted and named in the developer's result. A wrong assumption that makes a behaviour or hook of these contracts reachable only by replacing Starlight's routing or its sidebar is a question to the lead: it contradicts an *Under test* line of #436.

**Allowed customisation:** Starlight's options, custom CSS, component overrides and custom pages. **Not allowed:** a catch-all route file of the site's own (`[...x]`), a content loader that bypasses the docs collection, or a navigation tree rendered by the site's own component in place of Starlight's sidebar list.

**Markdown processor.** The site may move from Sätteri to the processor Starlight needs; `@astrojs/markdown-satteri` is then removed. Whatever the processor, section 3's behaviours hold (base prefix on content links, heading ids unchanged, fenced text unchanged).

## 2. Seams

Commands and environment are unchanged: `npm run build:site`, `build`, `check:a11y`, `test`; `SITE_BASE`, `SITE_OUT_DIR`, `PLUGINS_DIR`. QA tests the built output.

Build output:

- Exactly the ten pages of today, at today's URLs: `/agent-plugins/{,getting-started/,reference/,skills/,agents/}` and the `nl/` twins. No `404.html`.
- No search: no search button or field, no `dialog`, no `pagefind` folder in the output, no search keyboard shortcut.
- No request to another origin from any page (fonts, scripts, styles, images). No `astro-island`. Starlight's scripts and the copy button's script are allowed; the one-script rule of 156 section 6 ends here (this fires the deferral #439 holds).
- Every local `href` and `src`, the head's included (favicon, sitemap), starts with the base and answers 200.

## 3. Pages, content and the page tree

`src/data/pages.mjs` stays the one source of slugs, labels, nesting, see-also and Dutch review status.

- **Hand-written pages** are served by Starlight's own route from `src/content/docs/<slug>.md` (English) and `src/content/docs/nl/<slug>.md`. `src/content/pages/` is gone.
- **Component pages** (Home, Reference, Skills, Agents) are custom pages under `src/pages/` that render through `StarlightPage`. Adding one stays two edits (tree entry and registry key). Their body markup and `data-` hooks (225 section 3) are unchanged.
- **Every page exists in both languages.** `title.nl` is required, so no fallback page and no "not translated" notice is ever built. `alsoListedIn` is removed.
- **Front matter** of a content file: `title` (equal to the page tree's heading for that language) and optionally `steps: true` ([look G](436-look-g.md) section 5). No other key.
- Content stays free of layout markup (the 188 lint is unchanged). Links are written site-root relative and built with the base.

Build faults (`npm run build:site` exits non-zero and prints the line; no absolute path in it). Unchanged faults of 188 section 5 keep their text. New or changed:

| Fault | Line |
|---|---|
| no Dutch title | `pages: <slug>: missing Dutch title` |
| missing content file | `pages: <slug>: missing content file src/content/docs/<slug>.md` (or `.../nl/<slug>.md`) |
| any other file under `src/content/docs/` (also `.mdx`, also deeper folders) | `pages: content file src/content/docs/<path> has no page tree entry` |
| front matter title differs | `pages: src/content/docs/<path>: title does not match the page tree` |
| other front matter key | `pages: src/content/docs/<path>: front matter key "<key>" is not allowed` |

Removed faults: `parent "<p>" has no <L> page`, `alsoListedIn conflicts with title.<lang>`, `review status on a page with no Dutch title`. A content file with no `title` at all fails the build (any message that names the file). The line `pages: dutch drafts: ...` is still printed once, unchanged.

## 4. Shell hooks (every page)

Document order in `body`: skip link, `header`, the tree, `main`, "On this page". CSS never draws them in another order.

| Hook | Rule |
|---|---|
| `html` | `lang` `en` or `nl`; `data-look="g"` ([look G](436-look-g.md) section 2) |
| `title` element | as today: `Agent plugins - Home`, `Agent plugins - Thuis`, else `<heading> - Agent plugins` |
| skip link | the first focusable element, `href="#_top"`, text "Skip to content" / "Naar de inhoud"; after activating it, the next Tab lands inside `main` |
| `header[data-test="topbar"]` | in this order: `nav[data-nav="site"]` (name "Main" / "Hoofdmenu") holding one link, the brand "Agent plugins", to that language's Home; the language pair; the theme control; the GitHub link. No Reference link, no search. |
| `nav[data-nav="language"][data-lang-switcher]` | exactly one per page; name "Language" / "Taal"; two links with `data-lang`, `hreflang`, `lang`, visible text `EN` and `NL`, accessible text "EN English" and "NL Nederlands"; `aria-current="true"` on the page's language; each goes to the same slug in that language |
| theme control | a labelled `select` with the values `light`, `dark`, `auto` |
| GitHub link | `href="https://github.com/WimSuenens/agent-plugins"`, accessible name "Repository on GitHub" / "Repository op GitHub", icon only |
| `nav[data-nav="pages"]` | `aria-label` "Pages" / "Pagina's"; section 5 |
| `main` | exactly one; one `h1` with `id="_top"` |
| inside `main`, in order | `nav[data-nav="breadcrumb"]` (188 section 3, unchanged); `p[data-draft-notice]` on a draft Dutch page; the `h1`; `[data-page-body]`; `nav[data-nav="see-also"]` when it has entries; the previous and next links `a[rel="prev"]`, `a[rel="next"]`; a `footer` with the footer line |
| `[data-page-body]` | holds the page's own content and no other part of the shell (`details[data-toc]` may sit inside it or between the `h1` and it); no `section` element of the shell lies inside `main` |
| `nav[data-nav="contents"]` | outside `main`, after it; accessible name "On this page" / "Op deze pagina"; one link per `h2` and `h3` of `main`, `h3` nested; no entry for `#_top`; absent when the page has no `h2`. Its visible label may be a heading element. |
| `details[data-toc]` | the narrow-screen form of the same list: present exactly when the nav is, closed by default, `summary` "On this page" / "Op deze pagina", same links in the same order, not a `nav`, placed after the `h1` and before the page's first `h2` |

At 1152px (72rem) and wider the `contents` nav is shown and `details[data-toc]` is not; below it, the reverse. No other "On this page" control is shown.

`nav[data-nav="breadcrumb"]` and the pages nav each hold exactly one `aria-current="page"`. The unchanged accessibility check passes on all ten pages. When it fails on a Starlight element, the markup changes, never the check.

## 5. Navigation tree, previous and next

The sidebar is Starlight's, fed from the page tree at config time. Rule: Home first; each of its children in tree order; a page without children is a link; a page with children is an open group labelled with its title, holding the page's own link first and then its children.

Expected links of `nav[data-nav="pages"]`, in order (English; Dutch the same with `nl/` URLs and Dutch labels): Home, Getting started, then group **Reference**: Reference, Skills, Agents. `aria-current="page"` is on the current page only. The tree never links to a missing page.

Previous and next follow the same order: Home (next Getting started), Getting started (Home, Reference), Reference (Getting started, Skills), Skills (Reference, Agents), Agents (previous Skills), each within its language.

**Phone (below 800px, 50rem).** The tree and the theme control are hidden behind one button with `aria-expanded` (name "Menu"), the last item of the top bar; pressing it shows them and pressing it again hides them. The language pair stays in the top bar; the GitHub link is hidden. With scripts off, every tree link is still visible and works at every width, and the menu button is not shown.

## 6. Languages, theme and accessibility behaviour

- The remembered language is unchanged: the table of 156 section 6 (key `site-lang`, redirect only at the English Home, `data-lang-pending`) still holds in every row. The script is inline in `head`.
- The theme follows the system until the reader chooses; the choice holds across reload, pages and languages; no wrong theme paints first. With scripts off, the colours follow the system.
- After following a fragment link, the heading is not covered by the top bar.
- `prefers-reduced-motion: reduce`: every element has zero transition and animation duration and no smooth scrolling.
- The build's accessibility check sees the light theme only. QA's own contrast test covers dark.

## 7. Worked example

`GET /agent-plugins/nl/getting-started/` answers 200:

```html
<html lang="nl" data-look="g" data-theme="light">
 <body>
  <a href="#_top">Naar de inhoud</a>
  <header data-test="topbar">
   <nav data-nav="site" aria-label="Hoofdmenu"><a href="/agent-plugins/nl/">Agent plugins</a></nav>
   <nav data-nav="language" data-lang-switcher aria-label="Taal">
     <a data-lang="en" hreflang="en" lang="en" href="/agent-plugins/getting-started/">EN <span>English</span></a>
     <a data-lang="nl" hreflang="nl" lang="nl" href="/agent-plugins/nl/getting-started/" aria-current="true">NL <span>Nederlands</span></a></nav>
   <label>Thema <select><option value="dark">…</option><option value="light">…</option><option value="auto">…</option></select></label>
   <a href="https://github.com/WimSuenens/agent-plugins">(icon, "Repository op GitHub")</a>
  </header>
  <nav data-nav="pages" aria-label="Pagina's">Thuis, Aan de slag (current), Naslag: Naslag, Vaardigheden, Agenten</nav>
  <main>
   <nav data-nav="breadcrumb" aria-label="Kruimelpad">Thuis / Aan de slag</nav>
   <p data-draft-notice>Deze vertaling is een concept …</p>
   <h1 id="_top">Aan de slag</h1>
   <div data-page-body>… <details data-toc><summary>Op deze pagina</summary>…</details> …</div>
   <nav data-nav="see-also">Thuis, Naslag</nav>
   <a rel="prev" href="/agent-plugins/nl/">…</a> <a rel="next" href="/agent-plugins/nl/reference/">…</a>
   <footer>Gegenereerd uit de pluginbestanden in de repository.</footer>
  </main>
  <nav data-nav="contents" aria-labelledby="…">four step links</nav>
 </body>
</html>
```

Build fault example: removing `nl:` from the `skills` title gives `pages: skills: missing Dutch title`.

## 8. Criteria map

| Criterion (#436 and the brief) | Where |
|---|---|
| English at the root, Dutch at `/nl/`, remembered choice | sections 2, 3, 6 |
| generated reference pages | section 3 (component pages) |
| page-tree navigation | sections 3, 5 |
| draft marking of unreviewed Dutch pages | sections 3, 4 |
| `/agent-plugins/` base path | section 2 |
| accessibility check kept as it is | sections 4, 6 |
| Starlight routing and navigation used, not replaced | sections 1, 3, 5 |
| search off | section 2 |
| content free of layout markup | section 3 |
| new dependencies named | section 1 |
| look G, light and dark, every page; direction lines | [look G](436-look-g.md) |
| phone: commands usable, copy, navigation not filling the first screen | section 5, [look G](436-look-g.md) sections 3, 4 |
| supersedes ADR 0022 | ADR 0031 |
