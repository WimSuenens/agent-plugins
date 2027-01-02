---
name: help
description: Explain the branding plugin, show where this project's brand stands and name the next step.
disable-model-invocation: true
---

# Help

Tell the person what the plugin does and where they stand, in their language and in plain words: many owners are not developers. This skill reads and changes nothing.

Paths below are relative to this skill's folder; the scripts are in `../../scripts/` and need Node.

## 1. Look

In the person's project, see what `branding/` holds:

- `brand.md`: run `node ../../scripts/brand.mjs check branding/brand.md` and read its status, its version and which headings hold no decision. Without Node, read the file.
- `presentation.html`, `style-guide.html` (its `data-brand-version`), `templates/templates.md` and the template files, `brand.tokens.json` (its version; a `tokens.json` from before #478 is the old name of the same file).
- `feedback/`, when it holds files: run `node ../../scripts/feedback.mjs read branding/brand.md branding/feedback/`; a proposal marked `new` or `stale` is not taken in yet.

## 2. Explain

One source, `branding/brand.md`, holds the brand as numbered decisions, each `draft`, `assumption` (approved, but not checked with customers) or `approved`. Everything else is made from it.

| Command | What it does |
|---|---|
| `/branding:strategy` | an interview about purpose, audience, positioning, tone, core message and rules |
| `/branding:identity` | name, colours, type, logo and imagery |
| `/branding:showcase` | a presentation for the decision makers that takes their feedback, records their approval; then the style guide |
| `/branding:icons` | a small set of your own brand icons, in three styles to choose from |
| `/branding:templates` | the templates you choose, in the layouts you choose, with mockups to comment on |
| `/branding:review` | checks a text, page or image against the brand |
| `/branding:principles` | the brand-science terms behind the advice, with how strong the evidence is |
| `/branding:tokens` | for a project with code: design tokens and rules for the other skills |
| `/branding:help` | this explanation |

`review` and `principles` also start by themselves when a conversation asks for them.

## 3. Point the way

Say where the project stands in a few lines, then name one next step: the first row that applies.

| State | Next step |
|---|---|
| no `brand.md` | `/branding:strategy` |
| the check reports errors | name them; `/branding:strategy` or `/branding:identity` repairs, by the heading |
| a strategy heading without a decision | `/branding:strategy` |
| Naming, Logo, Colour, Type or Imagery without a decision | `/branding:identity` |
| a feedback proposal not taken in | `/branding:showcase feedback` |
| a `draft` decision | `/branding:showcase`, to present and approve |
| approved, and no style guide or one of an older version | `/branding:showcase guide` |
| no templates | `/branding:templates` |
| an `icons` item with a library set, and the owner wants icons only this brand has | `/branding:icons` |
| all of it | `/branding:review` on new work |

Also name what is out of date: templates or `brand.tokens.json` made from an older version of the brand.

Done when: the person has the explanation, their state and one next step.
