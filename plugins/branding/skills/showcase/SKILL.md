---
name: showcase
description: Make the brand's HTML files from branding/brand.md, a presentation for the owners and decision makers (branding/presentation.html) that records their approval, and once the brand is approved the style guide for everyone who applies it (branding/style-guide.html). Run after /branding:strategy and /branding:identity.
disable-model-invocation: true
---

# Showcase

Make the brand something people can judge in one sitting, and then something they can apply. Producing `branding/presentation.html` or `branding/style-guide.html`, and recording the owners' approval, are the only tasks while this skill runs.

Paths below are relative to this skill's folder. The format is `../../references/format.md`; the scripts are in `../../scripts/` and need Node.

## Mode

The person names the mode: `presentation` or `guide`. Without a word, make the presentation while any decision is `draft` and the guide once the brand is `approved`.

| Mode | For | Made from | Spec |
|---|---|---|---|
| presentation | the owners, once, to decide | a draft or approved brand | `references/presentation.md`, example `references/example-presentation.html` |
| guide | the team, freelancers and agencies, to apply | an approved brand only | `references/guide.md`, example `references/example-style-guide.html` |

## 1. Read

Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop: a file made from a broken brand would hide the break. Without Node, say the file is not machine-checked and go on.

For the guide, `status` must be `approved`. When it is not, say the guide is made only from an approved brand, name the decisions still `draft`, and offer the presentation.

Then read the logo files named in `logo` and, for a font with `licence: open` and a `file`, the font file.

Done when: the check passes (or its absence is said) and every file `brand.md` points at is read. A missing file is named to the owner, not replaced.

## 2. Measure

Run `node ../../scripts/contrast.mjs branding/brand.md`. The file shows these figures and no others. Without Node, the colour table says "not measured" in place of a ratio.

## 3. Build

Read the spec and the example of the mode. The example shows structure and quality; never reuse its colours, fonts, copy or devices, which belong to a fictional brand.

Write `branding/presentation.html` or `branding/style-guide.html` to the spec, in the language `brand.md` names. For the guide, list `branding/templates/` first: each template that exists becomes a link (`templates.md` and `mockups/` are working files, not templates).

## 4. Check

1. Run `node ../../scripts/check-showcase.mjs <file> branding/brand.md` (add `--guide` for the guide) until it prints `OK`.
2. Render the file at 1440×900 and at 390 px wide when a browser tool is available, and look at what is on screen: a cut-off wordmark, text under a fixed element, a horizontal scrollbar. Fix what the render shows and render again. Without a browser, tell the owner the file was not rendered.

Done when: the check prints `OK` and the file was looked at, or "not rendered" is said.

## 5. Approve (presentation only)

Show the path and say how to approve: the owners tell you which decisions they approve ("approve all", "approve D1 to D6"). The HTML cannot save anything.

On their words, and only then:

1. Set the named decision lines to `[approved]`.
2. Set `status: approved` when every decision is approved and every section holds one; the format's status rule decides.
3. Run the `brand.mjs` check again, then rebuild `branding/presentation.html` so its status chip matches.

Approving every decision in a file at `version` 1 keeps `version` at 1. Never approve on your own initiative, and never change the text of a decision here: a changed decision goes back through `/branding:strategy` or `/branding:identity`.

When the approval makes the brand `approved`, offer the guide. After a later change that returns a decision to `draft`, the existing guide is out of date: say so, and make it again once the change is approved.
