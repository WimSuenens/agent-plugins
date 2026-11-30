# Result: qa-engineer — 348
Status: done
Abnormality: none
Progress:
  Done: targeted test and fixtures (547e8c4), pin rows 1 to 5 moved (acd0f05), replays and goldens on the new series rule, pin rows 8 to 11 (5848b16), role file (fd531ba)
  Next: none; the developer builds against the targeted test
Summary:
- Targeted test: `bash tests/factory/test_series_348.sh`. Before the build it fails for the expected reasons only: a3-check.sh prints `ok v4` where P1 to P10 and the interim-release refusals are expected, and the a3.md, baseline.md and hansei.md key phrases are absent. Its replay and seam parts already pass.
- Moved pins also red until the text lands: `test_slice6_text.sh` baseline-carry-new-series, `test_gemba.sh` g5-baseline-v3-v5-sentence. Rows 1, 3 and 5 pass on both texts.
- Every behaviour check passes against a reference a3-check written from the contract in the scratchpad (reading Q1 below). Four mutants were each caught: text compare of semvers, j = 0, P2 gate, a reason printed twice.
- Rows 8 to 11 measured. The 1.1 and 1.2 goldens (A, B, F3) now read one series. The variants Ap, Bp and F2 add a person's start, so the old history lines still hold. W to W3 carry over through a person's start at 3.8. Ledgers P, P2 and Q2 state releases and starts; the n contrasts show #8 (P) and #13 (P2) become before-items, and Q2's change is measured. E4 keeps its skip line. expected-real row 9 was recomputed by rule, checked on its synthetic stand-in B.
- Full suite before the build: `FAILURES`, and only in the expected places: test_series_348.sh (P, i and t checks), test_slice6_text.sh and test_gemba.sh (the moved pins). Every other file reads fail=0. paths.sh check: no off-list path.
Artifacts: tests/factory/test_series_348.sh, tests/factory/fixtures/series348/a3-plugin-ok.md, tests/factory/fixtures/series348/record.md, tests/factory/fixtures/series348/records.tsv, tests/factory/fixtures/series348/a3s.tsv, tests/factory/fixtures/series348/scenarios.tsv, tests/factory/fixtures/series348/expected.tsv, tests/factory/baseline_replay.py, tests/factory/runs_replay.py, tests/factory/test_baseline_replay.sh, tests/factory/test_baseline_runs_286.sh, tests/factory/test_slice3_table.sh, tests/factory/test_slice6_text.sh, tests/factory/test_baseline_a3.sh, tests/factory/test_gemba.sh, tests/factory/test_a3_v4_286.sh, tests/factory/fixtures/baseline/records/ns12.md, tests/factory/fixtures/baseline/records/ns38.md
Decisions:
- Goldens A, B and F2 kept with recomputed expectations plus person's-start variants / chosen over rewriting the records to a major / cost to undo: scenario rows only
- Ledgers state `release` plus `starts` and the replay derives the series / chosen over keeping a stated `series` / cost to undo: three fixtures and one replay function
- c2 narrowed to sections 6 and 7 (`c2-a3-sections-6-and-7-unchanged`), kept after the merge too / chosen over restoring 4 to 7 after the merge / one check
- Replay readings: a person's start counts only in a v4 A3; "every earlier record" counts excluded records too (they are readable); a series block lists releases in release order / chosen as the text's plainest reading / one line each, marked `# READING:`
- Key phrases are searched with `**` removed, so the developer may bold any part of them / chosen over a raw search / one helper
Open questions:
- Q1 (contract 348-a3 4.2 and 6.1): the 4.2 row `series and release: three; …` expects only `refused: series and release (not in its grammar)`, but the 4.1 example also holds the interim line `in series 3.12`, which then "is not the A3's series". The test follows 4.2: the series-differs row runs only when the series line has an `<M.N>`. Options: A as tested / B the row fires and 4.2 shows two lines. Leaning A: one fault, one line.
- Q2 (pin outside the table): `test_baseline_a3.sh` o4-releases-marker-only-in-empty-series pins "it lists the records' releases only", which stale-text row T4 lists as changing but section 4 gives no new wording. Left unmoved; if the developer rewords it, the architect should give the new phrase.
