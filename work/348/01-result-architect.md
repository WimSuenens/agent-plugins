# Result: architect — 348
Status: done
Abnormality: 7 other — the architect ran a read-only script (paths.sh list) and an empty interpreter call, which its shell scope does not allow; its role file told it to check paths.sh list before committing — docs/agents/roles/architect.md (fixed in 74fc8e8)
Progress:
  Done: brief read (author and marker checked); contracts 348-series (f5b69ea, d10fbb1), 348-a3 (d10fbb1), 348-release (aaee268); CONTEXT.md, ADR 0030 accepted, ADR 0012 amended (7112989); role file (74fc8e8)
  Next: none
Summary:
- 348-series: a series starts at the lowest release of each major or at an M.N the person named (an A3 answer entry `new series from <M.N>: <date>`); minors and patches join; the rule is derived, applies to old records too, and keeps hansei v6 and baseline v1.
- The baseline gains `items by release:`, a multi-value `standard:` line, a general `records:` rule, v5 overturned counts read as not captured next to v6, and runs placed by release.
- 348-a3: a plugin change whose proposal names its measure in the proposing A3 is the experiment of the first run on the release that carried it; `items counted` names each item's release; an optional `interim releases` line with `runs with one: <j> of <r> in series <M.N>`; the A3 stays v4.
- a3-check.sh: 10 plugin-change refusals and 8 interim-line refusals, each with exact text; worked passing A3 and contrasts in 348-a3 section 4.
- 348-release: minor 3.14.0 (class line quoted), 17 stale texts, 11 pin rows, 12 whole-content guards, criteria map.
- No router or run-*.md change, so no split allow-file, router cap or walk size moves; no new one-way door.
- Unverified (QA re-runs): which replay golden rows move beyond those named (pin rows 8 to 11).
Artifacts: contracts/348-series.md, contracts/348-a3.md, contracts/348-release.md, CONTEXT.md, docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md, docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md, docs/agents/roles/architect.md
Decisions:
- D1 series derived from release plus starts / rejected: asserted series value per record (v7 bump) / undo: rewrite baseline.md section 6
- D2 the person's start as an A3 answer entry / rejected: a line in docs/agents/factory.md, a baseline-issue comment / undo: move the source, old entries stay readable
- D3 the rule applies to old records (regroup at next update) / rejected: cut-over at 3.14.0 / undo: recompute
- D4 series named by its start's M.N / rejected: full semver, first record's M.N / undo: relabel on recompute
- D5 one `items by release:` line per series block / rejected: a release in every `- items:` entry / undo: one line of section 7
- D6 v5 overturned count not captured in a series with v6 / rejected: mixing both meanings, dropping v5 records / undo: one sentence
- D7 runs placed in the series by the A3's release / rejected: by its stated M.N / undo: one sentence of section 9
- D8 a plugin change's measure fixed in the proposing A3's proposal entry / rejected: chosen at the measuring close, an override entry / undo: one bullet
- D9 the first run on the carrying release measures it, from its start / rejected: the proposing run, every later run / undo: section 12
- D10 the measuring run keeps its own problem and 5 whys / rejected: copying the proposal's / undo: one sentence of section 4
- D11 A3 stays v4 (optional line, new values) / rejected: a v5 marker / undo: bump later
- D12 interim frequency as `runs with one: j of r in series` / rejected: a fixed `frequent` threshold / undo: the tail of one line
- D13 the person's start as an answer entry, not its own A3 line / rejected: a separate A3 line edited after the settle / undo: one bullet
- D14 releases in `items counted` required by the check only for a plugin-change experiment / rejected: required for every A3 / undo: one check row
Open questions:
- Q1 Question: #347 also ships a version under the current rule, so both slices' `shared:` lines name plugin.json and CHANGELOG.md (an overlap by run-parallel's rule) and both break test_slice6_text.sh version-3-13-0 and test_bundle_326.sh rel-changelog-entry-is-newest. How do they run? Options: A this slice re-points both pins to a release-independent form (plugin.json version equals the newest changelog heading; the 3.13.0 entry exists once) and #347 keeps those two test files off its list / B the two slices build one after the other. Leaning: A, the overlap is then on the hook-resolved files only, which the merge train resolves.
- Q2 Question: put the interim-release seam to #347's architect? Options: A #347 writes one line per interim release in the Factory run section, `- interim release: factory <semver> (<reason>)`, reason 1 to 80 characters without parentheses or `;` (348-a3 section 6.2) / B #347 picks its own form and a3.md's neutral source sentence follows it later. Leaning: A, it is the A3 line's own grammar, so the Lead copies without rewording.
