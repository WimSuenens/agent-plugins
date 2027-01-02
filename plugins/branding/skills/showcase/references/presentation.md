# Spec of `presentation.html`

The reader is an owner who decides once. The file argues from the brand's own decisions and ends on what to approve. `scripts/check-showcase.mjs` checks the parts a script can check; the rest is yours.

## One file

- One self-contained `.html` file: inline CSS and JS, inline SVG, no frameworks, no CDN, no web fonts by URL, no external image. It works offline, opens by double click and mails as an attachment.
- `<html lang>` is the `language` of `brand.md`, and so is every word the page itself adds (labels, buttons, captions).
- `<meta name="viewport">`, a skip link, landmarks (`main`, a labelled `section` per slide), a visible focus ring, `prefers-reduced-motion` honoured.

## Slides

Eight slides, in this order. A slide ends on one line "To decide": the decision numbers it covers. The cover and the approval slide have none.

| # | Slide | Shows |
|---|---|---|
| 1 | Cover | The name, the logo, a status chip, the number of decisions. |
| 2 | Why | Purpose, Audience, Positioning. |
| 3 | Who we are | The traits of Personality and tone, and Core message: the core line large. |
| 4 | Name and logo | Naming, Logo: the logo, its one-colour versions on the grounds the decisions allow. |
| 5 | Colour, type, imagery | Colour, Type, Imagery: swatches with name, hex and role; the contrast table; a type specimen; the photo ratio; when `icons` has a set, 8 to 12 of its icons and the line "Icons: <set>, <licence>, <source>". |
| 6 | How it sounds | The sentence rules of Personality and tone, with example copy that follows them: one thing the brand says, and one it would not, side by side. |
| 7 | In use, and rules | Mock-ups of what the brand will make (a post, a price list or flyer, a slide), and the Rules. |
| 8 | Approval | Every decision, with its number, section and status; how to approve. |

## Words and numbers

- **A decision is never paraphrased.** Its text appears word for word in the approval list, and slides that show it show the same words.
- **Anything else is labelled.** Example copy, example prices and example sentences say "example" and are outside the approval.
- **Colour figures come from `contrast.mjs`** and nothing else. List the pairs the brand uses and every pair that fails, with its allowed use.
- **Assumptions.** A decision marked `[assumption]` carries the word "assumption" in the brand's language beside it.
- **Status.** Any `draft` decision: a chip "draft, not yet approved". Otherwise "approved, version N". A `concept` logo carries the word "concept" everywhere it is shown; the cover logo sits in an element with `data-logo-status="<logo_status>"`.

## Brand in the page

- Colours and fonts come from the front matter, held in CSS custom properties. The page's own use of them follows the Colour and Type decisions that can be measured: shares, forbidden uses, sizes, line length.
- **Fonts.** A font with `licence: open` and a `file` is embedded as base64 `woff2` by `scripts/embed-fonts.mjs`, never by hand. A `licensed` font is never embedded. Every other case falls back to a system stack of the same kind, and a slide says the fonts are not embedded.
- **Icons.** When `icons` has an item, the page names the set. A library set with an open licence is shown with 8 to 12 of its icons copied inline by `scripts/icon-specimens.mjs` (never by hand), the line `Icons: <set>, <licence>, <source>`, and `branding/assets/icons/LICENSE-<set>.txt` written next to the file. A `licensed` set is never copied: the page names it and says so. A custom set is shown from its own files in `branding/assets/icons/`. Without Node or a network the specimens are left out and the report says so.
- **Logo.** One inline `<symbol viewBox="0 0 W H">` used with `<use>`. Every `<svg>` that holds a `<use>` carries the same `viewBox="0 0 W H"`, and the `<use>` carries `width="W" height="H"`; the size comes from CSS on the `<svg>` (`width: …; height: auto`). Without the `viewBox` on the outer `<svg>`, `height: auto` falls back to the 150 px default and the logo is the wrong size; `check-showcase.mjs` fails on it. Wordmark text in an SVG takes its width from the font: set `textLength` so it cannot run past its `viewBox`, and look for a cut-off last letter in the render.

## Behaviour

- Scroll snapping with `proximity`, so a tall slide never traps the reader. Arrow keys, Page Up/Down, Space, Home and End move between slides; previous and next buttons; a slide counter; a progress bar.
- Below 860 px every grid is one column and nothing scrolls sideways.
- `@media print`: A4 landscape, one slide per page, controls hidden, backgrounds printed.

## Feedback

Readers propose changes in the page itself. `scripts/feedback.mjs add` puts that layer in the file; you write no editing, storing or downloading code of your own. What it needs from the page:

- **Every shown decision text is its own `<span data-d="D<n>">`**, holding the whole text and no other element: on the content slide and again in the approval list. No copy of a decision text stands outside such a span.
- **The layer wraps every `data-d` span in a `<div class="brf-wrap">`** (block, `min-width: 0`). Write the page's CSS for the final DOM: never select the span as a direct child (`.row > [data-d]`, a grid or flex rule that counts the span as an item). Give the parent a class and style that, and treat the wrapper as the item. A layout that works only without the layer breaks on the first `feedback.mjs add`.
- **A decision tag opens one dialog** (a native `<dialog>`) with that decision's form, previous and next through all decisions in page order, and closes on a click outside or Escape. Do not give the page a stacking context or script of its own that fights a modal dialog (a `z-index` above it, a key handler that acts on keys typed in it).
- Each slide is a `<section id="…">` inside `<main>`; it gets a comment field.
- The page's key handler ignores keys typed in a form field, and no control of the page sits bottom left, where the feedback button is.
- The slide counter takes the slide that crosses the middle of the screen (`rootMargin: "-50% 0px -50% 0px"`), so a slide that grows with its fields keeps counting.
- The approval slide says that a change goes through "Give feedback" (in the page's language), that the reader downloads it and sends it back, and that the file approves nothing by itself.

## Say what was not verified

When the render, the contrast measurement or a font embed did not happen, the report to the owner says so. The page never claims it.
