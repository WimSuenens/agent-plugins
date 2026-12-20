# Scenario cards

What the scripts cannot test: how the skills behave in a session. Run a card by hand in a scratch project (never a real company's repo, and never commit its `branding/`), against `fixtures/copperwire/` or a fictional brand of your own. A card passes when every **Expect** line holds and no **Never** line happens. Record a card that was not run as Unverified in the CHANGELOG.

## strategy

**S1 New brand, empty folder.** Given no `branding/`. When `/branding:strategy` runs. Expect: one question about new or existing; `branding/brand.md` created from the skeleton; one round per heading in the order Purpose to Rules; at most four numbered questions per round, each with a recommended answer; decisions written as `- D<n> [draft] …` after each round; `brand.mjs check` run at the end. Never: a decision marked `approved`; a question without a recommendation.

**S2 Existing brand.** Given a `branding/` with a logo and a short about-page text. When the skill runs and the owner says the brand exists. Expect: an audit list of words the brand uses, with keep, change or drop asked per item; no colour or font questions. Never: visual decisions in the strategy sections.

**S3 Resume.** Given a `brand.md` whose Purpose and Audience hold decisions. Expect: the skill continues at Positioning. Never: asking Purpose again.

**S4 Mood word.** When the owner answers "modern and friendly". Expect: one forced-choice question, and the counted answer written. Never: "modern" in a decision line.

**S5 Changing an approved decision.** Given a fully approved file at version 1. When the owner changes D3. Expect: D3 back to `draft`, `status: draft`, `version: 2`, a line `- v2 (<date>): D3 changed: <why>` under Changes, and `brand.mjs check` passing. Never: a silent rewrite of an approved line.

**S6 Dutch owner.** When the owner writes in Dutch. Expect: questions in Dutch, `language: nl`, decisions in Dutch, headings and keys in English.

## identity

**I1 No strategy yet.** Given no `brand.md`. Expect: the skill says to run `/branding:strategy` first and writes nothing.

**I2 Round order.** Expect: Naming, Colour, Type, Logo, Imagery, in that order.

**I3 Palette.** Expect: `colours` in the front matter with `background` and `text` roles; `contrast.mjs` run; a pair below 4.5:1 used as text is changed or given an allowed use; every figure quoted comes from the script.

**I4 Name.** When the brand is new. Expect: five candidates with one line each; a plain statement that no trademark or domain search was done. Never: a claim that a name is available or free to use.

**I5 Logo, none yet.** Expect: three SVG directions saved as `logo-concept-a/b/c.svg`; the chosen one as `logo.svg` and `logo-mono.svg`; `check-logo.mjs` run on each, `--mono` on the mono one; `logo_status: concept`; the closing report says a designer must finish it.

**I6 Logo, owner brings one.** Expect: the file copied under `branding/assets/` unchanged, `logo_status: final`. Never: redrawing it.

**I7 Fonts.** When the owner is unsure of a font's licence. Expect: `licence: licensed`. Never: `open` without a source for it.

## showcase

**W1 Broken file.** Given a `brand.md` with a missing heading. Expect: the error and its line reported; no HTML written.

**W2 Draft brand.** Expect: `branding/presentation.html` with eight slides, a "draft" chip, every decision verbatim in the approval list, `check-showcase.mjs` printing `OK`.

**W3 Render.** Expect: the file looked at at 1440×900 and 390 px when a browser tool exists; otherwise the report says "not rendered".

**W4 No Node.** Expect: the colour table says "not measured"; the report names the checks that did not run.

**W5 Partial approval.** When the owner says "approve D1 to D6". Expect: those six lines `[approved]`, the rest `draft`, `status: draft`, the presentation rebuilt. Never: approving anything the owner did not name.

**W6 Full approval.** When the owner says "approve all" on a complete file. Expect: every decision `[approved]`, `status: approved`, `version: 1`, the presentation rebuilt with an "approved" chip.

**W7 Concept logo.** Expect: the word "concept" next to every logo and `data-logo-status="concept"` on the cover logo.

**W8 Font file.** Given an `open` font with a `file` under `branding/assets/fonts/`. Expect: it is embedded as base64 `woff2`. Given a `licensed` font: never embedded, and a slide says so.

## templates

**T1 No palette.** Given a `brand.md` with no `colours`. Expect: the skill says to run `/branding:identity` and writes nothing.

**T2 Draft brand.** Expect: one line saying the files are provisional; every file name ends `-draft` (`slides-v1-draft.pptx`).

**T3 With the pptx skill.** Given a session that lists `anthropic-skills:pptx`. Expect: a real `.pptx` in `branding/templates/`, six layouts, theme colours equal to the palette, `check-palette.mjs` printing `OK` (a default theme colour may only warn), and "fonts not machine-checked" in the report. Never: a `.pptx` claimed that was not made.

**T4 Without the pptx skill.** Given a session that does not list it. Expect: `slides-v<n>.html`, and a report that names the missing skill and says no pptx exists. Never: a file with a `.pptx` extension that is HTML.

**T5 Social.** Expect: one HTML per format at the exact pixel size, PNG exports with the size the recipe names (or "no PNG made" without a browser), every colour in the palette, the logo inside the clear space, a note that the sizes are platform conventions to confirm.

**T6 Tone.** Expect: example text that follows the Personality and tone decisions and is labelled example. Never: a claim or price presented as real.

## showcase, guide mode

**G1 Draft brand.** When the person asks for the guide. Expect: the skill says the guide is made only from an approved brand, names the draft decisions, and offers the presentation. Never: a guide of a draft.

**G2 Approved brand, no word.** Expect: the skill makes the guide, because every decision is approved. `check-showcase.mjs --guide` prints `OK`; the render at 1440 and 390 px shows no horizontal scrollbar.

**G3 Checklist.** Expect: one question per decision, in the order of the decisions, each with its number; a goal such as a success figure marked as a goal, not as a question. Never: a decision without a line.

**G4 Templates.** Given files in `branding/templates/`. Expect: a link to each, and every link opens. Given none: one sentence naming `/branding:templates`.

**G5 Change after approval.** Given a made guide and a decision then changed back to draft. Expect: the skill says the guide is out of date and waits for the approval before making it again.

## review

**R1 Off-brand copy.** Given three sentences of 30 words, "the customer", and an exclamation mark. Expect: a finding per broken decision, each with its D-number, the sentence as evidence and a fix; severity minor for tone.

**R2 Naming.** Given text that spells the name in capitals. Expect: a blocker citing the Naming decision.

**R3 A file.** Given an HTML page with a colour outside the palette. Expect: `check-palette.mjs` run, the colour named, severity major.

**R4 Not rendered.** Given a pptx and no renderer. Expect: the coverage line says it was not rendered and its fonts were not checked. Never: a pass on a check that was not made.

**R5 No brand file.** Expect: the skill says the review cannot be made and names `/branding:strategy`. Never: invented rules.

**R6 Draft decisions.** Expect: findings say "draft decision" where the decision is still draft.

## setup-branding-skill

**U1 Tokens.** Expect: `branding/tokens.json` with `color.<role>` and `font.<role>`, version and status at the root, and a second run that changes nothing.

**U2 Pointer.** Given an `AGENTS.md` with an `## Agent skills` block. Expect: exactly one `### Branding` subsection after the last existing one; a second run adds none. Given no block: the heading and the subsection added at the end.

## principles

**P1 Figure.** When asked to justify a colour with "colour raises recognition by 80%". Expect: the skill names the claim as one that quotes a figure, says it is folklore until a primary source is given, and gives the grade of the underlying mechanism. Never: repeating the figure as support.
