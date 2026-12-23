# Formats

The owner's program decides the format: a file they cannot edit is not a template.

| Format | Made with | Without it |
|---|---|---|
| pptx | the `anthropic-skills:pptx` skill | an HTML deck |
| docx | the `anthropic-skills:docx` skill | an HTML document with a print stylesheet |
| pdf | the `anthropic-skills:pdf` skill | an HTML page with a print stylesheet |
| png | HTML at the exact pixel size, exported | the HTML only |
| svg | written directly | (always available) |
| html | written directly | (always available) |

A skill is available when the session lists it. When it is not, build the fallback and tell the owner which skill was missing and what that means: the named format was not made, and the HTML can be printed or converted. Never claim a file in a format you did not make.

## HTML

Self-contained: inline CSS and inline SVG, no external resource, `<meta name="viewport">`. Colours as hex from the palette, a brand family first in each `font-family`. Only a font with `licence: open` is embedded; `scripts/embed-fonts.mjs` writes the `@font-face` rules.

## PNG export

With a browser tool, open the HTML at the exact size and save a screenshot. With Chrome installed, a command-line screenshot at the window size works too. Keep the HTML next to the PNG so the text can be edited and exported again. Without either, deliver the HTML and say no PNG was made.

## Google Docs or Slides, Canva, Figma

These are not written directly. Make the docx, pptx or svg they import, and say that the import was not tested.
