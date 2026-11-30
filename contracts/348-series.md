# Contract 348 — Series: a measurement series spans releases until a major release or the person starts one

Slice [#348](https://github.com/WimSuenens/agent-plugins/issues/348) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0030](../docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md) decision 1 · Sister contracts [348-a3](348-a3.md) (the plugin change as the experiment, the interim-release line, `a3-check.sh`) and [348-release](348-release.md) (release class, changelog entry, stale texts, pins)

## Paths

Paths:
- plugins/factory/references/baseline.md
- plugins/factory/references/hansei.md
- CONTEXT.md
- docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md
- docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md
- tests/factory/test_series_348.sh
- tests/factory/fixtures/series348/
- tests/factory/baseline_replay.py
- tests/factory/runs_replay.py
- tests/factory/fixtures/baseline/
- tests/factory/fixtures/runs286/
- tests/factory/test_baseline_replay.sh
- tests/factory/test_baseline_runs_286.sh
- contracts/348-series.md
shared: CONTEXT.md

`baseline.md` and `hansei.md` are the developer's; `CONTEXT.md`, the two ADRs and this file the architect's; the tests and fixtures QA's. No new ADR: ADR 0030 decides the doors, and every choice below is a two-way door (section 8), so `adr-number` is not on the `shared:` line. The developer adds no test of its own (text only in this contract).

## 1. What changes, in one paragraph

Today a record's series is the `M.N` of its release, so every minor release opens a new series. After this slice a series **runs on across minor and patch releases**; a new one starts only at a **major release** or at a release **the person named**. The series a record is in is still **derived** by the Lead from the records (no record line changes, the hansei schema stays v6), now from the record's release and a list of series starts. The baseline names the release of every item it counts. Nothing about calibration records, the reference section, band sections, `release crossed`, the honesty rule or the marker `<!-- factory:baseline v1 -->` changes.

## 2. Seams

| Seam | Where | Who reads it |
|---|---|---|
| S1 the series rule | `baseline.md` section 3 items 4 and 5, section 6 items 1 to 6 | the Lead at every baseline update; QA's `baseline_replay.py` replays it |
| S2 the person's start | an entry of the A3 `answer` line, `new series from <M.N>: <YYYY-MM-DD>` ([348-a3](348-a3.md) section 5), read by `baseline.md` section 6 item 2 | the Lead (writes it, reads it back); the replay |
| S3 the body's series block | `baseline.md` section 7: the `standard:` line, the new `items by release:` line, the `records:` line | the person reading the issue; the replay |
| S4 v5 and v6 in one series | `baseline.md` section 3 item 2 | every reading (baseline section 4 and the A3's readings, which use it) |
| S5 where a run goes | `baseline.md` section 9, *What is read* | the Lead; QA's `runs_replay.py` |
| S6 the record's `series` field | `hansei.md` section 3, *Header fields*, row `series` | the Lead at close |

No script places a record in a series: `baseline.md` section 1 says no script computes a figure, and a search of `plugins/factory/scripts/` for `series` finds only `a3-check.sh` (grammar of A3 lines) and `hansei-plan.sh carry` (compares two fingerprints, unchanged). So S1 is standard text the Lead follows, and its test is QA's replay of it.

## 3. S1 — the series rule (`baseline.md`)

### 3.1 Section 3, items 4 and 5

- **Item 4, first bullet.** `series: release` and a `plugin:` line matching the semver pattern (unchanged) gives the record's **release** `M.N.P`; the record is in the series that section 6 places that release in. The words "→ series `M.N`" go.
- **Item 5** is renamed **The release's standard.** The `standard:` of the earliest readable record **of the same `M.N`** (same major and minor). A later record of the same `M.N` whose `standard` differs is excluded and named with the text that exists today, unchanged: `excluded: #<id> <url> (standard differs under <M.N>; the declared release step was skipped, see andon kind 6)`. Records with the same `standard` and a different `tooling` or patch, **and records of a later minor of the same series**, join the series; the series block lists every release, every `standard` and every `tooling` value it holds.

The exclusion is still keyed by `M.N`, not by series: a standard change under one minor is still a forgotten bump (andon kind 6); a standard change between two minors is now normal inside a series.

### 3.2 Section 6, items 1 to 6 (statements; the developer words them, the key phrases in bold are required verbatim)

1. Item 1 keeps its three sentences and adds one: **`A minor release starts none either`** (ADR 0030): its records join the running series, and the block names the release of each item (S3).
2. Item 2 is replaced. **What starts a series.** Releases are compared as numbers (major, minor, patch), never by the order records were posted. Series starts are:
   - (a) for each major that has a readable release record, the `M.N` of the **lowest release among that major's records**: **`A new major starts a new series`** (`2.18` to `3.0`, `3.13` to `4.0`);
   - (b) each `M.N` named by an A3 `answer` entry `new series from <M.N>: <YYYY-MM-DD>` (S2), read from every v4 A3 that *Find A3s* returns.
   A record is in the series of the **highest start at or below its release within its major**. A series is named after its start (`X.Y`). The older series stays on the issue as history (items 4 and 5). The earlier series is unchanged by the arrival (the sentence exists today and stays).
   - An entry whose `<M.N>` is not above the release of every readable record created before that A3's `created_at` is **not applied** and is named under `## Skipped and excluded`: **`skipped: A3 <url> (new series from <M.N> is not above every earlier record)`**. An entry out of the grammar of S2 is named `skipped: A3 <url> (answer line not in its grammar)` and not applied (the A3's other answer entries are still read as today). So a person's start never moves a record already placed.
   - When the person asks for a new series, the Lead records it in the A3 of the run (`references/a3.md` section 2, *answer*), naming the next `M.N` no record has run on; when the run posts no A3, in the next A3 it posts.
3. Item 3: the **current series** is the series the session's release falls in by item 2 (the release still read from `fingerprint.sh` at step 0 and written into the label at step 5). With no record in it yet it is named after its start; when the session's release is in a major with no readable record, after the session's `M.N`. It stays the first block, with `0 items` and every figure `not captured (no items in series)` when empty, as today.
4. Item 4 (history, newest first, `replaced <YYYY-MM-DD> by <M.N>`) is unchanged, except that the pending form names the current series: `replaced by <the current series' name> (first item pending)`.
5. Item 5 becomes: a patch, a tooling-only change or a minor release never starts a new series, and a new series never leaves the old one off the issue.
6. Item 6, carry-over: the sentence "A new minor starts a new series." becomes **`When a new series starts`** (item 2), the older series is the reference for the new one only while the `standard` fingerprint is unchanged; the comparison uses the **newest `standard` of the older series** (the last value of its `standard:` line) in `hansei-plan.sh carry`. The rest of the item, the `- previous series:` line and the *indicative* rule, is unchanged.

The reference section, *Dropped overrides*, *As the answers move it* and the worked example of section 6 are unchanged.

### 3.3 Expected behaviour (QA replays these; each line is observable in the composed body)

Records, all v6, all `series: release`, `active overrides: none`, in `created_at` order; one v4 A3 whose `answer` line is `none (no override to settle); new series from 4.2: 2027-01-10`, created after #15 and before #16; session release `4.2.0`:

| Record | Release | `standard` | Placed |
|---|---|---|---|
| #11 | 3.12.0 | S12 | series 3.12 |
| #12 | 3.12.1 | S12 | series 3.12 (patch) |
| #13 | 3.13.0 | S13 | series 3.12 (minor joins) |
| #14 | 3.13.0 | S13x | excluded: standard differs under 3.13 |
| #15 | 4.0.0 | S40 | series 4.0 (major starts) |
| #16 | 4.1.0 | S41 | series 4.0 |
| #17 | 4.2.0 | S42 | series 4.2 (the person's start) |

The composed body then holds, among its lines (`<u17>` and so on are the records' URLs):

```
### Series 4.2 — current
- releases: factory 4.2.0
- items by release: factory 4.2.0: #17
- standard: S42
- previous series: 4.0 (indicative (standard changed))
### Series 4.0 — replaced <created_at date of #17> by 4.2
- releases: factory 4.0.0, 4.1.0
- items by release: factory 4.0.0: #15; factory 4.1.0: #16
- standard: S40, S41
### Series 3.12 — replaced <created_at date of #15> by 4.0
- releases: factory 3.12.0, 3.12.1, 3.13.0
- items by release: factory 3.12.0: #11; factory 3.12.1: #12; factory 3.13.0: #13
- standard: S12, S13
- excluded: #14 <u14> (standard differs under 3.13; the declared release step was skipped, see andon kind 6)
```

(`S12` and so on stand for 64-hex values; `previous series` compares S41, the newest of 4.0, with S42.) Contrasts:

- The same records with **no** A3 entry: #17 is in series 4.0 (`releases: factory 4.0.0, 4.1.0, 4.2.0`), series 4.0 is current, and its `previous series` line names 3.12, compared on 3.12's newest standard S13 with the session's: `- previous series: 3.12 (indicative (standard changed))`.
- An A3 entry `new series from 4.1: …` created after #16 (release 4.1.0 already has a record): not applied; `skipped: A3 <url> (new series from 4.1 is not above every earlier record)`; #16 stays in 4.0.
- Session `4.3.0` with an entry `new series from 4.3` and no 4.3 record: the current block is `### Series 4.3 — current` with `0 items`, and 4.2 reads `replaced by 4.3 (first item pending)`.
- A pre-release record (`series: calibration (pre-baseline)`) is in no series whatever its release, as today.

The `## Under test` lines of #348 map here: *records from 3.12 and 3.13 fall in one series* (#11 to #13), *a record from 4.0 opens a new one* (#15), *the person can open a new series* (#17 and the skipped contrast).

## 4. S3 — the series block (`baseline.md` section 7)

- `- standard: <64 hex>[, <64 hex> …]`: every `standard` value of the series' records, in release order, each once. One value reads as today.
- New line, always present, directly after `- releases:`: **`- items by release: factory <semver>: #<id>, #<id>[; factory <semver>: #<id> …]`**: every record the block names in its sections, under `not in any section` or under `not in any band section` (excluded and skipped records are not in a series), grouped by release in release order, items in close order within a release. In the empty current series it reads `- items by release: none`. This is how the baseline names the release of every item it counts (ADR 0030 decision 1); the `- items:` lines of the sections keep their form.
- The `- records:` line keeps its key, place and the three forms it lists today, as the first text of the template line (`- records: schema v3 and v4 read together | schema v4 and v5 read together | schema v3, v4 and v5 read together`); its parenthesis is replaced by the general rule, with the words **`the schemas the series holds, ascending`**: `v<a> and v<b>` for two, `v<a>, v<b> and v<c>` for three or more, written only when the series holds more than one schema. `schema v5 and v6 read together` is a valid form. The sentences that say a v3-and-v5 series or a v6 series with an older schema cannot arise are removed: with series across minors both can.
- The worked body of section 7 is moved off the old rule (it shows a 1.2 session with a 1.1 history, which is now one series): its session becomes `2.0.0`, its current block `### Series 2.0 — current` with `- releases: factory 2.0.0 (the session's release)` and `- items by release: none`, its history block `### Series 1.1 — replaced by 2.0 (first item pending)` with `- items by release: factory 1.1.0: #5`.
- The intro sentence of the body and of the file, "What normal looks like for this project, per factory release.", says **`per measurement series`** instead of "per factory release".

## 5. S4 — v5 and v6 records in one series (`baseline.md` section 3, item 2)

A v6 record counts `overturned two-way decisions` with another meaning than a v5 record (`hansei.md`, *Versions*: never compare that count across v5 and v6). Under the old rule they never shared a series; now they do (a 3.x series holds v5 records up to 3.11 and v6 from 3.12). Rule, added to item 2: in a series, or a reading, that holds both v5 and v6 records, the v5 records' `overturned two-way decisions` value is read as not captured with the standard's own reason **`counted with the v5 meaning`** (a fixed text, not in a code span); every other field of a v5 record is read as before. Example: v5 record #20 with `overturned two-way decisions 2` and v6 record #21 with `1` give `overturned two-way decisions 1 (1 of 2 items, 1 not captured)`; two v5 records alone (no v6 in the series) read as today.

## 6. S5 — where a run goes (`baseline.md` section 9)

Today a v4 A3 goes in the block of the `<M.N>` its `series and release` line states, and is `skipped: A3 <url> (series <M.N> has no block)` when no block has that name. Old A3s state per-minor series (`3.10`) that no longer exist as blocks, so the placement moves to the release: *What is read* reads the `series and release` line's `<M.N>` **and its `factory <semver>`**, and a run goes in the block of the series that `<semver>` falls in (section 6, item 2). An A3 whose release falls in no block on the page keeps today's skip line, unchanged: `skipped: A3 <url> (series <M.N> has no block)`. Everything else of section 9 is unchanged.

Expected: an A3 `series and release: 3.10; factory 3.10.0; …` with blocks `3.9` (start 3.9) and `3.12` (a person's start at 3.12) goes in `3.9`; with blocks `3.9` only and an A3 of `2.8.0`, the skip line names `series 2.8`.

## 7. S6, the glossary and the ADRs

- **`hansei.md`, *Header fields*, row `series`**: the *What it holds* cell keeps its two values and adds: the baseline places a `release` record in a series by its `plugin` release (`references/baseline.md`, section 6), and one series runs on across minor and patch releases. After the *Versions* paragraphs, one sentence in their form: `The release that carries ADR 0030 keeps v6: the series rule changed in the baseline, not in the record.` (no version number: the slice ships as 3.15.0 ([348-release](348-release.md) section 1), but the merge train raises it to the next minor if another slice takes 3.15.0 first and does not edit standard text, so the sentence names the decision, not the number; a test pins the words **`keeps v6: the series rule changed in the baseline`**). No key, order, grammar or meaning of the record changes, so the marker stays `<!-- factory:hansei v6 -->` and `**Which versions the standard reads.** v3, v4, v5 and v6.` is unchanged.
- **`CONTEXT.md`** (architect, in this slice): *Release* reads "a major release, or the person, starts a new measurement series" in place of "a major release resets the baseline"; *Countermeasure experiment* reads "the run's one override, or one plugin change carried by the run's release (ADR 0030), that names the measure it is meant to move", and its before-items "items closed before it started, or, for a plugin change, on a release before the one that carried it". *Series* is already right (PR #341).
- **ADR 0030**: `status: accepted`, and a `## Consequences` section naming the two-way doors of section 8 with a link to this contract and [348-a3](348-a3.md). **ADR 0012**: `status: proposed, amended by 0030` (point 3, "a baseline resets on a major or minor release only", is amended; its text stays as the record of what was decided then).

## 8. Two-way doors decided here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| D1 derived or asserted series | derived from the record's release plus the list of starts; no record line changes, schema stays v6 | a `series: <X.Y>` value written in each record (asserted): a schema bump to v7, and a wrong value stays on the tracker for good | rewrite of baseline.md section 6; records untouched |
| D2 where the person's start lives | an A3 `answer` entry, read like the `drop` entries already are | a `series-start:` line in `docs/agents/factory.md` (needs an ownership row for the Lead and the setup template, which slice #347 owns); a comment on the baseline issue (its comments are the person's and never read) | move the entries to another source; old A3s keep theirs |
| D3 history | the rule applies to every record, old ones included: the 3.x minors already on the tracker become one series at the next update | a cut-over at the release that carries this rule, keeping old per-minor series: a permanent special case in the rule | recompute: the page is derived |
| D4 series name | the `M.N` of the start: the lowest release of a major, or the `M.N` the person named | the full semver; the first record's `M.N` for a person's start | relabel on recompute |
| D5 the release of every item | one `items by release:` line per series block | a release in every `- items:` entry (breaks every golden items line of the replay) | one line of section 7 |
| D6 v5 with v6 | the v5 overturned count is not captured in a mixed series | reading both meanings together; dropping v5 records from mixed series | one sentence |
| D7 runs placement | by the A3's release | by its stated `<M.N>` (loses every old A3 at the first update) | one sentence of section 9 |

## 9. Criteria map (this contract)

| Ticket line | Where |
|---|---|
| Behaviour 1: a series starts at a major, or when the person says so; baseline and hansei `series:` follow | sections 3, 7 |
| Behaviour 2 (baseline half): the baseline names the release of every item it counts | section 4 |
| Behaviour 5: ADR 0030 accepted | section 7 |
| Under test 1: 3.12 and 3.13 in one series; 4.0 opens a new one; the person can open one | section 3.3 |
| Deliberately faked: records are fixtures; the live baseline issue is not rewritten | QA's fixtures under `tests/factory/fixtures/series348/` |

The A3 half of Behaviour 2, Behaviour 3 and 4, and Under test 2 are in [348-a3](348-a3.md).
