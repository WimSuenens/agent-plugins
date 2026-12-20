# Logo concepts as SVG

A logo the owner already has is used as it is: copy it under `branding/assets/` with the owner's yes, list it in `logo`, set `logo_status: final`, and never redraw it. Everything below is for a brand with no logo.

## Three directions

Draw all three, so the owner judges shapes and not descriptions.

| Direction | What it is |
|---|---|
| Wordmark | The name set in the heading font with one deliberate detail: a cut, a dot, a joined pair of letters. |
| Monogram | The initial or two in a simple container (a circle, a square, a rounded square), the name small beside it. |
| Symbol and wordmark | One geometric symbol on the strategy's core idea, built from at most three primitives (circle, line, curve), left of the wordmark. |

Each direction names the strategy idea it draws on, in one line. Save them as `branding/assets/logo-concept-a.svg`, `-b.svg`, `-c.svg`; they stay as the record of the choice. The chosen one is written as `branding/assets/logo.svg`.

## SVG rules

- A `viewBox`, `role="img"` and an `aria-label` or `<title>`. No `width` or `height` that fix the size.
- Colours are hex values from `colours`, on every shape: a fill, or a stroke, or both. No colour names, no gradients, no effects.
- A `<text>` takes its width from the font, so give it `textLength` with `lengthAdjust="spacingAndGlyphs"`, a font stack that ends in a generic family, and leave room in the `viewBox` for the full `textLength`. A wordmark whose last letter is cut off is the commonest fault.
- No script, no event handler, no external resource, no embedded raster.
- Stroke widths hold up at the minimum screen width: look at the logo rendered at 96 px.

## Variants

| Variant | When |
|---|---|
| `primary` | Always: the full-colour logo. |
| `mono` | Always: one colour from the palette, for the grounds the Logo decisions allow. Checked with `--mono`. |
| `icon` | When the direction has a symbol or a monogram that stands alone (a profile picture, a favicon). |

List each variant that exists in `logo` with its `path` under `branding/`.

## Say what it is

A drawn wordmark still relies on a font on the reader's device. State it: a designer must outline the type and finish the drawing before the logo is used in print, and the name needs a trademark and domain check that no skill here does.
