---
name: showcase
description: Present the brand to the owners and decision makers as one self-contained HTML file (branding/presentation.html), and record their approval in brand.md. Run after /branding:strategy and /branding:identity.
disable-model-invocation: true
---

# Showcase

Make the brand something the owners can judge in one sitting, then record what they approve. Producing `branding/presentation.html` and recording the owners' approval are the only tasks while this skill runs.

Paths below are relative to this skill's folder. The format is `../../references/format.md`; the scripts are in `../../scripts/` and need Node.

## 1. Read

Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop: a presentation of a broken file would hide the break. Without Node, say the file is not machine-checked and go on. Then read the logo files named in `logo` and, for a font with `licence: open` and a `file`, the font file.

Done when: the check passes (or its absence is said) and every file `brand.md` points at is read. A missing file is named to the owner, not replaced.

## 2. Measure

Run `node ../../scripts/contrast.mjs branding/brand.md`. The presentation shows these figures and no others. Without Node, the colour table says "not measured" in place of a ratio.

## 3. Build

Read `references/presentation.md`, the spec, and `references/example-presentation.html`, an example for structure and quality. Never reuse the example's colours, fonts, copy or devices: they belong to a fictional brand.

Write `branding/presentation.html` to the spec, in the language `brand.md` names.

## 4. Check

1. Run `node ../../scripts/check-showcase.mjs branding/presentation.html branding/brand.md` until it prints `OK`.
2. Render the file at 1440×900 and at 390 px wide when a browser tool is available, and look at every slide: a cut-off wordmark, text under the fixed header or controls, a horizontal scrollbar. Fix what the render shows and render again. Without a browser, tell the owner the file was not rendered.

Done when: the check prints `OK` and every slide was looked at, or "not rendered" is said.

## 5. Approve

Show the path and say how to approve: the owners tell you which decisions they approve ("approve all", "approve D1 to D6"). The HTML cannot save anything.

On their words, and only then:

1. Set the named decision lines to `[approved]`.
2. Set `status: approved` when every decision is approved and every section holds one; the format's status rule decides.
3. Run the `brand.mjs` check again, then rebuild `branding/presentation.html` so its status chip matches.

Approving every decision in a file at `version` 1 keeps `version` at 1. Never approve on your own initiative, and never change the text of a decision here: a changed decision goes back through `/branding:strategy` or `/branding:identity`.
