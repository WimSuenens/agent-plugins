# Result: developer — 347
Status: done
Abnormality: none
Progress:
  Done: brief read (author and marker checked); targeted test red (139 failing lines); factory-config.sh release and release-hook.sh gate (ffb8e97); merge-train.sh cut and scripts/release.sh cut (89c15e0); run-state.sh interim-releases and board.sh finish (175d351); texts and version 3.14.0 (95d90a4); role file (6185586); whole suite run; this result
  Next: none
Summary:
- Built contract 347-release-mode sections 2 to 9 and 11: `factory-config.sh release`, the gate by mode and the `cut` phase in `release-hook.sh`, `merge-train.sh cut`, the hook's `cut` in `scripts/release.sh`, `run-state.sh interim-releases`, and `board.sh finish` writing `## Release mode` directly before `## Tracker` (after `## Run budget`).
- Texts: the integrator agent, the protocol's integrator *Shell* line and *Messages* sentence word for word, the template's `T-link`, the setup template and skill, the run close's 3a line from QA's allow-file, and the new `references/release.md`. `plugin.json` is now 3.14.0.
- Targeted test: `bash tests/factory/test_release_mode_347.sh` gives 207 passed and 3 red, all on docs-writer paths: s10-this-repo-release-mode-section and s10-this-repo-unreleased-entry-form (`docs/agents/factory.md`), and s11-repo-tracker-doc-t-link (`docs/agents/issue-tracker.md`).
- Whole suite: `bash tests/run.sh`. Besides those 3, the only reds are the known ones: test_gemba t12 (QA) and test_lean_rules ac19 (changelog). test_slice6_text `version-is-the-newest-release` (want 3.14.0, got 3.13.0) is red too, because no `## factory 3.14.0` changelog heading exists yet; it turns green with the docs-writer's entry. test_role_tasks ac16 and test_ownership_tdd ac8 now pass. test_board_script ac41 passes.
- Lint: the repo has no shell lint and shellcheck is not installed; `bash -n` is clean on all 6 changed scripts.
- No real release was cut. Nothing was pushed and no tag was made outside the test fixtures.
Artifacts: plugins/factory/scripts/factory-config.sh, plugins/factory/scripts/release-hook.sh, plugins/factory/scripts/merge-train.sh, plugins/factory/scripts/run-state.sh, plugins/factory/scripts/board.sh, scripts/release.sh, plugins/factory/references/release.md, plugins/factory/references/run-close-run.md, plugins/factory/references/protocol.md, plugins/factory/agents/integrator.md, plugins/factory/skills/setup-factory-skill/assets/factory.md, plugins/factory/skills/setup-factory-skill/SKILL.md, plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md, plugins/factory/.claude-plugin/plugin.json, docs/agents/roles/developer.md
Decisions:
- release-hook.sh reads the mode by copying the declaring factory.md text (base or worktree) to a mktemp file and passing it to factory-config.sh release / rejected: a stdin mode for factory-config.sh (a new interface) / cost to undo: one block
- merge-train.sh cut, nothing to release: the shared clean-up runs with its `cleaned` line suppressed, so stdout is the contract's four lines; a failed clean-up still prints its line and exits 6 / rejected: a second copy of the clean-up / cost to undo: two lines
- merge-train.sh cut's PR body is `The release of run #<run>: tickets #<a> #<b>.` (only fixed words and numbers) / rejected: a body listing the changelog text / cost to undo: one line
- scripts/release.sh cut: a check-bump refusal whose line does not have the `refuse: <what>; plugin.json version … (<new>)` form (a major without a reason, or a declaration below the class) ends with `cut: check-bump failed: <line>`, exit 4 / rejected: guessing a level / cost to undo: one branch
- scripts/release.sh cut writes the ticket numbers in the heading without leading zeros, sorted and listed once / rejected: keeping them as written / cost to undo: one sed
- The setup skill's release-hook sentence goes at the end of step 6, because the skill has no release-hook passage. The template's release-hook paragraph now also says the hook runs "at the run close", since the paragraph lists where it runs / rejected: leaving that list at two places / cost to undo: one phrase
Open questions:
- For the docs-writer, via the lead: the `## factory 3.14.0 (#347)` changelog entry turns test_slice6_text `version-is-the-newest-release` and test_lean_rules ac19 green. Its fingerprints must be recomputed after the last plugin change.
Missing: none
