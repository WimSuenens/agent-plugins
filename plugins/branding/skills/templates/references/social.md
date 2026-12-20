# Social recipe

One self-contained HTML file per format, at the exact pixel size, exported to PNG. The HTML is kept next to the PNG so the owner can edit the text and export again.

## Formats

| Format | Size in px | Note |
|---|---|---|
| Square post | 1080 × 1080 | Feeds. |
| Portrait post | 1080 × 1350 | Feeds; the tallest common feed ratio. |
| Story | 1080 × 1920 | Keep text out of the top and bottom 250 px. |
| Link preview | 1200 × 630 | The card shown for a shared link. |
| Profile image | 400 × 400 | The `icon` logo variant, centred in a circle-safe area; when there is no `icon`, the symbol of `primary`. |
| LinkedIn banner | 1584 × 396 | Logo and core line, nothing in the left 25%, where the profile image covers it. |

These are platform conventions at the time of writing. Say so in the report.

## Layouts (each at every chosen size)

- **Core line**: the core line large on `background`, the logo small.
- **Announcement**: a headline, one supporting line, a call to action.
- **Photo**: a labelled placeholder in the Imagery ratio, a caption line.

## Build

- A fixed-size `<body>` of the format's width and height, no scrolling, `<meta name="viewport">`, inline CSS and inline SVG, no external resource.
- Colours as hex from the palette, fonts with a brand family first in each `font-family`.
- Text no smaller than 4% of the shorter side so it reads on a phone.

## Export

With a browser tool, open the HTML at the exact size and save a screenshot as PNG, named `social-<format>-<layout>-v<n>[-draft].png`. With Chrome installed, a command-line screenshot at the window size works too. Without either, deliver the HTML and say no PNG was made.
