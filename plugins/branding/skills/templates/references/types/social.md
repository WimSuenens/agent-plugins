# Social

## Ask

- Which platforms the audience is on, and what gets posted (news, offers, quotes, photos, events).
- Which formats. Recommend from the platforms.
- Who makes the next post, and with what: that decides whether the source is HTML, SVG (for Canva or Figma) or a pptx with slides at post size.

## Craft

| Format | Size in px | Note |
|---|---|---|
| Square post | 1080 × 1080 | Feeds. |
| Portrait post | 1080 × 1350 | Feeds; the tallest common feed ratio. |
| Story | 1080 × 1920 | Keep text out of the top and bottom 250 px. |
| Link preview | 1200 × 630 | The card shown for a shared link. |
| Profile image | 400 × 400 | The `icon` logo variant, centred in a circle-safe area; without an `icon`, the symbol of `primary`. |
| LinkedIn banner | 1584 × 396 | Logo and core line, nothing in the left 25%, where the profile image covers it. |

- These are platform conventions at the time of writing: tell the owner to confirm them against the platform's current specification.
- A fixed-size `<body>` of the format's size, no scrolling. Text no smaller than 4% of the shorter side, so it reads on a phone.
- PNG names: `social-<format>-<layout>-v<version>[-draft].png`.

## Parts

One section per format and layout: core line large with a small logo; announcement (headline, one line, call to action); photo with caption; quote; event with date and place.

## Check

Each PNG is exactly the size named; nothing is cut off.
