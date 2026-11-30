# Result: developer — 348
Status: done
Abnormality: none
Progress:
  Done: findings 1 to 3 in a3-check.sh (6dfc7ab), a3.md check prose (532a356); targeted test and whole suite run
  Next: none; the docs-writer recomputes the fingerprints, then QA and security re-verify
Summary:
- Finding 1: P4 now requires a measured count of 1 or more (`0 of 3` is refused with P4's reason).
- Finding 2: P11 `before (more items measured than counted)` (k above n, as numbers, after P4) and P12 `items counted (plugin-change experiment without a before-item)` (before list `none`, after P6).
- Finding 3: `interim releases (no series on the series and release line)` on the first form when the series line names no M.N or is absent; not printed after a P2 refusal (the lead's answer A on #380).
- a3.md section 12 *The check* and section 2.3 list the new refusals (one clause each); standard and tooling fingerprints move again.
- `bash tests/factory/test_series_348.sh`: 121 passed, fail=0. `bash tests/run.sh`: only test_lean_rules ac19 red (fingerprints, docs-writer's). Old a3-check output equals origin/main's on all 24 A3 fixtures. `bash -n` passes.
Artifacts: plugins/factory/scripts/a3-check.sh, plugins/factory/references/a3.md
Decisions:
- the interim no-series refusal prints whenever P2 did not refuse, also when P1 stopped the plugin-change checks before P2 ran / chosen over suppressing it whenever the countermeasure starts plugin change / one condition
- a3.md prose names the new refusals / chosen over leaving the lists incomplete / two clauses
Open questions: none
