# Spec of `style-guide.html`

The reader applies the brand every working day: a designer, a writer, an agency, a new colleague. They arrive with a question ("which green?", "may I put the logo on this photo?") and leave when they have the answer. The guide is a reference, so it is built to look things up, copy values and check work. `scripts/check-showcase.mjs --guide` checks the parts a script can check; the rest is yours.

## One file

- The same as the presentation: one self-contained `.html`, inline CSS and JS and SVG, no external resource, `<html lang>` equal to `language`, a viewport tag, a skip link, landmarks, visible focus, reduced motion honoured, an `@media print` rule.
- A decision marked `[assumption]` carries the word "assumption" in the brand's language wherever the guide shows it.
- `<html>` carries `data-brand-version="<version>"` and `data-brand-status="approved"`. A guide of a draft brand does not exist.

## Sections

Nine sections with these ids, in this order, each in a `<section>` with its own heading. A sidebar lists them and marks the one in view; below 860 px the sidebar becomes a strip above the content.

| id | Holds |
|---|---|
| `essence` | The name, a status chip ("approved, version N"), Purpose, Audience, Positioning and Core message with their decisions. |
| `voice` | Personality and tone and Rules with their decisions, and a say and a do-not-say example, labelled as examples. |
| `logo` | Naming and Logo with their decisions; every variant on the grounds the decisions allow; the clear space drawn; the forbidden uses drawn and crossed out. The logo sits in an element with `data-logo-status`, and a `concept` logo says so. |
| `colour` | Colour with its decisions; a swatch per colour with name, role, hex and RGB and a button that copies the hex; the shares as a bar; the contrast of every pair of colours with its grade. |
| `type` | Type with its decisions; a specimen of each family; a line saying whether the fonts are embedded. |
| `imagery` | Imagery with its decisions and a frame in the decided ratio. With an `icons` item, an "Icons" part: the set, the grid (`size` px), the stroke (`stroke` px), the colour rules, what is never done (stretching, filling, changing the stroke), the specimen icons, and the line "Icons: <set>, <licence>, <source>". |
| `applications` | A link to each template in `branding/templates/` (not `templates.md`, not `mockups/`). With none, one sentence says so and names `/branding:templates`. |
| `checklist` | "Is this on-brand?": one yes/no question per decision, each an element with `data-decision="D<n>"`, from `../../references/checklist.md`. A decision that is a goal and not a check says so in place of a question. |
| `governance` | The version and status, how a change is made (through the skills, never by hand), and the list under `Changes`. |

## Words and numbers

- **Decisions are never paraphrased.** Each decision appears word for word, with its number, in the section of its heading.
- **Figures come from the scripts.** Every pair of colours with its `contrast.mjs` ratio and grade; a failing pair is labelled as not a text pair.
- **Anything else is labelled.** Example sentences and example mock-ups say "example".
- **The checklist is the review's list.** `/branding:review` builds its questions the same way, so the guide and the review cannot drift apart.

## Not in the file

No editing, no saving, no login. The file is made again, never changed by hand, and says so under governance.
