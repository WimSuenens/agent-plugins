# Hand-over: Hooks and Manifests pages (#494)

> Note from the lead, before merge: the built prototype (`prototype/`) and the screenshots (`shots/`, `second-pass/`, about 10 MB) were left out of the repository. The generator and check scripts in this folder rebuild them (`cd apps/site && npx astro build`, then `node design/screens/494/build.mjs`, `shots.mjs`, `check.mjs`). The Screenshots table below names files that no longer exist; `reviews/qa-494-proof/` holds the proof of the build.

Two new pages under Reference on the documentation site, in English and Dutch, in looks G, D and A, light and dark. Design only: nothing under `apps/site/` or `plugins/` was edited.

## Prototype

- Entry point: `design/screens/494/prototype/index.html` (a map of all pages and states). Open it from disk or from any static server.
- Pages: `prototype/en/` and `prototype/nl/`, `index.html` (the Reference overview with the two new sections), `hooks-{real,growth,empty}.html`, `manifests-{real,thin,growth,minimal}.html`. The Look and theme controls and the EN / NL pair work. Links to pages that already exist point to the live site.
- The pages use the site's real shell, tokens, fonts and the three looks: `build.mjs` takes the shell from a built site page (`apps/site/dist`) and writes the page bodies. The only new CSS is `design/screens/494/proto.css` (about 70 lines, tokens only, no new colour or size); it moves into `base.css`, `look-d.css` and `look-a.css`, each part beside its look.
- Rebuild: `cd apps/site && npx astro build`, then from the repository root `node design/screens/494/build.mjs`, `node design/screens/494/shots.mjs`, `node design/screens/494/check.mjs`.
- Where the pages sit: page tree entries `hooks` and `manifests`, both with parent `reference`, after `skills` and `agents` (tree: Reference, Skills, Agents, Hooks, Manifests). Titles: Hooks / Hooks, Manifests / Manifesten. See-also: Hooks shows Manifests and Reference; Manifests shows Hooks and Reference. Previous / next follow the tree order: Agents, Hooks, Manifests (Agents gains a "Next: Hooks"). The Reference overview gets two sections, Hooks and Manifests, built like Skills and Agents (h2, one line, count sentence, link), and a longer intro sentence. Home keeps its Skills and Agents links: the direction fixes them and adding two needs the owner.
- New UI strings (English and Dutch) are in `build.mjs`, object `ui`, to be copied into `apps/site/src/i18n/ui.mjs`.

## Screenshots

All in `design/screens/494/shots/`, named `<page>-<state>-<lang>-<look>-<theme>-<width>.png` (`phone` is 390 px, `desktop` 1280 px, full page). `index` is the Reference overview.

| Set | Files |
|---|---|
| Look G, light and dark, phone and desktop, every state | `hooks-{real,growth,empty}-en-g-{light,dark}-{phone,desktop}.png`, `manifests-{real,thin,growth,minimal}-en-g-{light,dark}-{phone,desktop}.png` |
| Looks D and A, light, phone and desktop, real and growth | `hooks-{real,growth}-en-{d,a}-light-{phone,desktop}.png`, `manifests-{real,growth}-en-{d,a}-light-{phone,desktop}.png` |
| Dutch at phone width (G, light) | `hooks-real-nl-g-light-phone.png`, `manifests-real-nl-g-light-phone.png`, and extra `hooks-growth-nl-g-light-phone.png` |
| Reference overview, three looks, light | `index-en-{g,d,a}-light-{phone,desktop}.png` |

Checks over all 16 pages in all three looks, both themes, both widths (192 runs): no horizontal overflow, no heading broken inside a word, no axe violation (WCAG 2 A and AA, contrast included). Result of the last run is in the result file.

## States

- **Real data (hooks)**: today's `hooks.json`: plugin `factory`, event `PreToolUse`, one group with matcher `Read|Grep|Glob|Bash|Edit|Write` shown as six chips, one command. Count sentence "Hooks in total: 1. Plugins with hooks: 1." This is also the **thin** state: today has one hook.
- **Growth (hooks)**: today's hook plus two sample plugins (names start with `sample-`, invented): several events (PreToolUse, PostToolUse, SessionStart, UserPromptSubmit, Stop, Notification), several matcher groups under one event, two hooks in one group, a regex matcher (`mcp__.*`, shown as one value), no matcher (shows "none"), a 190-character command with three long paths, a `prompt` hook, timeouts. The On this page list shows plugin and event.
- **Empty (hooks)**: no plugin has hooks. Count "0 / 0", a note "No plugin in this marketplace has hooks yet.", no On this page list. A plugin without hooks inside a marketplace that has others is simply not listed (as Skills and Agents do), and the count says "Plugins with hooks".
- **Real data (manifests)**: the six real `plugin.json` files, in alphabetical order, one section per plugin.
- **Thin (manifests)**: one plugin (`toolkit`) alone.
- **Growth (manifests)**: the six real plus three sample plugins: 400-character description, long domain, a 50-character author name with link and e-mail, long homepage and repository URLs, five dependencies, sixteen keywords, an extra field `minClaudeCodeVersion` (shown with its raw key), a plugin with only licence and keywords, one with an author without a link.
- **Minimal (manifests)**: a manifest with only `name` and `description`: no empty rows, no dl.
- **Error**: there is no runtime error screen. A plugin file the build cannot read or parse fails the build (with the file name in the message); the site never shows a partial page. Not designed, on purpose.

