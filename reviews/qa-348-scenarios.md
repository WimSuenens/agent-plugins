# QA proof — 348: a series spans releases (ADR 0030)

Build verified: commit 2b59d13 on `item/348` (round 2), in a clean detached checkout of that commit. It holds the rework of round 4: the architect's 9ddf3a1 and c10dc34, QA's checks 5fb2149, the developer's 6dfc7ab and 532a356, the docs-writer's e1e60fb. Round 1 was b4bd5c1. It also holds the developer's build (028f96b to 83144e9), the docs-writer's texts (32a43b1 to 1fbbd4b) and QA's tests (547e8c4, acd0f05, 5848b16). Nothing ran in a live factory session; every record and A3 below is a fixture.

## P1 — run-log: the targeted test, the independent probes and the release checks

`bash tests/factory/test_series_348.sh`: 121 passed, 0 skipped, fail=0 (round 1: 110; round 2 adds the security L1 and L2 checks below).

| Group | Checks | What the run showed |
|---|---|---|
| `a4-*`, `p1-*` to `p10-*`, `p-*` | 19 | the contract's worked example (348-a3 4.1) prints `ok v4`, exit 0; each 4.2 edit prints exactly its one refusal, exit 1; P1 stops P2 to P10, P2 stops P3 to P10, P6 stops P5; refusals in template order, each once; semvers compared as numbers; an override experiment with release-less items still passes |
| `p4-zero-measured`, `p11-*`, `p12-no-before-item`, `p4-and-p12-in-order` | 6 | round 2, security L1: `0 of 3` refused with P4's reason; `5 of 3` gives `refused: before (more items measured than counted)`; `before none` gives `refused: items counted (plugin-change experiment without a before-item)`; both P4 and P12 in that order; `3 of 3` and `10 of 12` pass (numbers, not text). All four refusals were red before the developer's 6dfc7ab |
| `i-*` | 18 | the `interim releases` line: two entries pass; a count that does not match, an entry with no ticket, `j > r`, `j = 0`, a series other than the A3's, a blank value, no count, a repeated line, a line before `guardrails` or after `still uncertain`, a v3 A3 with the line: each refused; the `not captured` forms and an A3 without the line pass |
| `i-no-series*`, `i-override-a3-with-series-ok` | 5 | round 2, security L2: in an override A3 whose `series and release` reads `foo`, or is absent, the interim line's first form gives `refused: interim releases (no series on the series and release line)`, never `series differs`; its `not captured` form passes; with a series it passes |
| `s13-*` | 10 | #347's seam `run-state.sh interim-releases` read on Factory run fixtures: the example line built by 348-a3 6.1, `none` leaves the line out, a bad entry gives the `not captured` line, each resulting A3 passes `a3-check.sh` |
| `t-*` | 46 | the key phrases of `a3.md`, `baseline.md`, `hansei.md`, ADR 0030 (`status: accepted`), ADR 0012 and `CONTEXT.md`; the removed sentences are gone |
| `series-*`, `s5-*` | 17 | the replay of 348-series 3.3: 3.12.0, 3.12.1 and 3.13.0 records in one series `3.12`; a 4.0.0 record opens series `4.0`; a person's `new series from` entry opens one and moves no earlier record; record order does not matter; `items by release` names every item; an old A3 goes in the block its release falls in |

Independent probes of `plugins/factory/scripts/a3-check.sh` on one-line edits of `tests/factory/fixtures/series348/a3-plugin-ok.md` (not in the suite):

