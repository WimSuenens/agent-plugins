# Result: qa-engineer — 347
Status: done
Abnormality: 1 blocked-input — architect: the pin table of contract 347-release §4 misses test_gemba.sh t12-no-second-numbered-walk-in-skill, which the contract's word-for-word 3a line breaks (want 1, got 2 on the reference build) — tests/factory/test_gemba.sh:557
Progress:
  Done: brief read (author and marker checked); targeted test tests/factory/test_release_mode_347.sh (19f3e3d, fixes in 7e6de96); pins of 347-release §4 rows 1 to 9 moved, allow-file slice347-added.txt (7e6de96); throwaway reference build in the scratchpad, whole suite run on it; 7 of 7 plugin mutants killed; question 08 on test_gemba; changed-paths check clean
  Next: verification after the build; on the lead's answer to question 08, move test_gemba.sh t12 (option A)
Summary:
- Targeted test for the developer: `bash tests/factory/test_release_mode_347.sh`. Before the build it fails on the missing seams: `factory-config.sh release` (usage, exit 2), no per-run gate in `release-hook.sh`, no `merge-train.sh cut`, no `release.sh cut`, no `run-state.sh interim-releases`, no setup line, no `references/release.md` (S1 to S10 of contract §13). On a reference build of the contract: 210 passed, 0 failed.
- Moved pins (each fails until the build): fence fixtures `protocol-shell.md` (test_role_tasks ac16) and `protocol-minus-tests.md` (test_ownership_tdd ac8). Rows 1 to 6 and 8 stay green on today's build. test_run_split a2b fails until the 3a line is in run-close-run.md.
- Before the build, `s7-cut-*` and `s8-bad-entry-exit-2` pass vacuously (an unknown subcommand or field also exits 2). Their pairs are the positive cut and the example entry (S3, S8), which fail.
- Measured, contract §6: run-size figure 163,263 today, 163,693 with the 3a line (cap 165,000, 1,307 bytes left). test_board_script compares from `## Overrides` to the end of the file (ac41-overrides-section-unchanged): `board.sh finish` must put `## Release mode` before `## Tracker`, as it does `## Run budget`, never at the end. The three tests that copy this repository's factory.md pass with the new section.
- Expected red until the release entry exists: test_lean_rules ac19 (the fingerprints of the newest released entry). I checked this with a dummy 3.14.0 entry and an `unreleased` entry (the named skip).
- Open: test_gemba t12 (question 08). Nothing was cut, pushed or tagged outside the fixtures.
Artifacts: tests/factory/test_release_mode_347.sh, tests/factory/test_merge_train.sh, tests/factory/test_release_split.sh, tests/factory/test_slice6_text.sh, tests/factory/test_bundle_326.sh, tests/factory/test_lean_rules.sh, tests/factory/test_run_split.sh, tests/factory/fixtures/split/slice347-added.txt, tests/factory/fixtures/fence/protocol-shell.md, tests/factory/fixtures/fence/protocol-minus-tests.md, work/347/08-question-qa-engineer.md, docs/agents/roles/qa-engineer.md
Decisions:
- Exact pin of the whole stdout of `merge-train.sh cut` (S3, S5, S6) as given in §4: the lines are a grammar the lead reads / rejected: presence-only checks / cost to undo: one edit per check.
- The no-unreleased-entry line is pinned as a pattern with any id (`(#.*)`), since §5 step 5 writes `<id>` in a line printed when no entry exists / rejected: a literal `<id>` / cost: one line.
- S4 (a stopped run) runs on a second fixture with `release: per-run` written out, and S3 on one with no line. Both modes of declaring per-run are covered / rejected: one fixture / cost: none.
- test_slice6_text row 3: two checks (version is semver; version equals the first `## factory <digit>` heading) / rejected: one combined check / cost: none.
Open questions:
- work/347/08-question-qa-engineer.md: how test_gemba.sh t12 moves (leaning A: the architect adds it to contract 347-release, and QA counts the `3a. ` lines that name the gemba walk).
- For the developer, via the lead: `board.sh finish` places `## Release mode` before `## Tracker` (see Summary), or test_board_script ac41 fails.