## Data map

Hooks (`plugins/<plugin>/hooks/hooks.json`; plugin name from the folder):

| Element | Source |
|---|---|
| h2 (id = plugin name) | the plugin folder name (`lang="en"` in NL) |
| h3 (id = `<plugin>-<event>` slug) | each key of `hooks`, e.g. `PreToolUse` |
| one box (`data-hook-group`) | one element of the event's array |
| Matcher row | `matcher`: a plain list of names split on `|` becomes chips; any other text (regex, `*`) is one value; absent or empty shows "none" |
| one `li` of the box (`data-hook`) | one element of `hooks` in the group |
| Command row (code, with the site's command / argument / quoted-string split) | `command` when `type` is `command` |
| Prompt row | `prompt` when `type` is `prompt` |
| Type row | only when the type is neither (the raw `type` value); for command and prompt the row label already says it |
| Timeout row, "30 s" | `timeout` (seconds), only when present |
| count sentence | number of `hooks` elements in total; number of plugins with at least one |

Manifests (`plugins/<plugin>/.claude-plugin/plugin.json`), one section per plugin, ordered by name:

| Element | Source |
|---|---|
| h2 | `name` |
| paragraph | `description` |
| Version | `version`, when present |
| Domain | `domain` |
| Author | `author.name`, a link when `author.url` exists, plus `author.email` as a mailto link when present |
| Homepage, Repository | `homepage`, `repository` (a string or `.url`), link text without the scheme |
| License | `license` |
| Depends on | `dependencies`; a name that is another manifest of this page links to its section, others are plain |
| Keywords | `keywords` |
| any other top-level string field | a row labelled with the raw key (in code), so a new field shows without a site change |
| count sentence | number of manifests |

A row whose field is absent is not drawn. Fields that are objects or lists other than the above are not shown (Free).

## Fixed

- The direction: one markup for three looks; no new colour, size, font or icon; radius 0 in G and A, D's 10 px code, 12 px notes; D without boxes, A ruled with `line-strong` code borders; G's colour split of a command (command in link colour, arguments in text colour, quoted strings in `you`; A: strings muted; D: none).
- The shell and page order of the sibling pages: title, lede, On this page (a disclosure on narrow screens), count sentence, Dutch "entries are in English" line, sections, see also, previous / next, footer; English data kept in English (`lang="en"` on names, commands and descriptions in the Dutch pages); the Dutch pages marked draft.
- Structure: h2 per plugin, h3 per event on Hooks; on Manifests h2 per plugin and no h3; one `dl` of label and value per box; the command is the only block with a code-block look.
- Fields are labelled in the reader's language; names, events and commands are not translated.
- The page tree position and order (Reference, Skills, Agents, Hooks, Manifests) and the Reference overview sections.
- Texts in `ui` (English and Dutch) as in the prototype, except where the developer must adapt a sentence's grammar; "Hooks" stays "Hooks" in Dutch, Manifests is "Manifesten".

## Free

- The names of the data attributes and the exact element tags, as long as the reading order and the fields above stay the same; the `data-` hooks the QA tests need.
- How a hook of another type than `command` or `prompt` is shown (the prototype shows a Type row only); how fields that are objects are left out or shown.
- Whether `aria-label`s name the matcher boxes (the prototype leaves them unnamed).
- The value of the dl label column (10.5 rem, stacked below 40 rem) and the gaps, within the direction's spacing.
- Whether the plugin sections get the rule between them also on Skills and Agents (the prototype adds it to the two new pages only).
- How the build reads the files and how it orders plugins (the prototype uses alphabetical).

## Weak points

- "Matcher: none" repeats in a long list of hooks without a matcher; it says "applies to every use" only by being absent. A shorter marker would lose that.
- Skills and Agents lists the tools as a column of chips; here lists run in a wrapping line. The two kinds of page now differ; the Agents tools list would be better as the wrapping line (not part of this item).
- On a phone a path longer than the line breaks inside the word after the last `/` or `-` that fits; a hook command with one very long argument still breaks mid-word.
- The extra Manifests field with the raw key (`minClaudeCodeVersion`) is a stand-in for a field the real files do not have today; its look is not judged on real data.
- D's lede runs straight into the count sentence (as on Agents today); not touched.
- Only two review rounds with my own critique; the person's judgment of look D and A on the long pages is what is missing.

## Not checked

- Real keyboard and screen-reader use; only the axe rules and a visual pass at 390 and 1280 px (no widths in between, no 1600 px).
- Dark mode of looks D and A (screenshots only for G dark; the contrast check ran on all looks and both themes).
- Dutch in D and A, and Dutch desktop.
- Print.
- The prototype's page transitions and the sticky On this page tracking on the new pages.
- Hook types and fields that no plugin has today (`http`, `async` and others).
