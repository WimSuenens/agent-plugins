---
name: templates
description: Make branded templates from branding/brand.md, as slides (pptx), a document (docx), a one-pager (pdf) and social media formats (PNG). Uses the pptx, docx and pdf skills when the session has them.
disable-model-invocation: true
---

# Templates

Turn the brand into files people start from: colours, fonts, logo and tone applied once, so nobody applies them again. Writing the template files into `branding/templates/` is the only task while this skill runs.

Paths below are relative to this skill's folder. The format is `../../references/format.md`; the scripts are in `../../scripts/` and need Node.

## 1. Read

- Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop.
- `colours` and `fonts` must exist; without them, tell the owner to run `/branding:identity` and stop.
- A `draft` brand is allowed: say once that the files are provisional. The file name carries the version, and `-draft` while any decision is `draft` (`slides-v1-draft.pptx`), as the format asks.
- Read the logo files, the Logo, Colour, Type, Imagery and Personality and tone decisions, and `node ../../scripts/contrast.mjs branding/brand.md`.

Done when: the check passes, and the palette, fonts, logo variants and their rules are in hand.

## 2. Choose

Ask the owner one round of at most four numbered questions, each with your recommended answer:

1. Which templates: slides, document, one-pager, social. Recommend all four.
2. Paper size for the document and the one-pager: A4 or Letter, by the owner's country.
3. Which social formats (see `references/social.md`). Recommend square, portrait and link preview.
4. Whose name and contact details go in the footers, as example text the owner replaces.

## 3. Build

For each chosen kind, read its recipe and build to it:

| Kind | Recipe | Made with | Without that skill |
|---|---|---|---|
| Slides | `references/slides.md` | the `anthropic-skills:pptx` skill | an HTML deck, `slides-v<n>.html` |
| Document | `references/document.md` | the `anthropic-skills:docx` skill | an HTML document with a print stylesheet |
| One-pager | `references/onepager.md` | the `anthropic-skills:pdf` skill | an HTML page with a print stylesheet |
| Social | `references/social.md` | HTML, exported to PNG | the HTML only |

A skill is available when the session lists it. When it is not, build the fallback and tell the owner which skill was missing and what that means: a pptx, docx or PDF could not be made, and the HTML can be printed or converted. Never claim a file in a format you did not make.

`references/example-social-square.html` is an example of structure and quality for a social template; never reuse its colours, fonts, copy or logo, which belong to a fictional brand.

Every template carries example text in the brand's tone, labelled as example. Colours come from `colours` only; the Colour decisions on shares and forbidden uses apply; the logo follows the Logo decisions.

## 4. Check

For each file written:

1. `node ../../scripts/check-palette.mjs <file> branding/brand.md` until it prints `OK`. For HTML it also checks the leading font of every `font-family`; for pptx and docx the fonts are not machine-checked, so open the theme and styles and name the fonts you set.
2. Look at it when a browser tool is available: HTML and social at their exact size. For a pptx or docx without a renderer, say it was not rendered.
3. Social PNGs: the size in pixels is the size the recipe names.

Done when: every file passes the palette check and each was looked at, or "not rendered" is said.

## 5. Report

List the files, the brand version they were built from and whether it was a draft, which skill made each, and every check that did not run. The social sizes are platform conventions at the time of writing; tell the owner to confirm them against the platform's current specification.
