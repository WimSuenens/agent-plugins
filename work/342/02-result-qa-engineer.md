# Result: qa-engineer — 342
Status: done
Abnormality: none
Progress:
  Done: brief read and checked; baseline suite measured (bash tests/run.sh, ALL PASSED before the new test); test_suite_claims_342.sh written; test_bundle_326.sh Done count moved 15 to 16; the new text validated on a throwaway reference copy (52 of 52 green)
  Next: none (the developer builds the four plugin files and plugin.json to the contracts)
Summary: Targeted test: `bash tests/factory/test_suite_claims_342.sh` (new; 52 checks, 26 fail now because the text is not built, 26 pass: the unchanged-text, jq-behaviour and fake-gh controls). Second failing check: `bash tests/factory/test_bundle_326.sh`, `a-done-list-has-16-items` (want 16, got 15; the check was renamed from `-15-items`).
- Failing groups: s1 protocol paragraph (7), s2 architect Done (9 incl. count 16 and the new bullet after the stale-text bullet), s3 `--jq` in architect and product-owner (7), s4 QA step 4 (4).
- Developer builds: the protocol paragraph at the end of `## Tests`, the architect Done sentences and new bullet, the `--jq` sentence in architect.md and product-owner.md line 14, QA step 4, all word for word from contracts/342-standard.md; plus the 3.18.0 release files (no test of mine pins them; `test_slice6_text.sh` version check follows plugin.json and the changelog).
- Measured figures: fake-gh maps `issue view 31 --json author,body --jq '.author.login, .body'` to T-brief (also with `--jq` before `--json`; `--json id,body` stays T-view). `jq -r '.author.login, .body'` prints login on line 1, marker on line 2, blank line 3, brief from line 4; an empty body gives 2 lines (login, empty); a body with leading blank lines keeps them. Live `gh issue view 423 --json author,body --jq ...` printed exactly that form.
- Run-size cap: router plus run-*.md is 164,790 bytes by `git cat-file -s` (164,802 with the 12 separator newlines the test adds; the cap is 165,000), unchanged by this slice. Line numbers hold: Done list in architect.md starts line 51, QA step 3 at line 29, protocol `## Tests` line 26 and `## Shell` line 40, test_bundle_326.sh line 74.
- Note for the contract: after the `--jq`, the unchanged sentence "the brief starts at line 3" still names the body's own line 3 (output line 4); consistent with "the body from line 2", not a defect.
- Validation: on a scratch copy with the contract text applied, the new test is 52/52, test_architect_done_306, test_role_tasks, test_skill_fences pass, and the text outside `## Tests` of the protocol is byte-equal to the original.
Artifacts: tests/factory/test_suite_claims_342.sh, tests/factory/test_bundle_326.sh, work/342/02-result-qa-engineer.md
Decisions: one key phrase per rule plus order and count checks, no byte fixtures (fence fixture untouched) / rejected: whole-paragraph exact pins / cost to undo: edit one file
Open questions: none
