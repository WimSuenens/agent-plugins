# Result: qa-engineer — 347
Status: done
Abnormality: none
Progress:
  Done: brief read (author and marker checked); test_gemba t12 narrowed to the 3a line that names the gemba walk, 2 mutants killed (a8a8ef2); whole suite on a clean checkout of a8a8ef2; changed-paths check; verdict and proof written; role file consolidated
  Next: re-run when the docs-writer's files land (docs/agents/factory.md release section and unreleased-entry form, docs/agents/issue-tracker.md T-link, the 3.14.0 changelog entry)
Summary:
- Verdict: block, for one cause only: criterion C8b (this repository sets `release: per-run`) and five checks wait on Documentation. No finding against the developer's build; every other criterion passes.
- Waiting on Documentation: test_release_mode_347 `s10-this-repo-release-mode-section`, `s10-this-repo-unreleased-entry-form`, `s11-repo-tracker-doc-t-link`; test_slice6_text `version-is-the-newest-release`; test_lean_rules ac19 (two fingerprint checks). Every other test file passes (`bash tests/run.sh`, the CI step of factory-tests.yml).
- test_gemba t12 now counts only `3a. ` lines that name the gemba walk (contract 347-release row 10). A second gemba line and a release line that names the gemba walk both turn it red.
- Targeted test: 207 passed, S1 to S9 all green (S3 54 checks: one version, one entry naming #2 #3 #4, one tag; S4 a stopped run releases #2 and #3).
- Path check: `paths.sh check` printed nothing (exit 0).
- F1, low and not blocking: when every closed ticket went out in an interim release, `release.md` gives no skip line, and `merge-train.sh cut` with an empty list exits 2. Owner: developer; a later slice is fine.
- Human-only: the release question at 9.3a, the integrator task under the run ticket, the 9.5 lines, and the one-line interim note, all on the first real run close.
- Nothing was cut, pushed or tagged outside the fixtures.
Artifacts: tests/factory/test_gemba.sh, reviews/qa-347.md, reviews/qa-347-scenarios.md, docs/agents/roles/qa-engineer.md
Decisions:
- Verdict block rather than pass while criterion C8b waits on Documentation: the merge gate needs every criterion `pass`, and a pass would claim a check that is red / rejected: pass with the waiting checks noted / cost to undo: a re-run after the docs commit
- C8 split into C8a (release rules, the developer's) and C8b (the repository's line, the docs-writer's) so the block names only the waiting half / rejected: one criterion / cost to undo: one line
- Proof as one file `reviews/qa-347-scenarios.md` with sections P1 (run-log) and P2 (scenario-transcript) / rejected: two files / cost to undo: none
Open questions: none