| Edit | Output | Exit |
|---|---|---|
| none (the worked example) | `ok v4` | 0 |
| before-item `#31 (4.0.0)` | `refused: items counted (before-item outside the A3's series)`, `refused: items counted (before-item not on a release before the carrying release)` | 1 |
| after-item `#42 (4.1.0)`, change line unchanged | `refused: change (after-item outside the A3's series)` | 1 |
| after-item `#42 (3.14.10)` | `ok v4` (numeric compare) | 0 |
| before-item `#31 (3.9.0)` with series 3.12 | `refused: items counted (before-item outside the A3's series)` (a text compare would pass it) | 1 |
| during-item `#40 (3.13.2)` | `ok v4` | 0 |
| countermeasure `plugin change in factory 3.14 (…)` | `refused: countermeasure (not in its grammar)` | 1 |
| interim line `in series 3.11` | `refused: interim releases (series differs from the series and release line)` | 1 |
| interim line without its count | `refused: interim releases (not in its grammar)` | 1 |
| items counted with no releases | `refused: items counted (item without its release)` | 1 |
| round 2: before `0 of 3` | `refused: before (plugin-change experiment without a before reading)` | 1 |
| round 2: before `12 of 3` | `refused: before (more items measured than counted)` (numeric) | 1 |
| round 2: before `2 of 10` | `ok v4` | 0 |
| round 2: before `3 of 0` | `refused: before (plugin-change experiment without a before reading)` | 1 |
| round 2: items counted `before none` | `refused: items counted (plugin-change experiment without a before-item)` | 1 |
| round 2: series and release `three`, interim line kept | `refused: series and release (not in its grammar)` only (the lead's answer A) | 1 |
| round 2: the same and a countermeasure out of grammar (P2 not run) | `refused: countermeasure (not in its grammar)`, `refused: interim releases (no series on the series and release line)` (the developer's decision, within answer A) | 1 |
| round 2: override A3, series and release `3.12x;` | `refused: interim releases (no series on the series and release line)` | 1 |

Unchanged behaviour: every A3 file under `tests/` and `plugins/` that exists on `origin/main` (20 files) gives byte-equal output and exit code under main's `a3-check.sh` and this build's.

Release checks: `bash plugins/factory/scripts/fingerprint.sh plugins/factory` on 2b59d13 prints `release: 3.15.0`, standard `674e9867…aeae` and tooling `6150485a…2e01`, the values of the changelog entry's last line. `plugin.json` reads `3.15.0`; the newest changelog heading is `## factory 3.15.0 (#348)`. The live baseline issue (#62) still reads one series per minor (`### Series 3.13 — current`, `### Series 3.12 — replaced 2026-11-29 by 3.13`) and holds no `items by release` line: this slice did not rewrite it.

## P2 — scenario-transcript: the lead follows the texts

Each walk is a realistic situation: the reader, the text it is given, and what that text makes it do. A reviewer checks each one against the text itself, read on build 2b59d13.

1. **Three minors, one series** (C1, C6). The Lead updates the baseline of a project whose release records ran on 3.12.0, 3.12.1 and 3.13.0. `baseline.md` section 6 item 2: the only start in major 3 is the lowest release's `M.N`, `3.12`; item 1 says a minor release starts no series. All three records sit in `### Series 3.12 — current`, whose `- releases:` line lists both minors and whose `- items by release:` line groups the items under `factory 3.12.0`, `factory 3.12.1` and `factory 3.13.0`. The replay (P1 `series-*`) gives the same block.
2. **A major opens a new series** (C1, C6). A record of 4.0.0 is added. Item 2's first bullet makes `4.0` a start; the record goes in `### Series 4.0 — current`, and 3.12 becomes history, `replaced <date of that record> by 4.0` (item 4). Item 6: the Lead compares the newest `standard` of series 3.12 (the last value of its `standard:` line) with the current one through `hansei-plan.sh carry`. Series 3.12's text is unchanged by the arrival.
3. **The person starts a series** (C1, C6). During a run on 3.14.0 the person says "start a new series from here". `baseline.md` item 2's last sub-bullet and `a3.md` section 2 *answer* tell the Lead to record `new series from 3.15: <date>` in the run's A3 `answer` line, naming the next `M.N` no record has run on. At the next update, records of 3.15.0 go in series 3.15 and the 3.12 series stays as history. An entry naming 3.13, which a record already ran on, is not applied and is named `skipped: A3 <url> (new series from 3.13 is not above every earlier record)`: no record moves.
4. **The hansei record** (C1). A Lead writes a hansei record on 3.13.0. `hansei.md` still says `series: release` and v6; the row now says the baseline places a release record by its `plugin` release and that one series runs on across minor and patch releases; the sentence "The release that carries ADR 0030 keeps v6" tells the writer no field changes.
5. **Releases of counted items** (C2). The Lead writes an A3 after a run on 3.13.0 and 3.13.1. `a3.md` section 2's template and *items counted* bullet make it write `before #31 (3.12.0), …; during none; after #41 (3.13.1)`; a reading names `factory <semver>[, <semver>]`. In the baseline, `- items by release:` names every record a block names (walk 1). An older A3 with `#<id>` alone stays valid.
6. **A plugin change as the experiment** (C3, C7). Run A, on 3.12.1, cannot fix its problem without a plugin change; its A3 reads `countermeasure: none (needs a plugin change)` and proposes `plugin change: add a "test runner" line … (measure 3 developer, down, target 0)`. Release 3.14.0 carries the change. Run B is frozen on 3.14.0. `a3.md` section 12 makes the proposal run B's experiment from the start; B's own overrides go under `other overrides` as `not measured (not this run's experiment)`. At the close the Lead classifies the records by section 12's five rules: records of series 3.12 on 3.12.0 to 3.13.0 with the reference key are before-items, B's items on 3.14.0 are after-items. It writes the section 12 lines; `a3-check.sh` prints `ok v4` (P1, the worked example), and refuses the same A3 when a before-item is from another major or a lower minor, or an after-item predates 3.14.0. Round 2: a before reading with `0 of 3` or more measured than counted (`5 of 3`) is refused, so the run cannot claim a reading it did not capture.
7. **No before-reading** (C3). As walk 6, but no record of series 3.12 has the reference key. Section 12's last bullet: no plugin-change experiment; the A3 reads `none (no measure with a captured before-reading)`, as section 5 item 4 requires. Should the Lead still write the experiment lines with `items counted: before none`, `a3-check.sh` refuses it (P12), and `a3.md` section 12 *The check* names that refusal.
8. **Interim releases** (C4). Run B cut interim release 3.14.1 for #41 ("urgent fix of the checkout"). At step 9 the Lead runs `run-state.sh interim-releases` on the run ticket's body (`a3.md` 2.3) and writes `- interim releases: 1: 3.14.1 #41 (urgent fix of the checkout) — runs with one: 1 of 3 in series 3.12`, after `guardrails`; `<j> of <r>` counts the series' A3s that had one, so the person sees when interim releases become frequent. Exit 0 with nothing gives no line; exit 2 gives the `not captured` line from 2.3's table. P1 `s13-*` run each branch. When the A3's `series and release` line holds no `<M.N>`, the line's series tail cannot be compared, and the check says so (`no series on the series and release line`) instead of passing it.
9. **The decision** (C5). A reader opens ADR 0030: `status: accepted`; ADR 0012 points to it as amending its series rule; `CONTEXT.md` defines a series as starting at a major release or when the person starts one.
10. **The release** (C9). The person reads `CHANGELOG.md` `## factory 3.15.0 (#348)`: a minor release, standard text and tooling changed, no migration, the series regrouped at the next baseline update, restart sessions; the fingerprints match `fingerprint.sh` (P1). `README.md`, `docs/factory/release-runbook.md` and `docs/factory/reference.md` no longer say a minor starts a new series.
11. **Faked, not live** (C8). The Lead running this slice's item writes no baseline issue: no text or script of the slice edits issue #62, every record and A3 of the tests is a fixture under `tests/factory/fixtures/`, and #62 still reads the old per-minor blocks (P1).
