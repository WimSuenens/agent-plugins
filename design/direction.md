# Visual direction: documentation site (`apps/site`)

Looks chosen by the owner on 2026-12-05 (#432), one markup with a layout per look on 2026-12-06 (see [references/verdicts.md](references/verdicts.md)).

**This binds:** every screen of the site follows these lines in all three looks, light and dark. A screen that needs to break one asks the owner first.

Numbers were measured from the three prototypes of #432, which were never merged and have since been deleted; this file is now their only record. *(new)* marks a choice the prototypes did not settle. Where a screen and this file differ, this file wins.

## One markup, three looks

- **Looks:** G "workbench" (default), D "one-way door", A "assembly sheet". Each has light and dark; light or dark follows the system until the reader chooses.
- **A look may change:** layout, spacing, colour, type, borders and radii, CSS-drawn decoration, motion.
- **A look may not change:** markup, content, copy, icons, behaviour, or the reading and tab order. CSS places blocks only where the visual order stays the order in the page.
- **A look may hide** an `aria-hidden` ornament, and only these besides: D and A hide the "Needs" and "Plugins" panels (they repeat what Getting started says) and Home's "On this page"; D and A hide "step n/4" visually, where their own number replaces it, and keep it for screen readers.
- **Switching:** `data-look="g|d|a"` on `<html>`, set before first paint and remembered across reloads *(new)*.

## Concept (one per look)

- **G:** a terminal workbench: flat panels around one window, monospace everywhere. No shadows, no rounded corners, no second typeface.
- **D:** an open page about who decides: paper and navy ink, blue for agents, amber for you. No boxed panels; amber appears only where the person acts or decides.
- **A:** a ruled assembly sheet: wide uppercase headings, black, white and one blue. No radii, no shadows; hover inverts.

## Content and order (shared)

- **Top bar:** brand; Look switcher *(new: a labelled native select)*; EN / NL pair, visible on every width; theme control (Starlight's *(new)*); GitHub link (hidden below 50rem). No search.
- **Every page:** the page tree (a page with pages under it is listed once, its pages indented under it, with no separate group label *(new)*); a breadcrumb (G draws it as a path bar, `~/agent-plugins/<page>`; D and A as a small line above the title *(new)*); the article; the footer line; "On this page" after the article in the markup.
- **Side panels:** "Plugins" (Getting started) under the tree; "Needs" (Claude Code, GitHub repository, `gh`) under "On this page" on Home and Getting started.
- **Home, in this order:** command line block with a Copy button *(new button)*; title; one-line lede; a wrapper holding the primary link "Getting started →" and one line, "Four steps to a first command" (Dutch: "Vier stappen naar een eerste commando") *(new in G and D)*; run diagram; "What this site is" with four plugin tiles (`factory`, `wayfinding`, `design`, `toolkit`); "Reference" with "Open the reference", then Skills and Agents links *(new in G and D)*; previous / next.
- **Getting started, in this order:** title; the lede sentence; the requirements as their own paragraph; four steps; previous / next. The two troubleshooting notes carry their titles; the last paragraph of step 4 is marked as the "your turn" note.
- **Run diagram (from D):** a figure with a caption and the command `/factory:run "your idea in a sentence"`, then four stages in columns `1fr 1fr 1.25fr 1fr`; stacked vertically when the article is too narrow for them (prototype: below 1040 px viewport). Each stage: its drawing in a 112 px row on a 4 px line, who, one sentence. Drawings: a 24 px dot in `you`; four 14 px ticks (radius 3 px); the door, 72 × 96; a 24 px dot with a 5 px ring in the line colour. G and A draw dots and ticks square *(new)*. Texts (the Dutch is *(new)*, accepted by the owner on 2026-12-06):

  | | English | Nederlands |
  |---|---|---|
  | Caption | How a factory run goes | Zo loopt een run van de fabriek |
  | 1 | **You.** Answer a few questions about the destination. | **Jij.** Beantwoord een paar vragen over de bestemming. |
  | 2 | **Agents.** The factory works. | **Agenten.** De fabriek gaat aan het werk. |
  | 3 | **You.** It comes back to you only for the one-way doors: the decisions that can’t be undone. | **Jij.** Ze komt alleen bij je terug voor de beslissingen die niet terug te draaien zijn. |
  | 4 | **Agents.** Your idea is taken all the way to merged pull requests. | **Agenten.** Je idee wordt helemaal uitgewerkt tot samengevoegde pull requests. |
- **Steps:** an ordered list; each step has "step n/4" and a marker drawn in CSS.
- **Code block:** a header bar naming where to run it ("Claude Code session" or "Terminal") with an always-visible "Copy" button; the label is bold in the text colour *(new: #432 asked for clearer labels)*. Lines wrap with a 2ch hanging indent; nothing scrolls sideways.
- **Page end:** see-also links, where a page has them, above previous / next *(new)*. The Dutch draft notice uses the note style *(new)*.

## Layout per look

Breakpoints are shared: below 72rem *(new; prototypes 1100 to 1180 px)* the right column goes and "On this page" is one closed disclosure above the first section; below 50rem *(new; prototypes 760 px)* there is one column, the tree and the Look and theme controls sit behind the menu button, and the side panels are hidden. No bottom bar.

### G: panels around a window

- **Page:** 14 px page padding, 10 px gaps (10 px padding below 50rem). Top bar 50 px, sticky 14 px from the top, with a solid 14 px `bg` mask above it (`box-shadow: 0 -14px 0 var(--bg)`); below 50rem it sticks at 0 without the mask.
- **Columns:** 260 px, main window, 270 px (220 px and window below 72rem).
- **Window:** path bar, article (fills the window, no maximum for the article or its text; padding 28 px top, `clamp(16px,4vw,52px)` sides, 40 px bottom), footer line. Panels padded 14 px.
- **Home:** one column in the article; tiles 4 across, 2 × 2 below 50rem.
- **Steps:** 11 px square on a 1 px line, 30 px indent (22 px below 50rem).

### D: an open page

- **Page:** no panels and no window; the top bar is 60 px with 32 px sides and a 1 px rule under it. The whole page is at most 90rem, centred.
- **Columns:** 15rem, article, and 17rem for "On this page". Home has two columns only. Article padding 56 px top and sides; max 66rem on Home, 52rem beside "On this page"; text sections max 42rem.
- **Home:** the command line block sits above the title *(new)*; the run diagram spans the full article width, 48 px above and 64 px under it; the supporting line sits beside the button; text sections 48 px apart; tiles are one plain wrapping row *(new)*.
- **Getting started:** the requirements are a filled box; the "your turn" note has the wash and a 48 × 64 door drawn in CSS.
- **Steps:** 40 px circle with the number on a 2 px line, 64 px indent; below 50rem a 32 px circle above the heading and no line.

### A: a ruled sheet

- **Page:** no page padding and no gaps; 1 px rules divide everything. Top bar 56 px of full-height ruled cells, brand cell 232 px.
- **Columns:** 232 px, body (no maximum width), and 248 px for "On this page". Home has two columns only.
- **Home, as full-width bands:** command line *(new)*; title (padding 72 px top, 32 px sides, 36 px bottom; one word per line); lede and primary block side by side, 3fr 2fr (the block is the wrapper filled with `accent`, min 190 px high, the whole block clickable); run diagram *(new)*; "What this site is" text, then tiles 4 across, min 140 px high, edge to edge, the label "Plugin" drawn in CSS; "Reference" text and the Skills and Agents links side by side, the links as two rows of at least 88 px in 30 px uppercase; previous / next as two halves.
- **Getting started:** title band (52 px, 32 px, 30 px); lede and requirements band; each step a band with a 150 px number column (84 px numeral, sticky) and the content (padding 40 px, 32 px, 36 px; max 760 px). The column of the step in view fills with `accent`; the tracking of the section in view is shared by all looks, only A draws it *(new)*.
- **Below 72rem:** split bands stack; tiles 2 × 2. **Below 50rem:** 20 px sides; the numeral is 44 px in a ruled strip above its step.

## Colour

Roles are shared tokens; only values differ. Text is 4.5:1 or better; focus rings and the borders that identify a control are 3:1 or better.

| Token | G light | G dark | D light | D dark *(all new)* | A light | A dark |
|---|---|---|---|---|---|---|
| `bg` page | `#e4eeea` | `#07100d` | `#fcfcff` | `#12142b` | `#f3f4f2` | `#0d0e12` |
| `surface` panels | `#f8fbfa` | `#0c1714` | `#fcfcff` | `#12142b` | `#ffffff` | `#14161c` |
| `code` | `#eef5f2` | `#08120f` | `#eef0fa` | `#1a1d3a` | `#ffffff` | `#14161c` |
| `fg` | `#0f201b` | `#d9ece4` | `#1c2048` | `#eceefc` | `#0c0d10` | `#eef0f4` |
| `muted` | `#435c54` | `#92ada3` | `#4b5078` | `#b0b5da` | `#51545c` | `#a3a7b3` |
| `line` | `#b9cec6` | `#213a32` | `#d9dcef` | `#33375f` | `#bfc1c3` | `#34363f` |
| `line-strong` | `#00745a` | `#3ccfa4` | `#767ba3` | `#767ba3` | `#0c0d10` | `#eef0f4` |
| `accent` fill | `#00684f` | `#3ccfa4` | `#2e45c4` | `#8d9dff` | `#1f35d6` | `#2c43e0` |
| `on-accent` | `#f4fffb` | `#04140e` | `#ffffff` | `#12142b` | `#ffffff` | `#ffffff` |
| `link`, focus | `#00684f` | `#55dcb2` | `#2e45c4` | `#a9b5ff` | `#1f35d6` | `#9fadff` |
| `inline` code, hover | `#e0ede8` | `#142520` | `#eef0fa` | `#23274a` | `#e6e8ee` | `#20232d` |
| `you` | `#8a4b00` | `#e5ae62` | `#ffbe3d` | `#ffbe3d` | `#1f35d6` *(new)* | `#9fadff` *(new)* |

- **Code colouring:** G and A split a command line into the command (`/plugin`, `claude plugin install`, `/factory:run`), its arguments and quoted strings. G: command `link` 500, arguments `fg`, strings `you`. A: command `link` 500, arguments `fg`, strings `muted`. D: no colouring, all `fg`.
- **"step n/4":** `you` (G is the only look that shows it).
- **G:** one green accent.
- **D:** `you` is never text on a light page; it fills the door and marks, and the wash `#fff3d6` (dark `#3a2f14`) backs the "your turn" note. The run diagram is a navy panel `#1c2048` in both themes (dark adds a 1 px `line` border *(new)*) with text `#ffffff` / `#d5d9f5`, command `#cdd2f4`, line `#8d9dff`, track `#3d4373`.
- **A:** one blue. `accent` is a fill only (in dark it is too weak for text or thin lines); blue text and lines use `link`. Code block header is `fg` fill with `bg` text.
- **Run diagram in G and A** *(new)*: a panel in `code` with a 1 px `line` border; line and agent marks in `link`, your marks and the door in `you`.

## Type

Fonts are self-hosted `woff2` with `font-display: swap`, and only the active look's families download *(new; the prototypes use Google Fonts)*.

| | G | D | A |
|---|---|---|---|
| Families | JetBrains Mono 400, 500, 700 for everything | Bricolage Grotesque 600, 750 (headings); Atkinson Hyperlegible Next 400, 700 (body); Atkinson Hyperlegible Mono 400 (code) | Archivo variable, width 100–125%, 400–800; DM Mono 400, 500 (code, labels, buttons) |
| Body | 15 px / 1.7 | 17 px / 1.6 | 16 px / 1.65 |
| h1 Home | `clamp(30px,4.4vw,52px)` / 1.12, 700, -0.02em | `clamp(44px,7vw,80px)` / 1.1, 750, -0.025em | `clamp(40px,7.6vw,116px)` / 0.95, 800, uppercase, 125% width; below 50rem `clamp(34px,11.4vw,60px)` |
| h1 other pages | same as Home | `clamp(40px,5vw,60px)` | `clamp(36px,5.4vw,78px)`; below 50rem `clamp(34px,10.4vw,56px)` |
| h2 Home | 13 px, 700, uppercase, 0.14em, accent, 1 px rule under | 26 px / 1.1, 600 | 22 px / 1.25, 800, uppercase, 125% |
| h2 other pages | 19 px / 1.4, 700 | 26 px / 1.1, 600 | as Home |
| Lede Home | `clamp(18px,2.1vw,24px)` / 1.55, 500, accent | `clamp(21px,2.6vw,30px)` / 1.35, 400, max 30ch | `clamp(22px,2.3vw,32px)` / 1.3, 500 |
| Lede other pages | 17 px, 500, accent | `clamp(20px,2vw,24px)` | 19 px, 500 |
| Code (below 50rem) | 13.5 px (12.5) | 14.8 px (13) | 13.5 px (12.5) |
| Labels | 12 px, 700, 0.14em | 14 px, 700 | DM Mono 11–12 px, uppercase, 0.1em |

No word breaks or overflows in a heading in any look, at any width, in English or Dutch.

## Shape

- **G:** radius 0 everywhere; 1 px borders on panels, window and code. Current page: `accent` fill with a leading `>`. Note: 1 px border plus 3 px `accent` left edge, label prefixed `[ ! ]`. Panel labels in `[ BRACKETS ]`. Four 22 px corner brackets, 2 px, at the viewport corners from 50rem. Three 8 px dots in the path bar. A block cursor after the brand and the Home title. Step marker: 11 px `accent` square.
- **D:** radius 20 px run diagram (16 below 50rem), 12 px notes, 10 px code, 8 px buttons, 6 px nav items and Copy, 4 px inline code, 999 px language pair. 1 px borders; side columns and window have none. Current page: `inline` fill with an inset 3 px `accent` bar. Step marker: `fg` circle with the number.
- **A:** radius 0 everywhere; 1 px `line` rules divide top bar, columns and nav rows; code blocks bordered in `line-strong`. Current page: `accent` fill with a trailing `■`. Note: 1 px box with its label in a ruled strip. Step numeral: large, in `fg`, no shape. Primary block: `accent` fill; its label Archivo 800 at 125% width, uppercase, `clamp(19px,2vw,26px)` / 1.2; the line under it DM Mono; a 36 px arrow at the block's bottom right.

Shadows: none in any look. `box-shadow` has two uses, neither a shadow: D's inset current-page bar, and the mask above the sticky top bar.

## Icons

- Inline SVG, `viewBox="0 0 24 24"`, `fill="none"`, stroke `currentColor` 1.8, round caps and joins. The whole set:
  - menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`
  - theme: `<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor"/>`
  - GitHub: `<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`
  - copy: `<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>`
- 18 px in the top bar, 14 px beside a label. Icon-only controls carry an accessible name; Copy always shows its word.
- One drawing, the door, `viewBox="0 0 72 96"`: frame `<path d="M6 94V4h60v90"/>` (stroke `you` 4, filled with the panel colour), leaf `<path d="M10 8l40 11v66L10 94z"/>` (fill `you`), knob `<circle cx="42" cy="53" r="3.5"/>` (fill the panel colour).

## Motion

- **G:** on Home, command line, title, lede and button appear in one step at 0, 0.25, 0.45 and 0.65 s, never at partial opacity; the title cursor blinks 4 times at 1.1 s, then stays.
- **Run diagram, all looks:** the four line segments draw in 0.4 s each (linear) starting at 0.3, 0.7, 2.0 and 2.4 s; between them the door leaf pulses to opacity 0.45 twice (0.4 s each, ease-in-out) from 1.1 s.
- **D and A:** nothing else moves; A's "On this page" marker grows in 0.2 s.
- `prefers-reduced-motion: reduce` removes all of it, including smooth scrolling.

## Voice

- Content comes from the repository's pages and `apps/site/src/i18n/ui.mjs`, plus the run diagram texts above: no invented features, numbers, testimonials or claims.
- Second person; the primary button names its destination; no exclamation marks.
- Terminal ornaments (`[ ]`, `>`, `■`) are drawn in CSS and never read aloud. Visible words such as "step 1/4" are translated.
- Unreviewed Dutch pages stay marked as draft.

## Not carried over from the prototypes

Search and `⌘K`; G's phone bottom bar; "Copy page" *(new: not part of a look)*; D's "Get started" wording, "marketplace" line and "Before you begin" heading; A's dependency diagram; the prototypes' differing tile names.
