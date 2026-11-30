# Result: developer — 348
Status: done
Abnormality: none
Progress:
  Done: a3-check.sh (028f96b), a3.md (39c7021), baseline.md (658cecb), hansei.md (e43e4c5), plugin.json 3.15.0 (83144e9), role file (8fcc556); targeted test green, whole suite run
  Next: none; QA verifies
Summary:
- Targeted test `bash tests/factory/test_series_348.sh`: 110 passed, fail=0 (red before the build for the expected reasons).
- a3-check.sh: P1 to P10 for a plugin-change countermeasure and the optional v4 `interim releases` line (Q1 answer A followed). On all 24 A3 fixtures under tests/ and plugins/ its output and exit code equal origin/main's script, byte for byte.
- a3.md: section 12 (plugin change as the experiment), items counted with releases, the measure part of a proposal, the `new series from` answer entry, the interim-releases paragraph in 2.3, sections 4, 5, 9 and 11 sentences; sections 6 and 7 untouched.
- baseline.md: series rule S1 to S5 of 348-series. Q2: "it lists the records' releases only" is still true and kept, so the pin does not move.
- hansei.md: `series` row and the keeps-v6 sentence. plugin.json 3.15.0.
- Whole suite `bash tests/run.sh`: FAILURES only in test_lean_rules ac19 (2 checks, expected) and test_slice6_text version-is-the-newest-release (plugin.json 3.15.0 against the newest changelog heading 3.14.0). Both turn green with the docs-writer's `## factory 3.15.0 (#348)` entry and its fingerprints line. The two moved pins (baseline-carry-new-series, g5) are green. No repo lint covers these files; `bash -n` on a3-check.sh passes (shellcheck not installed).
- How to run: `bash tests/factory/test_series_348.sh`, then `bash tests/run.sh`.
Artifacts: plugins/factory/scripts/a3-check.sh, plugins/factory/references/a3.md, plugins/factory/references/baseline.md, plugins/factory/references/hansei.md, plugins/factory/.claude-plugin/plugin.json, docs/agents/roles/developer.md
Decisions:
- a3-check P checks skip a key that is missing or blank (its `missing`/`blank` refusal already names it), and a missing series line stops P3 to P10 / chosen over printing a P refusal beside `missing` / one condition per check
- plugin-change refusals print after the key's own refusals / chosen over before them / one line of the loop
- interim `out of order` also fires when the line sits before guardrails while guardrails is present / chosen as the plain reading of "not after guardrails" / one condition
- baseline section 6 item 2: "not above" compares `<M.N>` read as `<M.N>.0` with each earlier record's release / chosen as the reading that skips a start at an M.N a record already ran on / one parenthesis
- o4-records-line-rule sentence kept word for word, with one added sentence that the three forms are examples of the parenthesis rule / chosen over rewording a pinned sentence / one sentence
Open questions:
- baseline.md section 7 still says the records line "is written as one of the three forms shown" (pinned by test_baseline_a3 o4-records-line-rule). I added a sentence saying the three forms are examples. The architect or QA may want the pinned sentence reworded.
- a3.md 2.3 says "(sections 4 to 7 are unchanged)" about the four v4 timing lines. It is still true that they leave those sections alone, but sections 4 and 5 now changed for another reason. Left as is; the architect decides whether it needs a word.
