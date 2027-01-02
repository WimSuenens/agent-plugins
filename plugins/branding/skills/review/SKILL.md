---
name: review
description: Brand review — check copy, a screen, a page, a document or a social image against branding/brand.md, and report each decision it breaks with evidence and a fix; on brand.md itself, find decisions that contradict each other. Use when asked whether something is on-brand, or to review text or visuals for a company that has a brand file.
---

# Brand review

Check one piece of work against the brand's own decisions, in one pass over its words and its looks. The review is exhaustive over the decisions, not a top three, and it says what it could not test.

Paths below are relative to this skill's folder. The format is `../../references/format.md`; the questions and severities are in `../../references/checklist.md`, read it first. The scripts are in `../../scripts/` and need Node.

**The brand file itself.** When the subject is `branding/brand.md`, or the person asks whether the decisions agree with each other, run `../../references/contradictions.md` instead of the steps below, and change nothing: each finding names its ways out and the skill that writes them.

## 1. Capture the subject

- **Text**: read it as given.
- **Screenshot or image**: read it directly.
- **URL**: open it with the browser tools of the session; capture the relevant states and a mobile width.
- **File** (HTML, SVG, CSS, pptx, docx): read it; run `node ../../scripts/check-palette.mjs <file> branding/brand.md`; render HTML and SVG when a browser tool exists. A pptx or docx has no renderer here: read its text with the unzip tool, and say it was not rendered.

Done when: you can say in one sentence what the piece is for and who reads it.

## 2. Load the brand

Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop. A `draft` file still binds the review; each finding then says "draft decision".

Without a brand file, say the review cannot be made and name `/branding:strategy`. Never invent rules.

## 3. Run the questions

Build the questions from every decision, as `../../references/checklist.md` says, and answer each: pass, fail or not testable. Measure what a script can measure (palette, logo, contrast) and read what it cannot (tone, naming, the core line, imagery). One pass covers text and visuals together.

Done when: every decision has an answer, and every not-testable answer says why.

## 4. Report

One entry per finding, most severe first, then by how much it matters to the piece's purpose:

```
[severity] D<n> — <one-line problem>
  Evidence: <where: the sentence, the region of the image, the selector, the file line>
  Fix: <the concrete change>
```

Add a **coverage** line per section: its finding count, what passed, and what this subject could not show (focus, motion, fonts of an office file, colour values from a screenshot).

Then up to three **beyond fixes**: changes to the piece that the brand would reward, each tied to a decision.

Deliver in chat. Then offer to write the report to `branding/reviews/<YYYY-MM-DD>-<slug>.md`.
