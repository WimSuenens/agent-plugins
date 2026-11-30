# Contract 348 — Release 3.15.0: version, changelog, every text that states a changed rule, the pins that move, the whole-file guards, and the map of every criterion

Slice [#348](https://github.com/WimSuenens/agent-plugins/issues/348) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contracts [348-series](348-series.md) and [348-a3](348-a3.md) (the seams and the behaviour) · Follows the shape of [347-release](347-release.md) · Round 3: one release per item, as 3.15.0 (the lead's answer A to Q1: run #346 is frozen on 3.13.0)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- README.md
- docs/factory/release-runbook.md
- docs/factory/reference.md
- tests/factory/test_slice3_table.sh
- tests/factory/test_slice6_text.sh
- contracts/348-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only); `CHANGELOG.md`, `README.md` and `docs/factory/` the docs-writer's; the two tests QA's (pin rows 1 and 2 of section 4). Both shared files are the ones this repository's release hook resolves in the merge train (`scripts/release.sh resolve`: the version takes `main`'s and `prepare` raises it again; both changelog entries are kept, the branch's above `main`'s). The rest of the slice's paths are in [348-series](348-series.md) and [348-a3](348-a3.md); the slice's list is the union of the three blocks. Beside slice #349: if it also ships a version, both `shared:` lines name these two files, which the overlap rule counts (the lead's path comparison decides).

## 1. Release class and version

