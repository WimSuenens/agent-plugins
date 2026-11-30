# Contract 349 — Release 3.16.0: version, changelog, every text that states a changed rule, the pins that move, the whole-file guards, and the map of every criterion

Slice [#349](https://github.com/WimSuenens/agent-plugins/issues/349) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contracts [349-bundling](349-bundling.md) and [349-direct-route](349-direct-route.md) (the seams and the behaviour) · Follows the shape of [348-release](348-release.md)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- README.md
- docs/factory/reference.md
- plugins/factory/scripts/start-gate.sh
- contracts/349-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only), and so is `start-gate.sh` (its header line 10 only, T15); `CHANGELOG.md`, `README.md` and `docs/factory/reference.md` the docs-writer's. Both shared files are the ones this repository's release hook resolves in the merge train. The slice's list is the union of the three `349-*` blocks.

## 1. Release class and version

Run #346 is frozen on factory 3.13.0. `docs/agents/factory.md`, *Releasing the factory plugin*: "A run frozen on a release before 3.14.0 merges per item whatever this file says, because its merge train knows no mode". So this slice ships its own version, as #348 did; no `unreleased` entry and no run-close cut apply to it.

The lead ran the release-class check on the slice's paths; its answer line, quoted from the brief (#388):

> `needs: minor bump (standard work), 3.15.0 -> 3.16.0`

- `plugins/factory/.claude-plugin/plugin.json` `version`: `3.15.0` becomes **`3.16.0`**, a **minor** release: the router, `references/run-route.md`, the new `references/items.md` and `agents/integrator.md` are standard work; `scripts/integrator.sh` and `scripts/plan-check.sh` are tooling. No major: no record, ledger, marker or file layout changes (hansei v6, A3 v4, baseline v1, ledger v1, `factory-state: 2`); the snapshot and plan fields gain optional names and keep every old one, so no project migrates. The estimate comment's marker `<!-- factory:paths v1 -->` is new and read by no script.
- **The merge train.** The 3.13.0 plugin's `release-hook.sh` calls `scripts/release.sh`: at *Open PR* its `check` passes with `3.16.0` on the branch; in the merge train `prepare` passes, or, when another item merged first and took `3.16.0`, raises this one to the next minor and moves the heading `## factory <version> (#349)` and its `Release:` line with it; after the merge `tag` tags `factory-v<version>` and pushes it.
- **Text that names the version.** Only the release files (`plugin.json`, the changelog entry, the docs-writer's texts of section 3). No standard text and no ADR names it; ADR 0028's Consequences name #349.
- **Fingerprints.** `standard` and `tooling` both move. Both are recomputed with `bash plugins/factory/scripts/fingerprint.sh plugins/factory` after the last change of standard text and scripts (after QA's and security's pass and the last rework), written in the changelog entry's last line, never invented.

## 2. The changelog entry (docs-writer)

`## factory 3.16.0 (#349)` above `## factory 3.15.0 (#348)`, in its form: a `Release:` line (`` `3.16.0` ``, a **minor** release, standard text and tooling changed, no migration, restart sessions), the decision ([ADR 0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md), now accepted) and the three contracts, then for the person who runs the factory:

- in a direct run you give tickets and their dependencies; the Lead estimates each ticket's paths, and the integrator bundles tickets whose paths overlap into one item (one branch, one pull request), runs items that do not overlap side by side, and orders them by their dependencies; the same board gives the same bundling;
- when an architect's contract shows an overlap the estimates missed, two items merge when neither has started building, and otherwise the later one waits;
- a direct run's own texts and its plan speak of tickets and items (`expected items`, `first item leaves out`); the word slice stays for the map route, and for now in the run text both routes share (until ADR 0029's slice);
- when your wish conflicts with a repository rule, the Lead keeps the rule and tells you in one line; it asks only on a one-way door;

