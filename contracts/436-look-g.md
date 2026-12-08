# Contract 436 — Look G on every page, light and dark (step 1)

Slice [#436](https://github.com/WimSuenens/agent-plugins/issues/436), step 1 · Source of the values: [`design/direction.md`](../design/direction.md) · [ADR 0031](../docs/adr/0031-the-documentation-site-is-a-starlight-site-with-its-own-theme-and-switchable-looks.md) · Sibling: [Starlight shell](436-starlight-shell.md)

## Paths

Paths:
- apps/site/
- tests/site/
- design/
- contracts/436-look-g.md
shared: none

## 1. Which lines of `design/direction.md` are in step 1

Where the direction and this contract differ, section 8 names it; otherwise the direction's figures bind.

| Direction | Step 1 | Left to step 2 (home) or 3 (D, A, switcher) |
|---|---|---|
| One markup, three looks | G, light and dark; the "may not change" rule shapes the markup; `data-look="g"` | D, A, what they may hide, remembering a look (3) |
| Concept | G | D, A (3) |
| Top bar | brand, EN/NL, theme, GitHub, no search | Look switcher (3) |
| Every page | tree, path bar, article, footer line, "On this page" | |
| Side panels | "Plugins" and "Needs" on Getting started | "Needs" on Home (2) |
| Home order, run diagram and its colours | | all (2) |
| Getting started order, notes, steps, code block, page end | all | |
| Breakpoints, G layout | all | tiles (2); D and A layouts (3) |
| Colour | G columns, code colouring, "step n/4" in `you` | D, A (3) |
| Type | G column, Home `h1`, `h2`, lede as the page has them today | |
| Shape, shadows | G | D, A (3); primary button (2) |
| Icons | the four drawings and their sizes | the door (2) |
| Motion | reduced motion; no animation added | Home fade-in and cursor blink, run diagram (2) |
| Voice | all | |

Home keeps today's content: the lede, "What this site is", "Reference" with its link, see-also. It gets the shell and the look only.

## 2. Tokens

Custom properties named after the direction's roles: `--bg --surface --code --fg --muted --line --line-strong --accent --on-accent --link --inline --you`. Their values are G light and G dark of the direction's table (compare as colours).

- `getComputedStyle(documentElement)` gives the light values with `data-theme="light"` and the dark values with `data-theme="dark"`.
- So that D and A can be added without markup changes: the G values apply to `:root` and `:root[data-look="g"]`; every other style reads the role tokens; Starlight's own colour variables are set from them. No colour literal under `apps/site/src/` outside `src/styles/tokens.css`.
- `data-look="g"` is on `<html>` before first paint. It may be in the built HTML or set by an inline `head` script; with scripts off the page still looks like G.
- Uses: page background `bg`; panels and window `surface`; code blocks `code`; text `fg`; links and focus rings `link`; inline code and hover `inline`; current tree entry `accent` with `on-accent`.
- Contrast on every page in both themes: text at least 4.5:1; focus rings and borders that identify a control at least 3:1.

## 3. Layout and type

Measured at the given viewport widths; allow 1px.

| Width | Rule |
|---|---|
| 1280 | page padding 14px, gaps 10px; top bar 50px high, still 14px from the top after scrolling, `box-shadow: 0 -14px 0` in `bg`; columns: tree 260px, window, right column 270px |
| 1000 | tree 220px and window; no right column |
| 390 | page padding 10px; top bar sticks at 0, no shadow; one column; side panels hidden |

- Window: path bar, then the page, then the footer line. The article fills the window (its width is the window's inner width) with no maximum for the article or its text, ledes included; padding 28px top, `clamp(16px,4vw,52px)` sides, 40px bottom. Panels padded 14px.
- No page scrolls sideways at 320px. No word of a heading breaks or overflows, English or Dutch, at 320, 390, 1000, 1280.
- On a 390 by 844 viewport the `h1` of every page is inside the first screen.
- Font: JetBrains Mono for all text, controls included; weights 400, 500, 700; served by the site as `woff2` with `font-display: swap`; no other font file is requested.
- Body 15px, line height 1.7. `h1` `clamp(30px,4.4vw,52px)`, 1.12, 700, -0.02em. `h2` on Home 13px, 700, uppercase, 0.14em, `accent`, 1px rule under; on other pages 19px, 1.4, 700. Code 13.5px (12.5px below 50rem). Labels 12px, 700, 0.14em.
- Lede: the first paragraph of the page body carries `data-lede` (Home keeps class `lede` too). Home: `clamp(18px,2.1vw,24px)`, 1.55, 500, `accent`. Other pages: 17px, 500, `accent`.

## 4. Code blocks

Every fenced block renders as:

```html
<figure data-code>
  <figcaption><span data-code-label>Terminal</span>
    <button type="button" data-copy><svg aria-hidden="true">…copy…</svg><span>Copy</span></button></figcaption>
  <pre><code><span data-line><span data-tok="cmd">claude plugin install</span> <span data-tok="arg">factory@wimsuenens</span></span></code></pre>
</figure>
```

- Label: "Claude Code session" / "Claude Code-sessie" when the block's first line starts with `/`; otherwise "Terminal" in both. Bold, in `fg`.
- `pre.textContent` (trailing newline ignored) equals the fenced text.
- Lines wrap with a hanging indent of 2ch (`padding-left` equals minus `text-indent`); `pre.scrollWidth <= pre.clientWidth` at 320px.
- Tokens per line: `cmd` is the first word when the line starts with `/`; for a line starting `claude ` it is `claude` plus the following words from `plugin`, `marketplace`, `install`, `add`. A double-quoted string is `str`. The rest is `arg`. Colours: `cmd` `link` at 500, `arg` `fg`, `str` `you`.
- Copy: visible without hover, word "Copy" / "Kopieer" always shown. A click puts exactly the block's text on the clipboard. Only after a successful write the word reads "Copied" / "Gekopieerd" for at most 3 seconds, announced by a `role="status"` region. With scripts off the button is not shown.

## 5. Getting started

- Order in the body: the lede sentence; the requirements as their own paragraph; the four steps. The content files change only this way: the first paragraph is split after its first sentence, and the two troubleshooting paragraphs of step 2 become notes. No sentence changes.
- With `steps: true` the page's `h2` sections are the items of `ol[data-steps]`; each `li` holds `[data-step]` reading `step 1/4` to `step 4/4` (`stap 1/4`) in `you`, then the `h2`. Heading ids are unchanged. Marker: an 11px `accent` square on a 1px line, indent 30px (22px below 50rem), drawn in CSS.
- Notes: two `aside` elements in `main`, each with its title as `aria-label` and as its first visible line: "After the install" / "Na de installatie" and "SSH error" / "SSH-fout".
- The last paragraph of step 4 carries `data-your-turn`. G draws it as a normal paragraph.
- Note style (these two and the draft notice): 1px border, 3px `accent` left edge, `[ ! ]` before the label (before the text for the draft notice).

## 6. Panels, shape, icons

- `[data-panel="plugins"]` (Getting started, under the tree): label "Plugins"; items `factory`, `wayfinding`, `design`, `toolkit`; tree glyphs and `/` drawn in CSS.
- `[data-panel="needs"]` (Getting started, under "On this page", after `main` in the markup): label "Needs" / "Nodig"; "Claude Code" ("required" / "vereist"), "GitHub repository" / "GitHub-repository" and "gh" (both "for the factory" / "voor de fabriek"). Hidden below 72rem with the right column.
- Strings are in `src/i18n/ui.mjs`, same keys in both languages, no digit in a string.
- Ornaments are drawn in CSS and are not part of any accessible name: `>` before the current tree entry, `//` before a group label, `[ … ]` around panel labels (the tree panel's label is "Pages" / "Pagina's"), `[ ! ]`, and `~/agent-plugins/` before the path bar.
- Path bar: the breadcrumb, drawn lowercase after the ornament, items separated by `/`. Three 8px dots: `[data-dots][aria-hidden="true"]`. Corner brackets: `[data-corners][aria-hidden="true"]`, four 22px marks with 2px lines at the viewport corners, hidden below 50rem.
- A block cursor is drawn by `::after` on the brand link and on Home's `h1`; their text is unchanged.
- Radius 0 on every element (the three dots may be round). No `box-shadow` anywhere except the top bar's mask. 1px borders on panels, window and code blocks. The current tree entry is filled `accent` with `on-accent` text.
- Every **visible** `svg` is one of the four drawings of the direction (menu, theme, GitHub, copy) with `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, width 1.8, round caps and joins; 18px in the top bar, 14px beside a label. Starlight's other icons (carets, arrows, note and social icons) are not shown.

## 7. Motion

Step 1 adds no animation: `animation-name` is `none` on every element. Without a reduced-motion preference a transition is at most 0.3s and smooth scrolling is allowed; with `reduce` both are gone ([shell](436-starlight-shell.md) section 6).

## 8. Where the direction meets a kept behaviour or the brief

| Direction says | Kept behaviour or constraint | This contract |
|---|---|---|
| top bar without a Reference link | the unchanged check needs `nav[data-nav="site"]` with a link | the Reference link goes; that nav holds the brand |
| tree behind the menu button on a phone | 188 had it always open without script | menu with scripts; visible without them |
| G groups the tree as `// Reference` with Skills, Agents | the tree lists the Reference page | the group holds Reference, Skills, Agents |
| path bar `~/agent-plugins/<page>` | breadcrumb: Home first, page titles | the breadcrumb is drawn as the path, so it reads `~/agent-plugins/home/getting started` |
| "Needs" also on Home | Home keeps its content | step 2 |
| requirements paragraph, note titles | pages keep their content | one paragraph split, two titles added; Dutch drafted |
| "On this page" after the article, and one disclosure above the first section | one markup, visual order equals page order | two elements, one shown at a time |

## 9. Worked example

`/agent-plugins/getting-started/`, system light: `--bg` is `#e4eeea`; the step 2 block is the `figure` of section 4 with three `data-line` spans, label "Terminal". At 390px, clicking its Copy gives the clipboard

```
claude plugin install mattpocock-skills@wimsuenens
claude plugin install wayfinding@wimsuenens
claude plugin install factory@wimsuenens
```

and the button reads "Copied". The step 1 block is labelled "Claude Code session"; in `/factory:run "your idea in a sentence"` the command is `cmd` and the quoted part `str`.