This run (#346) is frozen on factory 3.13.0. `docs/agents/factory.md`, *Releasing the factory plugin*: "A run frozen on a release before 3.14.0 merges per item whatever this file says, because its merge train knows no mode", and [347-release](347-release.md) section 1: "the slices after this one in run #346 still merge per item". So this slice ships its own version and nothing of the per-run release (no `unreleased` entry, no cut) applies to it.

The lead ran the release-class check on the slice's paths; its answer line, quoted from the lead's feedback (#372):

> `needs: minor bump (standard work), 3.14.0 -> 3.15.0`

- `plugins/factory/.claude-plugin/plugin.json` `version`: `3.14.0` becomes **`3.15.0`**, a **minor** release: `references/a3.md`, `references/baseline.md` and `references/hansei.md` are standard work; `scripts/a3-check.sh` is tooling. No major: no record, ledger, marker or file layout changes (hansei stays v6, the A3 stays v4, the baseline marker stays v1, `factory-state` stays 2), so no project migrates.
- **The merge train.** The 3.13.0 plugin's `release-hook.sh` calls `scripts/release.sh`: at *Open PR* its `check` (`check-bump.sh`) passes with `3.15.0` on the branch; in the merge train `prepare` passes, or, when a slice merged before this one already took `3.15.0`, raises this slice to the next minor and moves the heading `## factory <version> (#348)` and its `Release:` line with it; after the merge `tag` tags `factory-v<version>` and pushes it.
- **Text that names the version.** Only the release files name it (`plugin.json`, the changelog entry, the docs-writer's texts of section 3). No standard text names it: the `hansei.md` sentence reads "The release that carries ADR 0030 keeps v6 …" ([348-series](348-series.md) section 7) and `a3.md`'s `items counted` rule names no version ([348-a3](348-a3.md) 3.5), so a raise by the merge train leaves the standard text true. No test pins a version in either.
- **Fingerprints.** `standard` moves (three references); `tooling` moves (`a3-check.sh`). Both are recomputed with `bash plugins/factory/scripts/fingerprint.sh plugins/factory` after the last change of standard text and scripts (after QA's and security's pass and the last rework), written in the changelog entry's last line, never invented.
- **The baseline after the release.** At the first update on 3.15.0, the series of every project's baseline are regrouped by the new rule ([348-series](348-series.md) D3): the 3.x minors already on a project's tracker become one series, named after its lowest 3.x release. Nothing is to do by hand: the page is derived. This slice does not rewrite the live baseline issue (#62); the next run's update does.

## 2. The changelog entry (docs-writer)

`## factory 3.15.0 (#348)` above the `## factory 3.14.0 (#347)` entry, in its form: a `Release:` line (`` `3.15.0` ``, a **minor** release, standard text and tooling changed, no migration, restart sessions), then for the person who runs the factory, one bullet per change:

- a measurement series runs on across minor and patch releases; a major release, or the person, starts a new one (ADR 0030); existing records are regrouped at the next baseline update;
- the person starts a new series by saying so; the Lead records it in the run's A3 `answer` line (`new series from <M.N>: <date>`);
- the baseline names the release of every item (`items by release:`), lists every `standard` of a series, and reads a v5 record's overturned count as not captured in a series that also holds v6;
- a plugin change can be a run's experiment: its proposal names its measure in the proposing A3, and the first run on the release that carried it compares the items before and after that release, within one series;
- the A3's `items counted` names each item's release, and an optional `interim releases` line copies each interim release the run recorded (its version, tickets and reason, as `run-state.sh interim-releases` reads them from the run's Factory run section) and says how many runs of the series had one;
- `a3-check.sh` checks the plugin-change experiment's counted releases and the `interim releases` line;

then **Tests**, **Old texts confirmed, not changed** (the second table of section 3), and **Unverified** (what only a live run shows: whether a Lead finds the carrying release of a change in a project that only uses the plugin; whether the person ever asks for a new series; a live run's interim release, read here from a Factory run fixture), and the fingerprints line (section 1). It names ADR 0030 and #348 once each.

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, each run as `grep -rnF`/`git grep -nF` over the repository (`tests`, `work`, `.claude/worktrees` excluded) and again over `tests/` alone: `new series`, `starts a new series`, `opens a new series`, `starts no new series`, `starts that series`, `joins it if it exists`, `new minor`, `minor starts`, `minor release`, `major release`, `minor or major`, `major or minor`, `per minor`, `each minor`, `every minor`, `resets the baseline`, `resets on`, `per factory release`, `series per`, `cut to \`M.N\``, `→ series`, `series \`M.N\``, `of the session's release`, `is the series of the session`, `The series' standard`, `same \`M.N\``, `standard differs under`, `lists every release and every tooling`, `the records' releases only`, `leaves the old series off the issue`, `Carry-over`, `compare the older series' \`standard:\` line`, `previous series`, `read together`, `cannot arise from release series`, `v6 begins at release 3.12.0`, `nor can v6 share`, `has no series block`, `has no block`, `(its \`<M.N>\`)`, `in the block of its series`, `release moved`, `The release moved`, `plugin change`, `needs a plugin change`, `writes no override`, `Its form is an override`, `never an experiment`, `at most one experiment`, `When an experiment exists`, `experiment: yes`, `items counted`, `standard changes proposed`, `Grammar of an entry`, `interim release`, `whose \`standard\` fingerprint differs`, `for an item run on a semver release`, `the run's one override that names the measure`, `a major release resets`, `ok v4`, `known versions`, `v1, v2, v3 or v4`, `"version": "3.13.0"`, `## factory 3.13.0`, `3.13.0`. Round 2 (after #347 merged; `git grep -nIF` and `-nIiE` on `origin/main` with `docs/agents/roles` and `docs/agents/skills` left out, and again over `tests/`): `3.14.0`, `3.14`, `series 3.14`, `baseline starts`, `starts a new`, `unreleased`, `factory unreleased`, `interim release`, `interim releases`, `run-state.sh interim-releases`, `factory <semver> (`, `"version"`, `## factory `, `Changed for`, `from factory 3.1`, `Release 3.`, `keeps v6`. Round 2 found no new stale text on `main`: #347's texts that state the series rule are its changelog entry ("Both fingerprints change, so the baseline starts a new `3.14` series") and its contract, both history. The one changed figure is the version, `3.14.0` to `3.15.0` (digits only: a version has no word form); its texts outside the release records are `plugin.json` (T17), the `README.md` release list (T18) and the reference page's title and count line (T16, T19; the count line's word form, `Thirty-eight`, is a figure the docs-writer raises). Round 3 searched `3.15`, `3.15.0`, `Thirty-eight`, `is the newest`, `Factory reference (release` over `origin/main` and `tests/`: no test pins `3.14.0` or `3.15.0`, nor the reference title or the README list. Round 4 searched `countermeasure tried as an override`, `tried as an override`, `as an override (the run`, `*Series*, *Baseline* and *Release* terms` and `Baseline* and *Release` over the worktree (other roles' files left out) and over `tests/`: one hit each, T20 and T21, and no test pins either. The partial statements were searched as well: `a major release resets the baseline` (names the major only; the person now also starts a series) and `A change of plugin text is never an experiment` (names the old exclusion only), through `resets` and `never an experiment`.

| # | Text now (where) | Changed to | Role |
|---|---|---|---|
| T1 | "per factory release" (`baseline.md` line 5 and the body intro, line 140) | "per measurement series" | developer |
| T2 | section 3 item 4 "→ series `M.N`"; item 5 "**The series' standard.**", "joins the series", "lists every release and every tooling value" (`baseline.md` lines 45 to 47) | [348-series](348-series.md) 3.1 | developer |
| T3 | section 6 items 1 to 6, including "A new major starts a new series exactly as a new minor does", "is the series of the session's release … cut to `M.N`", "a minor release never leaves the old series off the issue", "A new minor starts a new series" (`baseline.md` lines 113 to 118) | [348-series](348-series.md) 3.2 | developer |
| T4 | the block template `- standard: <64 hex>`, the `- records:` parenthesis ("cannot arise from release series", "nor can v6 share a series"), "it lists the records' releases only", the worked body with a 1.2 session and a 1.1 history (`baseline.md` lines 146, 149, 183, 188 to 237) | [348-series](348-series.md) section 4 | developer |
| T5 | section 3 item 2, versions read, with no rule for v5 and v6 in one series (`baseline.md` line 42) | [348-series](348-series.md) section 5 | developer |
| T6 | section 9 "`series and release` (its `<M.N>`)", "An A3 whose `<M.N>` has no series block on the page" (`baseline.md` lines 265, 266) | [348-series](348-series.md) section 6 | developer |
| T7 | the template lines `countermeasure` and `items counted`, the bullets `standard changes proposed` and `answer` (`a3.md` section 2, lines 41, 47, 135, 136; the v1 template of section 2.1, lines 113 and 118, stays as it is) | [348-a3](348-a3.md) 3.1, 3.3, 3.5, section 5 | developer |
| T8 | "When an experiment exists, the A3's `problem` is the experiment's problem" (`a3.md` section 4); "The first override the run writes that meets **all** of the following is the experiment", item 5 "**Its form is an override.**" (`a3.md` section 5) | [348-a3](348-a3.md) 3.2 | developer |
| T9 | section 2.3 has no `interim releases` line; section 9 names no check of it; section 11 "never from a series whose `standard` fingerprint differs" | [348-a3](348-a3.md) sections 6, 7, 8 | developer |
| T10 | `a3-check.sh` header lines 2 to 9 | [348-a3](348-a3.md) section 7 | developer |
| T11 | *Header fields* row `series` "`release` for an item run on a semver release" (`hansei.md` line 354), no note after the *Versions* paragraphs that the series rule changed without a record change | [348-series](348-series.md) section 7 (the added sentence names no version) | developer |
| T12 | *Release* "a major release resets the baseline"; *Countermeasure experiment* "the run's one override that names the measure" (`CONTEXT.md` lines 61, 93) | [348-series](348-series.md) section 7 | architect (this slice) |
| T13 | ADR 0030 `status: proposed`; ADR 0012 `status: proposed` (point 3 "A baseline resets on a major or minor release only") | `accepted` with a Consequences section; `proposed, amended by 0030` | architect (this slice) |
| T14 | "The measurement baseline resets on a minor or major release only: from 1.2.0 a project's `1.2` series begins …" (`README.md` line 209) | a series runs on across minor and patch releases; a major release or the person starts a new one (ADR 0030); earlier series stay as history | docs-writer |
| T15 | "A minor or major release resets the baseline (ADR 0012, point 3), so a revert-as-minor starts a new baseline." (`docs/factory/release-runbook.md` line 79) | a revert as a minor stays in the running series; a revert as a major starts a new one (ADR 0030) | docs-writer |
| T16 | 57-baseline entry "A patch or tooling-only change starts no series …", "the current series (the session's release `X.Y` …)"; 57-a3 entry "A change of plugin text is never an experiment." (`docs/factory/reference.md` lines 77, 84) | a "Changed for 3.15.0 by …" sentence on each, in the page's form; three new entries for the 348 contracts; the count line (line 9, "Thirty-eight contracts: …") gains `three from 3.15.0 (`348-*`, …)` and its count word rises by three | docs-writer |
| T17 | `"version": "3.14.0"` (`plugin.json` line 3) | `"version": "3.15.0"` | developer |
| T18 | "`3.14.0` (one release per run by default …) is the newest" (`README.md` line 199, the release list) | `3.14.0` listed like the others, and `3.15.0` (a series runs on across minor and patch releases; a plugin change can be a run's experiment; a minor release, no migration) is the newest | docs-writer |
| T19 | `# Factory reference (release 3.14.0)` (`docs/factory/reference.md` line 1) | `# Factory reference (release 3.15.0)` | docs-writer |
| T20 | "the one countermeasure tried as an override (the run's *experiment*)" (`README.md` line 177, the *A3* paragraph) | "the one countermeasure tried, an override or a plugin change carried by the run's release (the run's *experiment*, [ADR 0030](docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md))"; the rest of the paragraph stays (round 4, code review) | docs-writer |
| T21 | "`CONTEXT.md` (the *Series*, *Baseline* and *Release* terms)" (`docs/factory/reference.md`, entry *348-series*, its *Implemented in* line, line 281 in the worktree; the feedback cites line 101) | "`CONTEXT.md` (the *Release* and *Countermeasure experiment* terms; *Series* was already right, PR #341)": the slice's diff of `CONTEXT.md` changes those two terms only (round 4, code review) | docs-writer |
**Old texts confirmed, not changed** (they state history or a rule that still holds):

| Text (where) | Why it stays |
|---|---|
| `CHANGELOG.md` entries of 1.x to 3.14.0 ("a new minor starts a new series", "The baseline resets on a major or minor release only", 3.14.0's "Both fingerprints change, so the baseline starts a new `3.14` series") | release records of what each version did |
| `contracts/347-release.md` ("A new minor starts series 3.14 in every baseline") and `contracts/347-release-mode.md` | records of #347 |
| `docs/agents/factory.md` *Releasing the factory plugin* | true: this slice follows its sentence on a run frozen before 3.14.0 (section 1) |
| `docs/factory/release-runbook.md:21` ("which main has carried since before 3.14.0") and `docs/factory/reference.md` 347-release entry ("the version `3.14.0`") | true of #347's release |
| ADR 0012 point 3 and its *Decided inside* line; ADR 0023 "The baseline starts a new series at 3.0, as a new minor does"; ADR 0026 "Runs are compared within one series only" | decision records; 0012 is marked amended (T13); 0026 still holds |
| `docs/factory/release-runbook.md` per-release paragraphs (lines 119, 158, 209, 324, 355) and `docs/factory/reference.md` line 105 | describe what those releases did then |
| older contracts, requirements and reviews (`contracts/57-*`, `contracts/286-*`, `contracts/326-release.md`, `docs/requirements/*`, `reviews/*`) | records of earlier slices |
| `run-overrides.md` line 38 "`series` is the series of the session" | still true: the session's series under the new rule |
| `run-andon.md` line 10 and `run-overrides.md` "A countermeasure whose only form is a change of plugin text writes no override …" | still true: the proposing run writes no override ([348-a3](348-a3.md) 3.1) |
| `a3.md` section 6 *Reading* ("also when it sits in series `1.3`") and section 7 item 2; the reason table row `needs a plugin change` | still true: a series `1.3` now arises from a person's start; the proposing run keeps the reason |
| `hansei.md` "**Which versions the standard reads.** v3, v4, v5 and v6." and the marker | the record does not change |
| `a3.md` "**The run has at most one experiment.**", `known versions are \`1\`, \`2\`, \`3\` and \`4\``, the v4 marker prose | the A3 stays v4 with at most one experiment |
| QA's role file line on "release moved 1.2 to 1.3" | QA's role knowledge; QA decides |

No text in `plugins/factory/skills/run/SKILL.md` or any `references/run-*.md` changes: the router already says when `baseline.md` (step 0, 8.10, 9) and `a3.md` (step 9, and whenever an override is written) are read, and both new rules are read at those moments (the person's start at step 0 through `baseline.md` section 6; the plugin-change experiment at step 9.2 and when an override is written). So the split allow-files, the router cap and the Light and Heavy walks are untouched.

## 4. The pin table (every check that pins a sentence the slice changes)

Each sentence of section 3 was cut to its distinctive phrase and searched with `git grep -nF` over `tests/` on `origin/main` (the terms above). Every hit:

| # | Test | Check | Text now | Text after |
|---|---|---|---|---|
| 1 | `tests/factory/test_slice3_table.sh:226` | `baseline-major-new-series` | `A new major starts a new series exactly as a new minor does` | `A new major starts a new series` |
| 2 | `tests/factory/test_slice6_text.sh:34` | `baseline-carry-new-minor` | `A new minor starts a new series` | `When a new series starts` (rename the check `baseline-carry-new-series`) |
| 3 | `tests/factory/test_baseline_a3.sh:398` | `o4-records-line-in-template` | the whole template line with its parenthesis | its first part: `- records: schema v3 and v4 read together \| schema v4 and v5 read together \| schema v3, v4 and v5 read together` |
| 4 | `tests/factory/test_gemba.sh:460` | `g5-baseline-v3-v5-sentence` | `a series holding v3 and v5 with no v4 cannot arise from release series` | `the schemas the series holds, ascending` (the sentence is removed: a v3-and-v5 series can now arise) |
| 5 | `tests/factory/test_a3_v4_286.sh:168` | `c2-a3-sections-4-to-7-unchanged` | `a3.md` sections 4 to 7 equal `origin/main`'s | sections 6 and 7 equal `origin/main`'s (`s67`: from `## 6. ` to `## 8. `); sections 4 and 5 change by design ([348-a3](348-a3.md) 3.2). After the merge the original check passes again; QA may keep the narrower one |
| 8 | `tests/factory/fixtures/baseline/expected.tsv` rows A (lines 1, 3, 4, 98, 99), B (14, 16, 22), W (86 to 93), W2 (94), W3 (95 to 97) | the replay's series headings, `releases:`, `standard:`, `previous series` lines | the old rule: one series per minor (1.1 and 1.2; 3.7 and 3.8) | recomputed by S1: 1.1.x and 1.2.0 are one series, 3.7 and 3.8 one series. W, W2 and W3 exist to test the carry-over between two series: QA re-expresses them with a major (2.x to 3.x) or a person's start so the `previous series` lines still have two series to compare. **Unverified** which other rows move; QA re-runs the replay |
| 9 | `tests/factory/fixtures/baseline/expected-real.tsv:12,13` | `S5+S2` series headings | `Series 1.1 — replaced by 1.2 (first item pending)`, `Series 1.2 — current` | recomputed by S1 (the 1.1 and 1.2 records are one series); **unverified** in detail |
| 10 | `tests/factory/fixtures/baseline/a3-expected.tsv:18` and `tests/factory/baseline_replay.py:638-640` | `Q2 change` | `not comparable (release moved from 1.2 to 1.3)`, from records of 1.2.0 and 1.3.0 | same expected text, with a fixture in which 1.3 is a person's start (an A3 `new series from 1.3` entry) or a major; P and P2 (`neither` sets) **unverified**: a 1.3 record without `X` may now be a before-item |
| 11 | `tests/factory/baseline_replay.py` (series by `M.N`: lines 331 to 340, 376, 413 to 461, 528 to 536, 609) and `tests/factory/runs_replay.py:161-163` | the replay's model of the standard | series = `M.N` of the release; runs placed by the stated `<M.N>` | S1 to S5 of [348-series](348-series.md); `fixtures/runs286/E4.expected` keeps its skip line when the blocks are given as starts (3.9, a person's 3.10) and the 3.8 A3 falls in none (**unverified**) |

Rows 6 and 7 of round 1 (`test_slice6_text.sh` `version-3-13-0`, `test_bundle_326.sh` `rel-changelog-entry-is-newest`) are gone: #347 re-pointed both (now `version-is-semver` and `version-is-the-newest-release` at `test_slice6_text.sh:59-60`, and `rel-changelog-entry-once` at `test_bundle_326.sh:196`), and they hold for 3.15.0 without an edit: `plugin.json` reads `3.15.0` and the first `^## factory [0-9]` heading is `## factory 3.15.0 (#348)`; `## factory 3.13.0 (#326)` still occurs once. The row numbers below keep round 1's numbers so earlier references stay true.

Also **checked**, not a pin of a changed sentence: `tests/factory/test_lean_rules.sh:170-176` (`ac19-changelog-has-the-standard-fingerprint`, `ac19-changelog-has-the-tooling-fingerprint`). With no `## factory unreleased` heading in `CHANGELOG.md` they run against the newest `## factory <version>` entry, so they pass only when the 3.15.0 entry's fingerprints line holds what `fingerprint.sh` prints for the merged plugin (section 1: recomputed after the last rework). If the merge train raises the version (section 1), the fingerprints do not change with it: `fingerprint.sh` hashes `skills/run/SKILL.md`, `references/*.md` and `agents/*.md` (standard) and `hooks/`, `scripts/` (tooling), not `plugin.json` (read in `plugins/factory/scripts/fingerprint.sh`, lines 54 to 69). `tests/factory/test_release_mode_347.sh` reads this repository's `docs/agents/factory.md` (`s10-*`), not its `CHANGELOG.md`; this slice changes neither of its inputs.

Checked and **not** moving: `test_slice3_table.sh:231-243` (2.18.0 to 3.0.0 is a major: series 2.18 and 3.0 as today); `test_baseline_replay.sh:72,89,160` (`records:` and `releases:` keep their form; scenario F1 is one series under both rules); `test_baseline_a3.sh:166` (the `answer` grammar is cut from the bullet's `Grammar of an entry:` sentence, which stays; the new-series sentence must not repeat those words), `:201`, `:207`, `:406-414`, the `ac16-*` key order (no key is added to the section 2 template or the worked examples); `test_andon_text.sh:143`; `test_slice2_loop.sh:194-200`; `test_a3_check.sh:48` and `test_a3_v4_286.sh:27` (v5 stays an unknown A3 version); `test_baseline_runs_286.sh:17`, `test_lean_rules.sh:158` (the baseline still reads answers of marker v1 to v4); `test_baseline_a3.sh:424`, `test_overturns_artifacts_309.sh:46` (hansei versions unchanged). No soft pin (`if grep … then ck else skip`) was found on these sentences.

## 5. Whole-content guards of the changed files

Found by searching `tests/` for each file's path or name (`a3.md`, `baseline.md`, `hansei.md`, `a3-check`, `$A3`, `$BA`, `$BASE`, `$BL`, `$HA`, `$AC`), not for a sentence. None is a size cap, a line cap or an allow-file: those cover only the router and `references/run-*.md`, which this slice does not touch. The new text must keep each of these at 0 or as stated:

| Test, check | Guards | The slice's text must |
|---|---|---|
| `test_a3_v4_286.sh` `c2-a3-sections-4-to-7-unchanged` | `a3.md` sections 4 to 7 byte-equal to `origin/main` | pin row 5 |
| `test_baseline_a3.sh` `ac3-no-instruction-for-a-mean` | `baseline.md`, `a3.md`: no `average`, no `mean of (all\|the items\|the section)` | not use those words |
| `test_baseline_a3.sh` `ac9-baseline-and-a3-files-no-write-to-plugin-repo` | no `agent-plugins` in `baseline.md`, `a3.md` beyond the existing *Never in* line | name no repository when it says where a changelog is |
| `test_baseline_a3.sh` `ac9-no-plugin-path-write`, `ac18-*`, `ac24-no-instruction-edits-plugins-on-promote` | no write into the plugin root; no blame words; no plugins edit on promote | keep |
| `test_baseline_a3.sh` `ac7-no-hand-edit-of-a-figure` | the body intro sentence "Do not edit a figure: the next update rewrites this whole body." exactly once | keep that sentence when T1 edits the intro |
| `test_slice3_table.sh` `baseline-no-repo-names` | no `check-bump` or `release-class` in `baseline.md` | keep |
| `test_release_split.sh` `baseline-old-reason-gone` | the word `forgotten` absent from `baseline.md` and `hansei.md` | say "a skipped release step", never "forgotten bump" |
| `test_lean_rules.sh` `ac8-no-schema-bump-past-v6`, `ac8-baseline-md-does-not-read-flow-efficiency` | no hansei v7 marker; `baseline.md` reads no flow efficiency | keep |
| `test_baseline_replay.sh` `v5-a3-md-no-gemba-line-content-read`, `v5-no-found-nothing-count-in-baseline-or-a3` | no parsing of gemba content in `a3.md`, no `found nothing` in either file | keep |
| `test_baseline_runs_286.sh` `text-no-baseline-marker-v2` | no baseline v2 marker | keep |
| `test_baseline_a3.sh` `v5-marker-prose-no-v4`, `v4-no-v3-marker-in-template`, `v4-hansei-md-has-the-worked-line`; `test_standard_text.sh` `ac20-*`, `plugin-root-*`, `label-example-root-as-tilde`, `close-no-*`; `test_slice1_text.sh`; `test_overturns_artifacts_309.sh` `ac2-*`; `test_ledger_fields.sh` `ac24-*`; `test_bundle_326.sh` `a318-*` | `hansei.md` | the two `hansei.md` edits stay in the row `series` and one sentence after *Versions* |
| `test_a3_check.sh` `a3check-no-bash4-features`, `a3check-no-network-no-gh`, `file-unchanged` | `a3-check.sh`: bash 3.2, no `gh`/`curl`/`wget`/`nc`, never writes its input | keep |

## 6. Criteria map (the whole slice)

| Ticket line | Contract |
|---|---|
| Behaviour 1 (series start; baseline and the hansei `series:` follow) | [348-series](348-series.md) sections 3, 7 |
| Behaviour 2 (the A3 and the baseline name the release of every item) | [348-series](348-series.md) section 4; [348-a3](348-a3.md) 3.5 |
| Behaviour 3 (a plugin change as the experiment; `a3.md`, `a3-check.sh`) | [348-a3](348-a3.md) sections 3, 4 |
| Behaviour 4 (interim releases and their reason; frequency) | [348-a3](348-a3.md) section 6 (read through #347's seam `run-state.sh interim-releases`) |
| Behaviour 5 (ADR 0030 accepted) | [348-series](348-series.md) section 7 |
| Under test 1 (3.12 and 3.13 one series; 4.0 a new one; the person's start) | [348-series](348-series.md) 3.3 |
| Under test 2 (a plugin-change A3 passes `a3-check.sh`, readings from one series) | [348-a3](348-a3.md) 4.1, 4.2 |
| Deliberately faked (records and A3s are fixtures; the live baseline is not rewritten) | section 1 here; fixtures under `tests/factory/fixtures/series348/` |
| The release (minor 3.15.0, one per item; changelog, stale texts, pins) | sections 1 to 5 here |

No one-way door is open: ADR 0030 decides both doors and ADR 0027 decision 4 the interim release; every choice in the three contracts is a two-way door listed in their tables.

**No per-run step.** The slice adds no `## factory unreleased` entry and no run-close cut covers it: the release of 3.15.0 is this item's own, cut by the merge train's `prepare` and `tag` (section 1). Round 2's per-run form and its section 7 are replaced by this contract (the lead's answer A to Q1, feedback #372).
