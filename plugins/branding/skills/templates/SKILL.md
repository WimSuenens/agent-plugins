---
name: templates
description: Make the brand's templates from branding/brand.md, in the types, formats and layouts the owner chooses in a grilling interview with Excalidraw mockups to comment on (slides, documents, one-pagers, social media, business cards, email signatures, invoices and more).
disable-model-invocation: true
---

# Templates

Turn the brand into the files this owner will actually start from. The owner decides which templates exist and how they look; the brand decides colours, fonts, logo and tone; the craft in `references/` keeps the result usable. Writing under `branding/templates/` is the only task while this skill runs.

Paths below are relative to this skill's folder. The format of `brand.md` is `../../references/format.md`; the scripts are in `../../scripts/` and need Node.

## 1. Read

- Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop.
- `colours` and `fonts` must exist; without them, tell the owner to run `/branding:identity` and stop.
- A `draft` brand is allowed: say once that the files are provisional.
- Read the logo files, the Logo, Colour, Type, Imagery and Personality and tone decisions, and `node ../../scripts/contrast.mjs branding/brand.md`.
- Read `branding/templates/templates.md` when it exists: it records what was chosen before. Ask one question first: build the recorded templates again (after a brand change), change one, or add types. Building again needs no new interview.

Done when: the palette, fonts, logo variants and their rules are in hand, and it is known whether this is a first run, a rebuild or a change.

## 2. Grill

Call the Skill tool with `mattpocock-skills:grilling` and run the interview by its rules: rounds of the whole frontier with no maximum, a recommended answer on every question, facts looked up rather than asked.

The design tree:

1. **Which templates.** Offer the catalogue in `references/catalogue.md` and "something else". Recommend from what the brand file says about the audience and the business, with a reason each.
2. **Per chosen type**, read its file in `references/types/` and settle the branches under **Ask**: the occasion, who fills it in and with which program, the format, the size, the parts and what each must hold. These branches differ per type and per answer; follow the answers, not a fixed list.
3. **Per type, the layout**, asked with a mockup (step 3) once the parts and size of that type are settled.

Done when: every chosen type has no open branch.

## 3. Mockups

A layout is judged by eye, so it is asked as a picture. Read `references/mockup.md` and, per type that is ready, write one mockup with 2 or 3 variants that differ in structure, not in decoration.

Each mockup is one question of the round: name the variant you recommend and why. Tell the owner how to answer: open the file, type in the **Choice** box and the **Feedback** boxes, move or resize blocks where that says it better, save, and write "done" in the chat.

On "done", run `node ../../scripts/mockup.mjs read <file>` and use what it returns: the choice, the feedback per part, the current block positions, what changed, and loose notes. A part whose feedback asks for a change you can read two ways gets a question. A change too large to describe gets a new mockup under the next number.

Done when: each type has a chosen layout that answers every piece of feedback.

## 4. Record and confirm

Write `branding/templates/templates.md` as `references/mockup.md` describes. Show the owner the list of files about to be made and wait for their yes, as grilling requires: nothing is built before it.

Done when: the owner confirmed.

## 5. Build

For each type, build to its file in `references/types/`, the recorded layout and `references/formats.md`, which says how each format is made and what to do when the tool for it is missing.

Every template carries example text in the brand's tone, labelled as example. Colours come from `colours` only; the Colour decisions on shares and forbidden uses apply; the logo follows the Logo decisions. A file name is `<type>[-<part>]-v<version>[-draft].<ext>`, with `-draft` while any decision is `draft`.

`references/example-social-square.html` shows the structure and quality of an HTML template. Its colours, fonts, copy and logo belong to a fictional brand; take none of them.

Done when: every recorded template exists, or the owner was told why one does not.

## 6. Check

For each file written:

1. `node ../../scripts/check-palette.mjs <file> branding/brand.md` until it prints `OK` (HTML, SVG, pptx, docx). A PDF is checked through the HTML it was made from; without one, say its colours were not machine-checked. The fonts of a pptx or docx are not machine-checked: open the theme and styles and name the fonts you set.
2. Look at it when a browser tool or renderer is available, at its real size, and compare it with the recorded layout. Without one, say it was not rendered.
3. Run the **Check** list of the type's file.

Done when: every file passes and each was looked at, or "not rendered" is said.

## 7. Report

List the files, the brand version they were built from and whether it was a draft, how each was made, and every check that did not run.