then **Tests**, **Old texts confirmed, not changed** (the second table of section 3), **Unverified** (what only a live run shows: whether the Lead's estimates are close enough that late overlaps stay rare), and the fingerprints line (section 1).

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, each run as `git grep -nIiF` over the worktree with `docs/agents/roles`, `docs/agents/skills`, `work`, `reviews`, `apps` and `CHANGELOG.md` left out, then again over `tests/` alone: `started later`, `exists only after the architect`, `only after the architect stage`, `no path list yet`, `cut the slice`, `Slice tickets`, `Cut each slice`, `later one waits`, `pauses the slice`, `path lists of each slice`, `which slices start`, `in the direct route`, `direct route`, `slices cut from`, `first slice that rests`, `` without `/wayfinding:beachhead` ``, `expected slices`, `first slice leaves out`, `missing: expected`, `0028`, `bundle`, `estimate`, `side by side`, `one at a time`, `slice by slice`, `Slices run in parallel whenever`, `Tickets whose lists overlap`, `slice in flight or an earlier start`, `Who is asked`, `Nothing else in the plan waits`, `3.15.0`, `3.16`, `Forty-one`, `is the newest`, `Factory reference (release`. The changed figures are the version (`3.15.0` to `3.16.0`, digits only) and the reference page's contract count (`Forty-one`, word form, rising by three). The partial statements were searched as well: "Two slices overlap when … both name a shared path" (ADR 0016 point 2; now a shared entry alone serializes but does not bundle) through `shared path` and `both name`; "the slice that started later" (run-parallel; names the pause only, the merge is new) through `started` and `later`.

| # | Text now (where) | Changed to | Role |
|---|---|---|---|
| T1 | step 4 "In the map route, invoke `/wayfinding:beachhead` … in the direct route cut the slice from the destination's **Done when** (no beachhead skill, no map). Its number is `<id>`." (router line 170) | the two paragraphs of [349-direct-route](349-direct-route.md) 3.2 | developer |
| T2 | step 2 "(*The direct route*: … the slices cut from Done when)" (router line 102) | `the tickets bundled into items` ([349-direct-route](349-direct-route.md) 3.1) | developer |
| T3 | *The direct route* item 2 "the first slice that rests on them", item 3 "**Slices.** Cut each slice straight … without `/wayfinding:beachhead`.", item 4 "Slice tickets are added" (`run-route.md` lines 46 to 48) | [349-direct-route](349-direct-route.md) 4.1, 4.2 | developer |
| T4 | *The plan*: no rule for the direct route's field names; *Who is asked*: no rule for a wish against a repository rule (`run-route.md` after line 33, line 37) | [349-direct-route](349-direct-route.md) 4.3, 4.4 | developer |
| T5 | `plan-check.sh` header "expected slices, first slice leaves out" and "the first slice leaves out: <list>" (lines 6, 14), the field loop (line 70) and the leave-out line (lines 141, 142) | [349-direct-route](349-direct-route.md) section 6 | developer |
| T6 | `integrator.sh` header: the snapshot is `{"now", "slices"}` only, "A slice in flight or merge-ready holds its paths" (lines 4 to 6, 24) | the `tickets` key, `build_started`, `started`, the bundle lines ([349-bundling](349-bundling.md) sections 2 to 4) | developer |
| T7 | `agents/integrator.md` *Input* "the path lists of each slice's contracts" (line 18), *Plan* without bundle lines | [349-bundling](349-bundling.md) section 6 | developer |
| T8 | `status: proposed` (ADR 0028) | `accepted`, with Consequences | architect (this slice) |
| T9 | *Path list* "Tickets whose lists overlap form one item" (`CONTEXT.md` line 108); no term *Late overlap* | "(a shared entry alone does not bundle them)"; *Late overlap* added | architect (this slice) |
| T10 | "Slices run in parallel whenever their path lists do not overlap, with no count limit …" (`README.md` line 115) | the paragraph stays; one sentence after it: in a direct run the integrator bundles the person's tickets whose estimated paths overlap into one item, runs items side by side when they do not, merges two items on a late overlap before a build and otherwise lets the later wait ([ADR 0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md)) | docs-writer |
| T11 | "`3.15.0` (…) is the newest" (`README.md` line 199, the release list) | `3.15.0` listed like the others, and `3.16.0` (tickets bundled into items by path overlap; a direct run speaks of tickets and items; a minor release, no migration) is the newest | docs-writer |
| T12 | `# Factory reference (release 3.15.0)`; "Forty-one contracts: …" (`docs/factory/reference.md` lines 1, 9) | `(release 3.16.0)`; the count word rises by three and the line gains `three from 3.16.0 (`349-*`, …)` | docs-writer |
| T13 | the 64-parallel-slices entry (`docs/factory/reference.md` line 172) | a "Changed for 3.16.0 by 349-bundling" sentence in the page's form (in a direct run the overlap rule also bundles tickets); three new entries for the 349 contracts after 348-release | docs-writer |
| T14 | `"version": "3.15.0"` (`plugin.json` line 3) | `"version": "3.16.0"` | developer |
| T15 | `start-gate.sh` header line 10: "merge, order, advise, start, pause and measure lines, as integrator.sh prints them" | the line of [349-bundling](349-bundling.md) section 6 (the bundle lines first) | developer |
| T16 | `integrator.sh` header line 7: `"started" (its ledger's started:, UTC ISO)` | both forms and the refusal ([349-bundling](349-bundling.md) sections 2 and 6) | developer |
| T17 | run-route.md *The plan*: "In the direct route the last two fields are `expected items` and `first item leaves out`" (line 35; the template's last line is the optional `- artefact:`, QA F1) | the sentence of [349-direct-route](349-direct-route.md) 4.3 (the two fields just above `artefact`) | developer |
| T18 | `docs/factory/reference.md` line 9: "… and the release) three from 3.15.0 (`348-*` …" (the "and" before the 3.15.0 group was lost) | "… and the release), three from 3.15.0 (`348-*`, …, and the release) and three from 3.16.0 (`349-*`, …)": a comma before the 3.15.0 group, `and` only before the last group | docs-writer |

**Old texts confirmed, not changed** (they state history, or a rule that still holds where they are read):

| Text (where) | Why it stays |
|---|---|
| `run-parallel.md` line 19 "A slice's list exists only after the architect stage", "a new overlap pauses the slice that started **later**", and line 7 "Slices run side by side …" | true in the map route; in a direct run `items.md` says it governs ([349-direct-route](349-direct-route.md) section 8, D3: proof-A caps full) |
| router *The integrator* "which slices start", the events `slice ready`; step 4's heading and board line; *The board*; *Role tasks* `slice ticket`; *Parallel slices* | shared text pinned word for word; deferred D1 (the slice of ADR 0029) |
| `integrator.sh` "no path list yet (the architect stage is not done)"; "no overlap with a slice in flight or an earlier start"; `measure … slices` | the first still holds for an item with no list; the others are machine output, deferred D2 |
| `start-gate.sh` `--slice`, `slice-ready`; `factory-config.sh` line 23; the flow table row "More than 3 expected slices" (`docs/agents/factory.md`, `setup-table.sh`) | machine names, deferred D2 |
| `run-route.md` *The plan* template lines `- expected slices:`, `- first slice leaves out:`, *Before the first slice is built*, the header line 3 | shared and map-route text; the direct names are added beside them (T4) |
| ADR 0016 point 2 ("both name a shared path") and point 4, ADR 0007, ADR 0017 | decision records, already marked amended by 0028; 0016's shared rule still holds for starting items |
| `README.md` lines 8, 55, 59 (slice by slice, cuts each slice) | describe the map route and the factory as a whole; the direct run is added by T10 |
| `contracts/112-integrator.md`, `contracts/64-parallel-slices.md`, `docs/requirements/64-board-as-run-state.md` | records of earlier slices; 349-bundling extends 112 |
| `test_parallel.sh` `ac33` sentence and the beachhead skill's `path list` | unchanged; the new texts never say "one at a time" |

## 4. The pin table (every check that pins a sentence the slice changes)

Each sentence of section 3 was cut to its distinctive phrase and searched with `git grep -nIF` over `tests/` (the terms above). Every hit:

| # | Test | Check | Text now | Text after |
|---|---|---|---|---|
| 1 | `tests/factory/test_slice4_text.sh:64` | `router-step4-direct-no-beachhead` | `in the direct route cut the slice from the destination's **Done when**` | `In the direct route the person's tickets are bundled into items` |
| 2 | `tests/factory/fixtures/split/slice4-added.txt:8` | `test_run_split.sh` `a2`, `a2b` (proof A) | the old step-4 line | the new map-route line of [349-direct-route](349-direct-route.md) 3.2, byte for byte (one line for one: `a0` stays 56 of 56); the direct-route line is a pointer and needs no entry |
| 3 | `tests/factory/test_slice4_size.sh:114-117` | `plan-missing-expected slices-refused`, `plan-missing-first slice leaves out-refused` | `1 missing: expected slices`, `1 missing: first slice leaves out` (the plan's route is `direct`) | `1 missing: expected items`, `1 missing: first item leaves out`; the other nine fields of the loop are unchanged |

Checked and **not** moving: `test_slice4_text.sh:23` (the template keeps both slice-named lines), `:29` (`tell the person in the stage summary: the first slice leaves out` stays in run-route.md), `:30` to `:34` (the five direct-route sentences stay, [349-direct-route](349-direct-route.md) 4.2), `:51` to `:66` other router pins, `walk-direct-phrase-leads-to-run-route` (the step-2 line keeps ``When the plan's route is `direct`: read``); `test_slice4_size.sh:110` (that plan keeps the slice names, so its leave-out line is today's); `test_slice5_path.sh`, `test_slice6_scripts.sh` (their plans keep the slice names, which stay valid); every fixture of `test_integrator.sh`, `test_maintenance.sh:73`, `test_lite_skip.sh`, `test_slice4_run.sh:93-98` and `test_slice6_scripts.sh` (no `tickets` key: today's plan byte for byte); `test_bundle_326.sh:183-185` (the two header phrases stay, [349-bundling](349-bundling.md) section 6); `test_release_mode_347.sh` `s8-*` (the integrator's description and release section do not change); `test_slice6_text.sh:59-60` `version-is-semver`, `version-is-the-newest-release` (hold for 3.16.0 once `plugin.json` and the first `## factory` heading agree); `test_lean_rules.sh:170-176` `ac19-*` (the 3.16.0 entry's fingerprints, recomputed last). No soft pin (`if grep … then ck else skip`) was found on these sentences.

## 5. Whole-content guards of the changed files

Found by searching `tests/` for each file's path or name (`SKILL.md`, `RUN_ROUTER`, `run_refs`, `run-route`, `$ROUTE`, `$RR`, `items.md`, `references/*.md`, `integrator.sh`, `$IN`, `plan-check`, `$PC`, `agents/integrator.md`, `$AG`, `$IA`, `CONTEXT.md`, `docs/adr`) and for byte sums (`bytes`, `wc -c`). The new text keeps each green:

| Test, check | Guards | The slice's text must |
|---|---|---|
| `test_run_split.sh` `a0`, `a1`, `a2`, `a2b`, `a3` | every router line is a 3.0.0 line, a pointer, a stub or an allow-file line (56 of 56 used; 18 of 18 allowed missing) | pin row 2; no other non-pointer router line added or changed |
| `test_run_split.sh` `h1`, `h2`, `f-section-unchanged-in-router: …`, `f1-*`, `b1` to `b6`, `g1`, `g2`, `d-*`, `e1` to `e3` | router headings; no long line in both router and a reference; the pinned sections; pointers resolve; a run reference names no `references/run-`; router ≤ 70,000 bytes | add no heading; repeat no router line in run-route.md; keep run-route.md free of `references/run-` |
| `test_slice4_text.sh` `walk-light-item-reads-fewer-bytes-than-today` | router + six references + run-route.md < 129,587 (128,884 at `ab0a955`) | net growth of router and run-route.md ≤ 650 bytes ([349-direct-route](349-direct-route.md) section 4) |
| `test_slice4_text.sh` `walk-heavy-…` | the six references' growth since 3.1.0 ≤ 6,000 (4,997 now; router and run-route.md cancel out) | leave the six references alone |
| `test_slice3_table.sh` `run-size-cap` | router + every `run-*.md` ≤ 165,000 (about 163,700 at `ab0a955`, from git object sizes; unverified by a run) | the same ≤ 650 bytes keeps it |
| router cap copies: `test_bundle_b_text.sh`, `test_lead_gaps_230.sh`, `test_slice4_text.sh`, `test_slice5_text.sh`, `test_slice6_text.sh`, `test_work_content_231.sh`, `test_slice7_calibration.sh` | router ≤ 70,000 (67,778 now) | keep |
| `test_skill_frontmatter.sh` | the run skill's `description` byte-equal to its golden | leave the frontmatter alone |
| `test_skill_fences.sh` | balanced fences in the router, every `references/*.md` and every agent file | `items.md` and the agent file balance theirs |
| `test_release_split.sh` word guard | no `plugins/factory`, `plugin.json`, `CHANGELOG.md`, `factory-v`, `check-bump`, `release-class`, `forgotten bump` anywhere under `plugins/factory/` outside its allow list | `items.md`, the agent file and the two script headers use none of them (an example shared entry is `CONTEXT.md`) |
| `test_standard_text.sh` `path-rule-no-home-path-in-plugin` | no home path in references, agents, skills | keep |
| `test_parallel.sh` `ac33-no-text-states-the-old-rule` | no "one at a time" in `plugins/factory`, `README.md`, `docs/factory` | keep |
| `test_slice6_text.sh:47`, `test_slice7_calibration.sh:201` | one definition of the resume question and of the settle number over `references/*.md` | `items.md` repeats neither |
| `test_integrator.sh` `no-state-in-script`, `no-state-files`, `same-board-same-plan` | no `mktemp`, no file written, same output twice | keep ([349-bundling](349-bundling.md) section 5) |
| `test_slice4_size.sh` `plan-script-makes-no-table-of-its-own` | no `mktemp` in `plan-check.sh` | keep |
| `test_role_tasks.sh` brief-check lines, `test_bundle_b_text.sh` `b242-*` over `agents/*.md` | the agent file's brief paragraph; no copied detail rule | leave the integrator's brief paragraph alone |
| `test_fingerprint.sh` | `standard` hashes `skills/run/SKILL.md`, `references/*.md`, `agents/*.md` | expected to move (section 1) |

## 6. Criteria map (the whole slice)

| Ticket line | Contract |
|---|---|
| Behaviour 1 (the Lead's estimate; the integrator bundles, runs side by side, orders by `depends_on`; same input, same bundling) | [349-bundling](349-bundling.md) sections 2 to 5, worked examples A and E; [349-direct-route](349-direct-route.md) section 5 (*The path estimate*, *The snapshot*) |
| Behaviour 2 (a late overlap merges, or the later waits) | [349-bundling](349-bundling.md) 3.1, examples B and C; [349-direct-route](349-direct-route.md) section 5 (*The bundle lines*, *A late overlap*) |
| Behaviour 3 (a wish against a rule: keep the rule, one line, ask only on a one-way door) | [349-direct-route](349-direct-route.md) 4.4 |
| Behaviour 4 (slice and beachhead only in map-route runs) | [349-direct-route](349-direct-route.md) sections 2 to 6, with the deferrals of section 8 |
| Behaviour 5 (QA still checks the diff against the list) | unchanged run-parallel rule, restated in `items.md` *Closing an item* ([349-direct-route](349-direct-route.md) section 5) |
| Behaviour 6 (ADR 0028 accepted) | [349-direct-route](349-direct-route.md) section 7 |
| Under test 1 (three tickets, two overlap: two items; same board twice) | [349-bundling](349-bundling.md) example A |
| Under test 2 (late overlap before a build merges; after, the later waits) | [349-bundling](349-bundling.md) examples B and C |
| Under test 3 (a direct run's texts carry no slice or beachhead language) | [349-direct-route](349-direct-route.md) section 2 (its five places and the check) |
| Deliberately faked (boards and tickets are JSON fixtures) | snapshots and estimate files under `tests/factory/fixtures/items349/` |
| The release (minor 3.16.0, one per item; changelog, stale texts, pins, guards) | sections 1 to 5 here |

No one-way door is open: ADR 0028 decides the doors, and every choice in the three contracts is a two-way door listed in their decision tables. One of them refines what "overlap" means for bundling (a shared entry alone does not bundle, [349-bundling](349-bundling.md) section 2); the lead may overturn it like any two-way decision.
