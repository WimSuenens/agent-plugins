---
title: Branding
---

The `branding` plugin helps a company decide its brand and then makes the files from that decision: a presentation for the owners, a style guide, templates, and reviews of new work. You need no repository and no tracker. Everything is plain Markdown and HTML in a folder called `branding/`.

## Install

```
claude plugin install branding@wimsuenens
```

The scripts that measure contrast and check the files need Node. Without it the skills still work and say which checks did not run. The templates use the pptx, docx and pdf skills when your session has them.

## The flow

Run the commands in this order. Each one reads what the one before wrote.

| Command | What it does |
|---|---|
| `/branding:strategy` | an interview: purpose, audience, positioning, tone, core message, rules |
| `/branding:identity` | name, colours, type, logo and imagery |
| `/branding:showcase` | a presentation for the owners; records their approval; then the style guide |
| `/branding:templates` | slides, a document, a one-pager and social media formats |
| `/branding:review` | checks a text, a page or an image against the brand |

The interview asks at most four questions at a time and brings a recommended answer to each. Every answer is written as a numbered decision, such as `D1` or `D14`, that a page can be checked against.

## What it writes

| File | What it is |
|---|---|
| `branding/brand.md` | The one source: front matter with the colours, fonts and logo, and the numbered decisions. |
| `branding/presentation.html` | One file that argues the brand to the owners and ends on the decisions to approve. |
| `branding/style-guide.html` | The reference for everyone who applies the brand. Made only from an approved brand. |
| `branding/templates/` | The files made by `/branding:templates`. |

A decision is `draft` or `approved`. The owners approve by telling `/branding:showcase` which decisions they accept. The HTML file cannot save anything.

## For developers

`/branding:setup-branding-skill` is optional. It writes `branding/tokens.json`, in the Design Tokens Community Group format, and tells the other skills in your repository to follow the brand. Once the brand is approved, `/design:direction` and `/design:design-system` take its colours and fonts as given.

See also the [Reference](/reference/) for every skill, and [Getting started](/getting-started/) for the marketplace.
