---
name: icons
description: Draw a small set of own brand icons from branding/brand.md, in three style directions the owner chooses from, checked against the grid, stroke and palette, with a sprite and a proof sheet. For brand-specific icons only; ordinary interface icons come from the library set.
disable-model-invocation: true
---

# Brand icons

The brand's everyday icons (arrows, search, settings) come from the library set that `brand.md` names under `icons`. This skill draws the few icons only this brand has: 6 to 12 of them, never more. The owner decides which concepts and which style; the brand decides grid, stroke and colour. Writing under `branding/assets/icons/` and the `icons` item is the only task while this skill runs.

Paths below are relative to this skill's folder. The format of `brand.md` is `../../references/format.md`; the scripts are in `../../scripts/` and need Node. The drawing rules are in `references/drawing.md`.

## 1. Read

- Run `node ../../scripts/brand.mjs check branding/brand.md`. On an error, report each line and stop.
- Read the `icons` item, the Imagery, Colour and Personality and tone decisions, and the palette. Without an `icons` item with a `stroke` and a `size`, tell the owner to run `/branding:identity` (Imagery round) first and stop: the grid and the stroke are decisions, not choices of this skill.
- When `branding/assets/icons/` already holds icons, ask once: add to the set, change one, or draw it again. Never delete or overwrite an icon without the owner's yes.

Done when: grid, stroke, size and palette are known and it is known whether this is a first run, an addition or a redraw.

## 2. Concepts

Call the Skill tool with `mattpocock-skills:grilling` and ask which brand-specific concepts need an icon: from Positioning, Core message and the product's own words (for a heraldry brand "shield" or "banner", for a repair shop "chain" or "warranty"). Reject an ordinary interface icon with "that is in the library set" and say which one. A recommendation goes with every question, drawn from the strategy sections. The list is 6 to 12 names, each a lower-case word or words joined by hyphens: it becomes the file name.

Done when: the owner confirmed the list, and it holds no more than 12.

## 3. Three directions

Draw the same four concepts in three style directions (`references/drawing.md`: what a direction varies) as SVG on the decided grid and stroke, saved as `branding/assets/icons/direction-a/`, `direction-b/`, `direction-c/`. Name for each direction in one line what it draws on in the brand. Run `node ../../scripts/check-icons.mjs branding/assets/icons/direction-a branding/brand.md` for each, and fix until it passes. Make the proof sheet for the directions (step 6) so the owner compares them side by side, and say what the owner can do: choose one, merge two, or ask another round.

Done when: the owner chose a direction, or asked for a new round (go back to the drawing, not to step 2).

## 4. The rest

Draw the remaining concepts in the chosen direction, one file each, `branding/assets/icons/<name>.svg`. Run `check-icons.mjs` on each file; an icon that fails is fixed before it is saved, and an icon the owner dislikes is redrawn, not argued for. Delete the direction folders only with the owner's yes; they are the record of the choice.

Done when: every concept on the list has a file, and `node ../../scripts/check-icons.mjs branding/assets/icons branding/brand.md` prints `OK`.

## 5. Sprite

Run `node ../../scripts/sprite.mjs sprite branding/assets/icons`. It writes `icons.svg`, one `<symbol>` per file. Tell the owner and the developers how to use it: `<svg width="24" height="24"><use href="icons.svg#name"/></svg>`, coloured by `color`.

## 6. Proof sheet

Run `node ../../scripts/sprite.mjs sheet branding/assets/icons branding/brand.md --library <prefix> <name,name,name> --dir .` with the library set's Iconify prefix (from `icon-stroke.mjs`) and three or four of its icons, so the owner sees both side by side. When the library lookup fails, the sheet shows the own icons alone and the report says so. Render `sheet.html` at 1440 and 390 px and look at it when a browser tool is available; without one, tell the owner the sheet was not rendered.

## 7. Write the item

Set the `icons` item for the own set in `brand.md`: `set` the brand's name and "icons", `source: custom`, `path: assets/icons`, the `size` and `stroke` of the decisions. Keep the library item. Run `node ../../scripts/brand.mjs check branding/brand.md`.

Say that the set is a concept: a designer should finish it (optical corrections, a review at 16 px) before it ships in a product. All decisions stay as they are; this skill approves nothing and writes no decision.

## 8. Report

Name the files written, the list of icons, the checks that ran and their result, and what was not done: no render, no review at 16 px, no trademark or licence check of any shape that resembles a known mark.
