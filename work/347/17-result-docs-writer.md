# Result: docs-writer — 347
Status: done
Abnormality: none
Progress:
  Done: docs/agents/factory.md (Release mode section; Releasing the factory plugin rewritten for per-run), docs/agents/issue-tracker.md (T-link sentence), README.md (setup row, newest release, bump rule), CHANGELOG.md (`## factory 3.14.0 (#347)`), docs/factory/reference.md (header, two 347 entries, maintainer steps 2, 3, 6, 7, 8), docs/factory/release-runbook.md (bump line, tag fact, release-check step 2); commits 30ef93c and 58d5e7c; this result 6cc6258 (started) and its final commit
  Next: none
Summary:
- Done: the release-mode section and the per-run releasing rules in docs/agents/factory.md; the T-link sentence in the tracker doc; the 3.14.0 changelog entry; README, reference and runbook texts named in the stale-text table.
- Tests: `tests/factory/test_release_mode_347.sh` 248 passed, 0 skipped, fail 0; `bash tests/run.sh` prints ALL PASSED, exit 0, with 21 named skips, all from earlier slices.
- Checks: `check-bump.sh` gives `pass: minor bump needed, 3.13.0 -> 3.14.0`; the fingerprints the entry quotes match `fingerprint.sh` run now; the link check passes on the touched files, but three misses predate this slice.
- Run: read-only steps only. `claude plugin validate` on `.`, `./plugins/factory` and `./plugins/factory/skills` pass; `ls-remote` lists tags. Setup, install, tag and interactive steps were not run (frozen or user-scope state; interactive).
- Claims: reread C1, C3, C4, C5 (rows naming plugin.json and the setup skill); none affected.
- Open: six factory contracts from earlier slices still lack a reference entry (109, 110, 112, 113, 116, 119); not backfilled here.
- Open: QA and security verdicts predate the developer's rework 8da2868; those fixes are not re-reviewed.
Artifacts: docs/agents/factory.md, docs/agents/issue-tracker.md, README.md, CHANGELOG.md, docs/factory/reference.md, docs/factory/release-runbook.md
Decisions:
- Two reference entries for 347-release-mode and 347-release written (contract 347-release §2 and the Done list). Rejected: leave them out. Cost to undo: delete two entries.
- Beyond the stale-text table, made three edits so they do not contradict the release mode: README's "is the newest" sentence now names 3.14.0; the runbook's tag fact says who tags under per-run; the runbook's release-check step 2 states the `domain` warning instead of "no warning". Rejected: leave them. Cost to undo: revert three lines.
- No `## factory unreleased` entry for #347 itself: the contract has this slice release per item as 3.14.0. Rejected: a second entry. Cost to undo: none.
Open questions:
- Reference coverage: factory contracts 109-worktree-folder, 110-idea-intake, 112-integrator, 113-merge-train, 116-improvement-loop and 119-skill-graduation have no entry in docs/factory/reference.md, and neither do the obeya and site contracts (126 to 134, 156, 188, 225, 244). The Done list says "every contract", but the reference scopes itself to factory contracts. Does the lead want a backfill item, and is the scope the factory's contracts only?
- Verdicts: QA's verdict (block, waiting on Documentation) and the security review (pass) predate rework 8da2868. The changelog says the fixes are fixed, not re-reviewed. A re-verify is for the lead to route.
- Manifest: `claude plugin validate ./plugins/factory` prints one warning, an unknown `domain` field in plugins/factory/.claude-plugin/plugin.json. It is on main too. The manifest is the developer's; the runbook now states the warning.
- Pre-existing, outside this slice: `docs/agents/issue-tracker.md` has a `<url>` placeholder, and README has two site-root links (`/reference/`, `/nl/getting-started/`) that the local link check cannot resolve. Not touched.
- Not run: the quick-start setup (`/factory:setup-factory-skill`), install, and the tag steps. They are interactive or change user-scope state under the calibration freeze, so this run did not do them.
Missing: none
Decision card: none
