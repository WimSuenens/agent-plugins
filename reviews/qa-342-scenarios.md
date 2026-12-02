# Scenario transcripts: slice 342

Each scenario is a realistic case walked against the built text, with the check made.

## S1 A lead feedback asks the architect for a byte count (card a)
Feedback: "give the byte count of the new text". The architect's Done item says "Your shell starts no process (protocol *Shell*), so you check by reading ... a byte budget for new text is named unverified in the contract, for QA to measure ... A feedback that asks you for such a figure is answered with that name." The protocol says "A feedback to the architect asks for no measured figure; the lead asks QA for it." Expected: the architect answers "unverified, for QA", runs nothing. Result: the two texts agree and no step asks the architect to run a process (architect.md run/execute search: no Done item or feedback rule asks for one).

## S2 A contract holds a byte budget (card b)
The architect names the budget unverified. QA's Test preparation step 4 says "Measure each figure the contracts name unverified ... put each measured figure in your result". Result: the earlier QA preparation result lists measured figures (fake-gh mapping, jq output form), so the step is followable.

## S3 A light item with no architect (card c)
Protocol Tests paragraph: "A light item has no architect, so QA owns every measurement there." QA step 4 repeats it. Result: QA, not the developer or the lead, owns the figure.

## S4 The brief read with --jq
`git grep -c` of the `add --jq '.author.login, .body'` sentence: architect.md 1, product-owner.md 1, the other six agent files 0. jq on a body with a blank second line prints login line 1, marker line 2, blank line 3, brief from line 4; an empty body prints 2 lines. Result: as the contract's worked example. Finding (low): architect.md and product-owner.md still say "the brief starts at line 3" while the new read puts the brief at line 4 of the output.

## S5 A sentence that quotes a shell command
The new architect Done bullet follows the stale-text bullet; the Done list has 16 bullets (counted); the stamped-fields bullet is still followed by the Summary bullet.

## S6 Release
plugin.json 3.18.0; CHANGELOG first heading `## factory 3.18.0 (#342)`; `bash tests/run.sh` printed ALL PASSED (exit 0, 21 skips).
