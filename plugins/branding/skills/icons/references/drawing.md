# Drawing the icons

## The rules (the checker enforces them)

`scripts/check-icons.mjs` fails an icon that breaks one of these.

- `viewBox="0 0 24 24"`. The icon is drawn with centre lines inside 2 to 22; the stroke makes the live area 1 to 23.
- Outline only: every shape has `fill="none"` and a stroke. The stroke width is the `stroke` of the `icons` item, on every shape.
- One colour: `currentColor` (best, the page chooses) or one palette colour.
- One `stroke-linecap` and one `stroke-linejoin` in the whole set. Round for a friendly brand, butt and miter for a strict one.
- Attributes only: no `<style>`, no `class`, no `transform` (put the numbers into the path), no `<text>` (draw letters as paths), no raster, no gradient, no `<use>`.
- Allowed elements: `path`, `circle`, `rect`, `ellipse`, `line`, `polyline`, `polygon`, `g`.
- File names: lower-case words joined by hyphens, `arrow-left.svg`.

## What a direction varies

The three directions draw the same four concepts. They differ in one or two of these, never in the rules above:

| Axis | Examples |
|---|---|
| Geometry | strict circles and straight lines, or soft curves, or a mix |
| Detail | one stroke each, or a main shape with one small detail |
| Corners | sharp joins, or round ones; open ends or closed shapes |
| Character | a nod to the brand's symbol (the shield's chevron, the bike's wheel), or a neutral reading |

Each direction names the brand idea it draws on. A direction that draws on nothing is a library icon and is not drawn.

## Craft

- One idea per icon, readable at 24 px: at most three or four strokes. Look at each at 24 px, not only enlarged.
- Optical balance beats arithmetic: a circle is drawn a little larger than a square of the same visual size.
- Keep the distance between parallel strokes at 2 px or more, so they do not merge.
- Align to the half pixel: coordinates on whole or half numbers, so edges stay crisp at 24 px.
- A set looks like one hand: the same corner treatment, the same level of detail, the same visual weight.

## Say what it is

A model's drawing is a concept. A designer should finish the set: optical corrections, a review at 16 px and at 32 px, and a check that no shape resembles a known mark.
