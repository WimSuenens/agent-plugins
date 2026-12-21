# Mockups and `templates.md`

## The mockup spec

`scripts/mockup.mjs` turns a JSON spec into an Excalidraw file. Write the spec to a temporary file, then:

```
node ../../scripts/mockup.mjs write <spec.json> branding/templates/mockups/<type>-<n>.excalidraw
node ../../scripts/mockup.mjs read branding/templates/mockups/<type>-<n>.excalidraw
```

```json
{
  "type": "slides",
  "labels": { "choice": "Choice", "feedback": "Feedback", "overall": "Overall" },
  "variants": [
    {
      "id": "A",
      "name": "Editorial",
      "sections": [
        {
          "id": "cover",
          "label": "Cover",
          "width": 16,
          "height": 9,
          "blocks": [
            { "kind": "logo", "x": 0.06, "y": 0.08, "w": 0.2, "h": 0.12 },
            { "kind": "title", "label": "Title", "x": 0.06, "y": 0.5, "w": 0.7, "h": 0.2 }
          ]
        }
      ]
    }
  ]
}
```

- One section per part of the template: a slide layout, a page, a format, a side of a card. Each gets its own feedback box.
- `width` and `height` are the real proportion (210 and 297 for A4). `x`, `y`, `w`, `h` are fractions of it.
- `kind`: `title`, `text`, `logo`, `image`, `box` (a colour field or a group), `line`.
- `label` says what goes in the block ("3 prices", "Photo 4:3"), in the brand's language, as do `labels` and section names.
- A mockup is lo-fi: structure only. Colour and type come from the brand at build time.
- The script never overwrites. A new round takes the next `<n>`.

The owner opens the file in VS Code with the extension `pomdtr.excalidraw-editor`, or at excalidraw.com with **Open**.

Without Node, describe the variants in the chat, part by part, and take the answer there.

## `branding/templates/templates.md`

The record of what was chosen, and the source a rebuild reads. One `##` per template, in the owner's language under fixed keys:

```markdown
# Templates

Written by /branding:templates. Change it by running the skill.

## slides
- For: client meetings, filled in by the owner in PowerPoint
- Format: pptx
- Size: 16:9
- Mockup: mockups/slides-2.excalidraw, variant B
- Brand version: 3
- Notes: the logo larger than in the mockup

### cover
| kind | label | x | y | w | h |
|---|---|---|---|---|---|
| logo | logo | 0.06 | 0.08 | 0.25 | 0.14 |
```

The block tables hold the final layout: what `read` returned for the chosen variant, with the feedback applied.
