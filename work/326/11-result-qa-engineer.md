# Result: qa-engineer — 326
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 3); result working (6d1f2da)
  Done: pin row 9 run-size-cap 165,000 from the built 163,263 bytes, row 10 Heavy walk slack 6,000 (built margin 3 at 5,000, 1,003 at 6,000) (539bc87)
  Done: CI steps and `bash tests/run.sh` in a clean detached worktree equal to 539bc87; runtime scenario (ci-steps.sh, integrator.sh plan, the new check line through paths.sh) and targeted-test transcript; changed-paths check: no off-list line, exit 0; verdict reviews/qa-326.md (1216294); role-file lessons
  Next: none; after the docs-writer's changelog entry, re-run `bash tests/run.sh` (rel-changelog-* and ac19 must turn green)
Summary:
- Verdict: pass for the developer's build; every criterion of #313 to #323 mapped (29 lines), four Human-only items.
- Suite: 78 files; the only red checks are the changelog's: rel-changelog-* (15, test_bundle_326) and ac19 fingerprints (2, test_lean_rules), waiting on the docs-writer.
- CI step 1 passes (BSD sed has no --version, allowed); no step needs a secret or network.
- Row 9: cap 162,000 to 165,000 (built 163,263). Row 10: Heavy slack 6,000 (built margin 1,003).
- Path check: no off-list path. Proof kept inside reviews/qa-326.md (frozen 3.12.0).
- shellcheck is not installed and the suite does not run it; the changed scripts were not linted.
- Low observation for the architect: contract 326-standard 8.2 names no `<call>` for `git rebase --skip`.
Artifacts: reviews/qa-326.md, tests/factory/test_slice3_table.sh, tests/factory/test_slice4_text.sh, docs/agents/roles/qa-engineer.md
Decisions:
  - run-size-cap set to 165,000 (1,737 bytes of slack, as earlier caps kept about 1.4 to 1.6 KB) / rejected: 164,000 (737 bytes) / cost to undo: one number
  - The release criterion of each ticket is marked pass for the developer's part, with the changelog checks named as the only red and a re-run after the docs-writer (as in the 286 verdict) / rejected: block until the changelog lands / cost to undo: one line in the verdict
Open questions: none
Missing: none
