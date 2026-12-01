# Result: docs-writer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker docs-writer 2); contracts 350-release section 4a read; fingerprints recomputed on the round 3 tree (fingerprint.sh, 2026-12-01); CHANGELOG 3.17.0 entry: fingerprints and two round 3 bullets (commit 0e9c097); docs/factory/reference.md 350-item-band and 350-merge-gate Governs lines (commit 0e9c097); README checked, no change; claims checked; post-text.sh scan clean; whole suite run
  Next: none
Summary:
- CHANGELOG 3.17.0: fingerprints recomputed on the round 3 tree (standard eeb7b300…, tooling 09b037c7…, fingerprint.sh exit 0), ac19 passes.
- CHANGELOG 3.17.0: two bullets for round 3 (the gate reads the Lead's own newest plan in full; a join re-sizes upwards, a light brief ends with its path list).
- reference.md 350-item-band and 350-merge-gate: Governs names the fail-closed rule, the newest plan comment, the full check for a light plan and the re-size after a join.
- README: no text on plan comments or round 3 rules; unchanged (grep of README and docs/factory).
- Claims: no SKILL.md or plugin.json changed since 4b48f96; none affected.
- post-text.sh scan: clean on CHANGELOG.md, docs/factory/reference.md, README.md and this file.
- Whole suite `bash tests/run.sh`: FAILURES, one failure: test_round2_64.sh r2-name-only-only-the-intended-forms (want 0, got 5), the pin row 27 that QA widens next. 83 files run, 21 named skips, test_lean_rules 133 passed.
- Open: the 3.17.0 Tests sentence says ALL PASSED; it holds only after QA's row 27 lands.
Artifacts: CHANGELOG.md, docs/factory/reference.md
Decisions: none
Open questions:
1. The whole-suite result is FAILURES on r2-name-only-only-the-intended-forms (test_round2_64.sh:80); QA's pin row 27 must widen it before the release is cut. Lead to confirm QA runs it next.
2. The CHANGELOG 3.17.0 Tests sentence (`ALL PASSED for this release`) is true only after that row lands; left as written for the final state.
3. Five factory contracts still have no reference entry on main (109-worktree-folder, 110-idea-intake, 113-merge-train, 116-improvement-loop, 119-skill-graduation), carried from the first 350 round; the Done item "every contract has a reference entry" stays open for them.
Missing: none
