# From decisions to checks

The one list the style guide's "Is this on-brand?" section and `/branding:review` both use, so they cannot drift apart. Every decision in `brand.md` becomes one or more yes/no questions about a piece of work, each citing its number.

## Questions per section

| Section | Typical questions | Measured by |
|---|---|---|
| Purpose, Audience, Positioning | Does it speak to this audience? Does it make a claim that no proof in Positioning backs? | judged |
| Personality and tone | Sentence length, the person addressed, the verb on each button, exclamation marks, words always or never used. | read and counted |
| Core message | Is the core line present, where the Rules say, spelled exactly? | string match |
| Rules | One question per rule, with its exception. | judged, or string match |
| Naming | Is the name spelled exactly as decided, and never in a form the decisions forbid? | string match |
| Logo | The right variant, clear space, minimum size, an allowed ground, no forbidden use. | `check-logo.mjs` for the SVG; the render for placement |
| Colour | Only palette colours, in the shares and places the decisions allow, text contrast reached. | `check-palette.mjs`, `contrast.mjs`; shares from the render |
| Type | The brand families, the sizes, the line length. | `check-palette.mjs` on HTML; CSS or the render |
| Imagery | The subject, the ratio, the count per page. | judged |

## Answers

Each question ends as **pass**, **fail** or **not testable**, and a not-testable answer says why ("not rendered", "fonts not machine-checked", "no colour values, only pixels"). Never pass a check that was not made. A figure comes from a script; without Node, say it was not measured, and when you estimate from pixels say "estimated".

A finding on an `[assumption]` decision says "assumption": it binds, and customers have not confirmed it.

## Severity

| Severity | What |
|---|---|
| blocker | A Naming or Rules decision broken; body text below 4.5:1; a logo or colour outside the palette on a finished piece. |
| major | A Logo, Colour or Type decision broken. |
| minor | Tone or Imagery drift. |
| polish | Consistency that no decision names. |

A decision still `draft` binds the review too: the finding says "draft decision".
