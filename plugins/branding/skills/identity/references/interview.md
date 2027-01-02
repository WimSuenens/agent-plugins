# The identity interview

A **mood word** gives nothing to check a page against ("warm", "bold", "clean"). A **counted decision** can be checked: a number, a name, an allowed set, or a rule with its exception. When a line fails, ask one forced-choice question ("serif or sans?", "one accent or two?") and write the answer. Never ask an open question about taste.

Each block is one branch of the design tree: questions to choose from, the recommendation to bring, and what a counted line looks like. Skip a question the strategy already settled, and say so. Anything the strategy decided (traits, audience, core line) is an input here: quote it when you propose.

What waits for what:

| Heading | Waits for |
|---|---|
| Naming | nothing |
| Colour | nothing |
| Type | nothing |
| Logo | Naming, Colour, Type |
| Imagery | Colour |

## Naming

1. (New brand) Which name? Propose five candidates built from the strategy, each with one line of why, and let the owner pick, merge or reject.
2. Which spelling rules: capitals, spaces, abbreviations, the form in running text?
3. Which spellings or forms are never used?
4. (New brand) Which languages must the name work in, and does it carry an unwanted meaning in any of them?

Recommend: one candidate, with the reason. Candidates are tested on what can be tested here: said aloud, spelled once by a listener, short enough for a small logo, no unwanted meaning in the languages the owner names. Say plainly that no trademark or domain search is done, and that one by a professional comes before any print run.

- Mood: "A memorable name."
- Counted: "The name is Copperwire: one capital letter, never COPPERWIRE and never 'Copperwire Bikes'."

## Colour

1. How many colours: one background, one text colour, and which others? Recommend at most five roles: `background`, `text`, `primary`, `secondary`, `highlight`.
2. Which hue family carries the personality? Offer two or three palettes drawn from the traits, as hex values, and let the owner choose.
3. (Derived) Which colour may fill how much of a surface, and where may each appear?
4. Which colour is never a text colour, and what is its allowed use?

Measure before you write. Once the owner has chosen a palette (question 2), run `node ../../scripts/contrast.mjs --colours background=#… text=#… …` on it and show the table of every pair with its grade, before questions 3 and 4 and before any Colour decision is written. A pair under 4.5:1 is not text on that ground except as large text (3:1, state the size, 24 px or larger) or as a decoration; a pair under 3:1 is never text and never an interface part. The decisions name each such pair and its limit, so no ratio appears for the first time after the decisions are written.

Recommend: one palette, the roles, and the measured ratios from `contrast.mjs`. Body text on background reaches 4.5:1. A colour that fails as text gets an allowed use (a highlight behind a word, a decoration) and a rule against text.

- Mood: "Warm earthy colours."
- Counted: "Paper fills at least 60% of every surface; Copper appears only on links, the main button and the symbol (at most 10%); Yellow is only a highlight behind a word."

## Type

1. Which two families: one for headings, one for body text? Offer two pairings and let the owner choose.
2. (Derived) Which licence does each carry, is there a file to embed, and which generic family (`fallback`: serif, sans-serif, monospace) stands in while it loads?
3. Which sizes: body size and line height, how many heading sizes, the longest line?
4. Which weights, and what is never done (all capitals, letter-spacing, italics)?

Recommend: families with an open licence, the body at about 17 px with line height 1.6, at most 66 characters per line, three heading sizes. The `licence` field is `open` only when the owner or the family's own licence page says so; every other case is `licensed`, which is never embedded. `system` is for a font the device already has.

- Mood: "A friendly serif."
- Counted: "Headings in Fraunces 600, body text in Inter 400 at 17 px with line height 1.6; at most 66 characters per line; three sizes above body text."

## Logo

1. (Existing logo) Use it unchanged? A logo the owner brings is never redrawn.
2. (No logo) Which direction: wordmark, monogram, or symbol with wordmark? Show all three as SVG (see `logo.md`) and let the owner choose, merge or ask for another round.
3. How much clear space, which minimum widths in print and on screen, and on which grounds may it sit?
4. Which uses are forbidden (stretching, recolouring outside the palette, effects, placing on a photo without a solid field)?

Recommend: the direction that fits the traits best, with the reason. A generated logo is a concept: it carries `logo_status: concept` until the owner says a designer has finished it.

- Mood: "Keep the logo clear and uncluttered."
- Counted: "Symbol and wordmark side by side; clear space all round equal to the height of the letter C; minimum width 24 mm in print and 96 px on screen; the one-colour version is Ink on Paper or Paper on Pine."

## Imagery

1. Photography, illustration, or neither: which is the main image type?
2. What do images show? (Derived) What do they never show?
3. Which format: a ratio, how many per page, light, crop?
4. Which icon set, size and stroke, when icons are used? See "Icons" below.

Recommend: what the audience and the traits suggest, as one forced choice per question.

### Icons

Icons are a library set, plus own brand icons only when the owner asks for them (`/branding:icons`).

1. Offer two or three sets with an **open** licence (`MIT`, `ISC`, `Apache-2.0`, `CC0-1.0`): for example Lucide (ISC), Heroicons (MIT), Tabler (MIT), Phosphor (MIT), Material Symbols (Apache-2.0). A set that asks for attribution (Font Awesome Free is one) is offered only when the owner asks for it, and is written `licence: licensed`.
2. Before the owner decides, **measure**: `node ../../scripts/icon-stroke.mjs "<set>" --dir .` reads the set's real stroke width and licence from a local `node_modules/@iconify-json/<prefix>` when there is one, and otherwise from jsDelivr. Say first that the set's name is the only thing that leaves the machine; with `--offline`, or without a network, report "not measured". A set drawn with filled shapes (Phosphor, Material Symbols) has no stroke width to measure: say so.
3. When the measured stroke differs from the decision (a set at 2 px, a decision of 1.5 px), show the measured value and give two ways out: another set, or a different decision. Never write a decision the chosen set does not meet without saying so.
4. Write the front matter item (`set`, `licence`, `source` with the set's URL, `size`, `stroke`) and the counted decision: "Icons are outline icons on a 24 px grid with a 1.5 px stroke…".
5. End by saying that own brand icons come from `/branding:icons`.

- Mood: "Authentic photography."
- Counted: "Photos show hands and tools at work, in daylight, with no posed faces; one photo per page, ratio 3:2."
