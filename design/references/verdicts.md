# Verdicts

## 2026-12-05, #432: comparison of design approaches (documentation site)

- **Chosen:** looks G (default), D and A, on one structure with a look switcher. No reason recorded per look; all proposals impressed.
- **E, rejected:** the large yellow field is overwhelming (taste).
- **B, C, F, not chosen:** no reason recorded.
- **Starlight:** accepted; the labels above code blocks must be clearer.

## 2026-12-06, writing `direction.md`

- **Shared structure:** G's, plus D's run diagram on Home in all three looks. No reason given. This drops A's own layout devices and D's other ones.
- **G's phone bottom bar:** left out. No reason given.
- **Counted lines per dimension:** confirmed after the structure revision below.

## 2026-12-06, revising the structure

- **Shared structure for all looks, replaced:** one markup and content, with a layout per look. The owner asked whether each look could keep its own structure and chose this option; no further reason given. D's run diagram stays in all looks.
- **Own markup per look, rejected:** three sites to maintain (the builder's argument, accepted with the choice).

## 2026-12-06, confirming the direction

- **Every dimension, accepted**, with what the shared markup changes: G gains the line by the button and the Skills and Agents links on Home; D and A hide the side panels, Home's "On this page" and "step n/4" (visually); D and A show the command line block and A the run diagram; A's dependency diagram stays out. No reason given.
- **Dutch texts, accepted:** the run diagram and "Vier stappen naar een eerste commando".

## 2026-12-07, #436 step 1, first built version of look G

- **Article width capped at 820 px, rejected:** too much empty space on the right on a large screen. The article and its text, ledes included, now fill the window; the owner chose this over keeping lines at a readable length. G only: D and A keep their own widths.
- **Fix before merge:** side columns stay in view on long pages; on a phone "On this page" comes after the lede; the theme control looks like a control.

## 2026-12-08, #436 step 2, Home

- **Fade-in in two steps, replaced:** each block appears in one step, same order and times. At half opacity the text fails contrast, and the build's accessibility check could catch it there and hold back publication.
- **Home as built (PR #455), accepted:** the owner asked to merge it. No reason given.
