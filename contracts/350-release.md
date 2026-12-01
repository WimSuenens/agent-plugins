# Contract 350 — Release 3.17.0: version, changelog, every text that states a changed rule, the pins that move, the whole-file guards, and the map of every criterion

Slice [#350](https://github.com/WimSuenens/agent-plugins/issues/350) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contracts [350-item-band](350-item-band.md), [350-merge-gate](350-merge-gate.md) and [350-router-items](350-router-items.md) · Follows the shape of [349-release](349-release.md)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- README.md
- docs/factory/reference.md
- tests/factory/test_run_split.sh
- tests/factory/fixtures/split/
- tests/factory/test_board_status.sh
- tests/factory/fixtures/board/board-run.tsv
- tests/factory/test_idea_intake.sh
- tests/factory/test_board_script.sh
- tests/factory/test_role_tasks.sh
- tests/factory/test_bundle_326.sh
- tests/factory/test_merge_gate.sh
- tests/factory/test_slice5_gate.sh
- tests/factory/test_slice3_table.sh
- tests/factory/test_leftovers_214.sh
- tests/factory/test_protected_paths.sh
- tests/factory/test_ownership_tdd.sh
- tests/factory/test_round2_64.sh
- tests/factory/fixtures/fence/protocol-minus-tests.md
- contracts/350-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only); `CHANGELOG.md`, `README.md` and `docs/factory/reference.md` the docs-writer's; the tests and fixtures QA's (section 4). Both shared files are the ones this repository's release hook resolves in the merge train. The slice's list is the union of the four `350-*` blocks.

## 1. Release class and version

Run #346 is frozen on factory 3.13.0, and `docs/agents/factory.md` says a run frozen before 3.14.0 merges per item whatever its `release:` line says, so this slice ships its own version, as #348 and #349 did. The lead ran the release-class check on the slice's paths; its answer line, quoted from the brief (#404):

> `needs: minor bump (standard work), 3.16.0 -> 3.17.0`

- `plugin.json` `version`: `3.16.0` becomes **`3.17.0`**, a **minor** release: the router, `references/item-band.md` (new), `run-roles.md`, `protocol.md`, `hansei.md` and four agent files are standard work; `plan-check.sh`, `merge-gate.sh`, `ledger.sh`, `andon-detect.sh` and `board.sh` are tooling, and the setup skill is standard text. No major: no record, ledger, marker or file layout changes (hansei v6, A3 v4, baseline v1, ledger v1, `factory-state: 2`). A file task's `Task` cell `f<NN>` is a new value of an existing column that its one parser (`andon-detect.sh`) already reads; the `item` option of `Kind` is added by setup and optional on an existing board.
- **The merge train.** The 3.13.0 plugin's `release-hook.sh` calls `scripts/release.sh`: at *Open PR* its `check` passes with `3.17.0` on the branch; in the merge train `prepare` passes, or raises the version to the next minor when another item took `3.17.0` first, moving the heading `## factory <version> (#350)` and its `Release:` line with it; after the merge `tag` tags `factory-v<version>`.
- **Text that names the version.** Only the release files (`plugin.json`, the changelog entry, the docs-writer's texts of section 3). No standard text and no ADR names it.
- **Worked example.** After the merge, when no other item took the version first: `jq -r .version plugins/factory/.claude-plugin/plugin.json` prints `3.17.0`, the first `## factory` heading of `CHANGELOG.md` is `## factory 3.17.0 (#350)`, its next line starts `` Release: `3.17.0`, a **minor** release ``, and the tag `factory-v3.17.0` points at the merge; `test_slice6_text.sh` `version-is-the-newest-release` then holds.
- **Fingerprints.** `standard` and `tooling` both move. They are recomputed with `bash plugins/factory/scripts/fingerprint.sh plugins/factory` after the last change of standard text and scripts (after QA's and security's pass and the last rework) and written in the changelog entry's last line, never invented.

## 2. The changelog entry (docs-writer)

`## factory 3.17.0 (#350)` above `## factory 3.16.0 (#349)`, in its form: a `Release:` line (`` `3.17.0` ``, a **minor** release, standard text and tooling changed, no migration, restart sessions), the decision ([ADR 0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md), now accepted) and the four contracts, then for the person who runs the factory:

- each item is sized on its own, so a small ticket in a large run gets a light path;
- a light item runs the developer and QA (security and docs only for their areas), shows no role-task sub-issues on the board, and merges on the gate when everything passes;
- a normal or heavy item now waits for your yes before it merges, even when the gate passes;
- a direct run's tickets show the kind `item` on the board: on an existing board, add the option `item` to the `Kind` field and to the History view's filter (setup step 8); until then they show `slice`;
- the run skill's shared text speaks of items;

then **Tests**, **Old texts confirmed, not changed** (the second table of section 3), **Unverified** (what only a live run shows: whether light items are as small as their band says), and the fingerprints line.

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, each run as `git grep -nIiF` over the worktree with `docs/agents/roles`, `docs/agents/skills`, `work`, `reviews`, `apps`, `docs/requirements`, `contracts` and `CHANGELOG.md` left out, then each changed sentence's distinctive phrase again over `tests/` alone (section 4): `auto-merge`, `merges its own`, `without the person`, `kind:slice`, `role task, frontier ticket`, `slice, role task`, `` `map`, `slice` ``, `The idea kind`, `short form`, `short record`, `measurement: lite`, `sub-issue`, `sub-issues of the slice`, `scale down`, `sized once`, `lightest band`, `Light band`, `light item`, `Cut the next slice`, `Parallel slices`, `slice ready`, `slice ticket`, `next slice`, `--task <#n>`, `role-task sub-issue`, `as they apply`, `3.16.0`, `3.17`, `is the newest`, `Forty-four`, `release 3.16.0`, `five-rows`. The changed figures are the version (`3.16.0` to `3.17.0`, digits), the reference page's contract count (`Forty-four`, word form, rising by four) and the `Kind` options (five to six: searched as `five` beside `Kind` and as the digit in `ac2-kind-table-five-rows`). The partial statements were searched as well: "Under `measurement: lite` … the record is the short form" (now also every light item) through `short form`, `measurement: lite`; "role task … kept as a sub-issue" / "a sub-issue of the slice" (now not for a light item) through `sub-issue`; "auto-merge … QA and security pass, CI is green, proof is attached and no one-way door is open" (now also only for a light item) through `auto-merge`, `merges its own`.

| # | Text now (where) | Changed to | Role |
|---|---|---|---|
| T1 | the router's shared lines of step 4, step 5, *The integrator*, *The board*, *Role tasks*, *Parallel slices* | [350-router-items](350-router-items.md) section 3 | developer |
| T2 | step 8.1's `auto-merge` and `pause` bullets, and the line before 8.1 (router 323, 326, 328) | [350-merge-gate](350-merge-gate.md) section 3 | developer |
| T3 | `merge-gate.sh` header: "decides whether the factory may merge its own PR without the person", `Exit: 0 auto-merge; 10 pause (a human must decide)` | the header paragraph and `Exit:` line of [350-merge-gate](350-merge-gate.md) section 2 | developer |
| T4 | `run-roles.md` line 3 (the trigger) and *Proof per artefact kind*'s gate sentence `[--plan <plan file>]` | [350-item-band](350-item-band.md) section 6; [350-merge-gate](350-merge-gate.md) section 4 | developer |
| T5 | protocol *Messages*: a role task is a sub-issue; "The brief and the feedback are sub-issue text, not files." (`protocol.md` lines 62, 64) | the two insertions of [350-item-band](350-item-band.md) section 7 | developer |
| T6 | the brief paragraph of `developer.md`, `qa-engineer.md`, `security-reviewer.md`, `docs-writer.md` (line 12 or 14): the brief is an issue body | the added sentence of [350-item-band](350-item-band.md) section 7 | developer |
| T7 | `hansei.md` line 5, the `Task` row of the Tasks table, *The lite record*'s first sentence, measure 3's Source, section 7's `Rework rounds` row | [350-item-band](350-item-band.md) section 9 | developer |
| T8 | `ledger.sh` usage `--task <#n>`; `andon-detect.sh` "--times has one line per role-task sub-issue" | [350-item-band](350-item-band.md) section 8 | developer |
| T9 | `plan-check.sh` header and usage (no `item` form) | [350-item-band](350-item-band.md) section 3 | developer |
| T10 | `board.sh` `Kind` options and History filter; setup skill step 7 (the `Kind` list, the History filter) and step 8 (*The `idea` kind*); the setup asset's `Kind` table | [350-router-items](350-router-items.md) section 4 | developer |
| T11 | ADR 0029 `status: proposed`; `CONTEXT.md` *Role task* ("the one role task under the run ticket"), *Ledger* (task times are the sub-issue's), no *File task* | accepted with Consequences; [350-item-band](350-item-band.md) section 10 | architect (this slice, done) |
| T12 | `README.md` line 109: `Kind` (`map`, `slice`, `role task`, `frontier ticket`) (it already lacks `idea`) and History `is:closed kind:slice,"role task"` | `Kind` (`map`, `slice`, `item`, `role task`, `frontier ticket`, `idea`), History `is:closed kind:slice,item,"role task"` | docs-writer |
| T13 | `README.md` line 113: "Each spawn of a role on an item is one **role task**: a sub-issue of the slice, …" | the sentence stays; one sentence after it: a light item's role tasks are file tasks, with no sub-issue and no card, and a light item merges on the gate while a normal or heavy item waits for the person's yes ([ADR 0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md)) | docs-writer |
| T14 | `README.md` line 199: "`3.16.0` (…) is the newest" | `3.16.0` listed like the others, and `3.17.0` (each item sized on its own; a light item runs lean and merges on the gate; a minor release, no migration) is the newest | docs-writer |
| T15 | `docs/factory/reference.md` line 1 `(release 3.16.0)`; line 9 "Forty-four contracts: … and three from 3.16.0 (`349-*`, …)" | `(release 3.17.0)`; "Forty-eight", and `, three from 3.16.0 (…) and four from 3.17.0 (`350-*`, …)` with `and` only before the last group | docs-writer |
| T16 | `docs/factory/reference.md`: no entry for the 350 contracts | four entries after 349-release, in the page's form | docs-writer |
| T17 | `docs/agents/factory.md` `## Measurement`: "`measurement: lite` gives a short hansei record …" (and the same paragraph in the setup asset) | unchanged; see the second table | — |
| T18 | `plugin.json` `"version": "3.16.0"` | `"version": "3.17.0"` | developer |

**Old texts confirmed, not changed** (they state history, or a rule that still holds where they are read):

| Text (where) | Why it stays |
|---|---|
| router *The run cycle*, *The measurement profile*: "Under `measurement: lite` the hansei record is the short form …" (line 58) | true as written; `item-band.md` adds the light item and governs; the section is pinned word for word (deferred D4 of [350-router-items](350-router-items.md)) |
| router *Role tasks* line 399 "one sub-issue, one card on the board, one draft result file" and step 6 line 225 "the brief is the issue body" | `item-band.md` governs for a light item (its title line says so); step 6 is fence F3's text; the Light walk has no room for a pointer ([350-router-items](350-router-items.md) 3.5) |
| `run-andon-detect.md` line 26 (kind 4's times file from `gh issue view`), `run-publish.md`, `run-close-item.md` 8.2 to 8.4a, `hansei.md` section 6 (the gemba walk's brief is the row's sub-issue) | in the Light walk with no room, or only read for a standard item; `item-band.md` says how each applies to a file task (the `f<NN>` times line, no publish, the short record, the gemba walk only when asked) |
| router opening, step 0, *The run cycle*, steps 3, 6, 8; `run-route.md` *Sizing*, *The plan* "(a slice: on the slice ticket)", *Who is asked*; the heading *Parallel slices* and `run-parallel.md`; the run skill's frontmatter (`description`, `argument-hint` `#slice`, golden-pinned) | deferred D3 to D6 of [350-router-items](350-router-items.md) section 6, with their triggers |
| `start-gate.sh` `--slice`, `slice-ready`; `integrator.md` "slice ready"; the snapshot key `slices`; the flow table row "More than 3 expected slices" | machine names, deferred D2 |
| `docs/agents/factory.md` and the setup asset, `## Measurement` (T17) | true: the line still gives the short record; a light item is a second way, stated in `hansei.md` and `item-band.md` |
| ADR 0014, ADR 0018 (status lines already `amended by 0029`), ADR 0015 decision 2 (the `Kind` values of its day), ADR 0023 | decision records |
| `run-close-item.md` line 3 "approved or auto-merged at step 8.1"; the flow table's `floor:` line ("the person's merge approval for protected areas") | still true |
| `contracts/` of earlier slices, `docs/requirements/`, the changelog entries of 1.x to 3.16.0 | records of their time |

## 4. The pin table (every check that pins a sentence the slice changes)

Each sentence of section 3 was cut to its distinctive phrase and searched with `git grep -nF` over `tests/`. Every hit, with the change it needs; QA owns every row. "Light plan" below is a plan fixture whose `band` is the first band of its `bands` line and whose role path names none of product-owner, architect, devops (the existing `plan-light.md` of `test_slice5_gate.sh` qualifies).

| # | Test | Check | Text now | Text after |
|---|---|---|---|---|
| 1 | `tests/factory/test_run_split.sh:81` | `h1-router-headings-are-the-pinned-list` | `## 4. Cut the next slice` | `## 4. The next item` |
| 2 | `tests/factory/test_run_split.sh:95-97` | `f-section-unchanged-in-router: The integrator`, `… The board`, `… Role tasks` (cksum against the 3.0.0 snapshot, with `undo309`) | the 3.0.0 text | the lines of [350-router-items](350-router-items.md) 3.3 to 3.5 (router lines 421 and 444 are the two `slice309-added.txt` lines, which `undo309` no longer maps once reworded) |
| 3 | `tests/factory/test_run_split.sh:98-99` | `f1-step-8-1-unchanged-in-router` (fence F1) | the 3.0.0 8.1 | the 8.1 of [350-merge-gate](350-merge-gate.md) 3.2 and 3.3; QA chooses how the fenced text stays pinned (a fixture of the new 8.1, as research #343 recommends for fenced text) |
| 4 | `tests/factory/test_run_split.sh` A (`a0`, `a1`, `a2`, `a2b`, `a3`) with `fixtures/split/allowed-missing.txt:7`, `slice4-added.txt:9`, `slice309-added.txt:2-3`, `slice309-replaced.txt:2-3` | every router line is a 3.0.0 line, a pointer, a stub or an allow-file line (56 of 56 added used, 18 of 18 missing used) | the old lines | about 25 changed non-pointer router lines (168, 178, 180, 184, 185, 188, 70, 74, 346, 350, 364 to 371, 380, 406, 415, 421, 444, 326, 328): each is a lost old line and an added new one. QA's two-way choice: retire proof A, as research #343 recommends (its recommendation is D3's trigger), or list the lines in a `slice350-added.txt` and the allowed-missing list and raise both caps by the counts. The pointer lines (190, 194, 198, 323, 460) need nothing: they name `references/run-`. Exact counts **unverified** |
| 5 | `tests/factory/test_board_status.sh:94` | `ac3-step-4-adds-slice` | ``Add the new ticket to the board now: `Kind` slice, `Factory status` `Ready`.`` | ``Add the new ticket to the board now: `Kind` (*The board*), `Factory status` `Ready`.`` |
| 6 | `tests/factory/test_board_status.sh:65, 66, 69` | `ac4-running-event-first-spawn`, `ac4-done-event-merge`, `ac4-slice-blocked-on-andon` | `\| slice \| the first role task …`, `\| slice \| its PR is merged …`, `\| slice \| you stop work on the slice for an andon \|` | `\| item \| …` in each; the third `\| item \| you stop work on the item for an andon \|` |
| 7 | `tests/factory/fixtures/board/board-run.tsv:3-11` | `ac4-narrated-step-*` (rows found by `\| <card> \| ` and the event phrase) | card `slice`; row 3's phrase `it is cut and may start` | card `item`; `it may start` |
| 8 | `tests/factory/test_idea_intake.sh:163` | `run-kind-idea-row` | `` `map`, `slice`, `role task`, `frontier ticket`, `idea` `` | `` `map`, `slice`, `item`, `role task`, `frontier ticket`, `idea` `` |
| 9 | `tests/factory/test_idea_intake.sh:178` | `board-creates-idea-kind` | `map,slice,role task,frontier ticket,idea` | `map,slice,item,role task,frontier ticket,idea` |
| 10 | `tests/factory/test_board_script.sh:110` | `ac2-kind-options` | `["map","slice","role task","frontier ticket","idea"]` | `["map","slice","item","role task","frontier ticket","idea"]` |
| 11 | `tests/factory/test_board_script.sh:143, 145, 172` | `ac21-history-view-requested`, `ac21-history-asks-to-confirm`, `ac21-refused-prints-manual-history` | `is:closed kind:slice,"role task"` | `is:closed kind:slice,item,"role task"` |
| 12 | `tests/factory/test_board_script.sh:347` | `ac2-kind-table-five-rows` | 5 | 6 |
| 13 | `tests/factory/test_role_tasks.sh:234` | `ac18-run-scan-before-post-brief` | `… and keep the slice `Running`.` | `… and keep the item `Running`.` |
| 14 | `tests/factory/test_role_tasks.sh:273` | `ac5-run-comment-before-status` | `(the slice, the frontier ticket or the map;` | `(the item, the frontier ticket or the map;` |
| 15 | `tests/factory/test_bundle_326.sh:27, 29, 30` (the `exp.txt` lines E7, E9, E10) | `a320-*`, `a319-step-5-run-roles-line-names-the-brief-rules`, `a320-a323-parallel-slices-pointer-unchanged`, `a320-a323-pointer-once`, `r-line-7/9-only-in-the-router` | router lines 190, 198, 460 as today | the same lines after [350-router-items](350-router-items.md) 3.2 and 3.6 (`this item's CI proof … another item … that item`; `in a new item`; `when another item could start`) |
| 16 | `tests/factory/test_merge_gate.sh:32-33, 35-36, 88-89, 110-112, 114-115` | `all-gates-auto-merge`, `log-proof-accepted`, `skipped-security-auto-merge`, `same-definition-<p>` (rc 10 iff protected), `path-glob-not-expanded` | calls with no `--plan`, expecting `auto-merge` (or, in the loop, 0 for an unprotected path) | each call gains `--plan <light plan>`; the outcomes stay as they are. Without it the gate now pauses (exit 10, [350-merge-gate](350-merge-gate.md) M3) |
| 17 | `tests/factory/test_slice5_gate.sh:69, 97, 99, 149` | `md-plugin-verdict-auto-merge`, `kind-from-plan`, `kind-from-table`, `crlf-verdict-reads` | exit 0; `kind-from-plan` uses `plan-md.md`, band `Normal` | the calls gain a light plan (for `kind-from-plan`: give `plan-md.md` the band `Light`); exit 0 stays. Rows 123 to 141 keep their outcomes (`plan-light.md` is light; the blocked and protected cases come first) |
| 18 | `tests/factory/test_slice3_table.sh:144, 156, 175` | `green-check-merges`, `local-run-accepted`, `ci-none-green-check-merges` | exit 0 with no plan | a light plan on each call; exit 0 stays |
| 19 | `tests/factory/test_leftovers_214.sh:44, 48` | `item1-gate-legacy-one-line-list-clean`, `review-gate-newline-list-not-split-into-pieces` | exit 0 with no plan | a light plan on each call; exit 0 stays (the protected cases 26, 41 to 43 keep 10) |
| 20 | `tests/factory/test_protected_paths.sh:84-87` | `skip-and-gate-agree-[<list>]` | `want=0` for an unprotected list, no plan | a light plan on the gate call; `want` unchanged |
| 21 | `tests/factory/fixtures/fence/protocol-minus-tests.md:47, 49` | `test_ownership_tdd.sh` `ac8-protocol-minus-tests` (sha of `protocol.md` outside the excluded sections) | today's *Messages* paragraphs | the two paragraphs with the insertions of [350-item-band](350-item-band.md) section 7, byte for byte; the fenced-section checks do not move |

Checked and **not** moving: `test_board_status.sh:43` `ac2-kind-mapping-wayfinder-slice` (the new sentence comes after `` `idea` is `idea`. ``); `test_idea_intake.sh:164` `run-kind-idea-rule`; `test_merge_gate.sh:123` `run-auto-merge-gates` and every `pause` and `blocked` case there (blocked and always-human come before the band pause); `test_slice5_gate.sh:123` `light-in-light-band-auto-merge` (its `plan-light.md` has no role path line, so it reads as light) and 125 to 141; `test_ledger_fields.sh:98` (measure 3's pinned phrase stays a prefix); `test_role_tasks.sh:397-399` `ac16-*` and `:408` `ac17-*`, `test_round2_64.sh:161-172` (every pinned phrase of the brief paragraphs stays); `test_bundle_326.sh:145` `a319-line-3-names-a-test-command-brief` (the insertion in `run-roles.md` line 3 comes before that phrase); `test_slice5_text.sh:10-11` (the four `run-roles.md` headings stay); `test_items_349.sh:294-306` (the step-2 and step-4 direct-route lines do not change); `test_andon_detect.sh` (no behaviour change); `test_slice6_text.sh` `version-is-semver`, `version-is-the-newest-release` (hold once `plugin.json` and the first `## factory` heading agree); `test_lean_rules.sh` `ac19-*` (the entry's fingerprints, recomputed last). No soft pin (`if grep … then ck else skip`) was found on these sentences. **Unverified**: line numbers are from `c40138a`; a claim that a call "keeps its outcome" with a light plan is derived from the gate's order, not run.

## 4a. Round 3 (security SEC-1 to SEC-4, code review): stale texts, pins and guards

**Search terms** (run as `git grep -nIF` over the worktree with `docs/agents/roles`, `docs/agents/skills`, `work` and `reviews` left out, then over `tests/` alone): `newest plan comment`, `plan comment`, `the item's plan`, `plan file`, `--plan`, `plan-light`, `item: light`, `plan-check.sh item`, `role path names`, `no band or bands`, `checks nothing else`, `read as naming none`, `lead: brief`, `starts with`, `when either does not match`, `estimate file`, `the estimate standing in`, `estimate standing`, `standing in for contracts`, `reads the estimate`, `Path list`, `contracts/<id>-*.md`, `join <id>`, `merge-items <x>`, `brief its architect again`, `which writes them under`, `newest estimate comment`, `items.md`, `merge-gate.sh`, `0 "$rc"`.

| # | Text now (where) | Changed to | Role |
|---|---|---|---|
| T19 | `item-band.md` *Sizing an item* step 1 "The newest plan comment on that ticket is the item's plan"; steps 2 and 3 `<plan>`; the paragraph "An item that gains tickets …" | [350-item-band](350-item-band.md) section 2 and the section 5 row (the Lead's login, the 5.1 command, a plan file in the same call, the switch to standard) | developer |
| T20 | `item-band.md` *A light item*: `<estimate file>`, "the estimate standing in for contracts", "Its path list is the estimate", "QA's diff check reads the estimate file" | the section 5 row and 5.2 | developer |
| T21 | `item-band.md` *File tasks* steps 1 and 2 ("starts with") | the section 5 row (the path list at the end of each brief, the exact subject, the one-file check) | developer |
| T22 | `item-band.md` *The merge* ("always gets `--plan <the item's plan>`") | the section 5 row | developer |
| T23 | `plan-check.sh` header lines 25 to 28 ("reads only the first band, bands and role path lines") and the `item` branch | [350-item-band](350-item-band.md) section 3 | developer |
| T24 | `merge-gate.sh` header lines 3 to 6 and the item-band block (lines 211 to 236) | [350-merge-gate](350-merge-gate.md) section 2, *The full check* | developer |
| T25 | the agent sentence in `developer.md`, `qa-engineer.md`, `security-reviewer.md`, `docs-writer.md` ("starts with", "when either does not match") | [350-item-band](350-item-band.md) section 7 | developer |
| T26 | `items.md` *The snapshot*, `join`, `merge-items`, *Closing an item* | [350-item-band](350-item-band.md) section 12 | developer |
| T27 | ADR 0029 *Consequences*; `CONTEXT.md` *Path list* | [350-item-band](350-item-band.md) section 10 | architect (round 3, done) |
| T28 | `CHANGELOG.md` 3.17.0 entry, `docs/factory/reference.md` 350 entries | nothing they say becomes false (they name the light item, the gate and file tasks, not the plan's author or the check's form); the docs-writer may add one sentence that the gate reads only the Lead's own plan comment and checks it in full | docs-writer (optional) |

Confirmed, not changed: `run-roles.md` line 58's gate sentence (still true; `--plan <the item's plan>` is the plan file); `run-route.md` *The plan* and `hansei.md` *The plan section* (deferred, [350-item-band](350-item-band.md) section 11); `qa-engineer.md` line 57 and `run-parallel.md` line 21, the diff check with `contracts/<id>-*.md` (true for a standard item; a light item's QA brief names its brief file, `item-band.md` governs); the protocol insertions of section 7 (unchanged).

**Pin rows (round 3)**, QA owns each:

| # | Test | Check | Text now | Text after |
|---|---|---|---|---|
| 22 | `tests/factory/test_item_band_350.sh:154-155` | `s5-agent-<role>-file-brief-sentence` (the `AGS` string) | the round 1 agent sentence ("starts with", "when either does not match") | [350-item-band](350-item-band.md) section 7's sentence |
| 23 | `tests/factory/test_item_band_350.sh:118` | `s3-light-key-phrase` | `the estimate standing in for contracts` | `standing in for contracts` |
| 24 | `tests/factory/test_item_band_350.sh:57-59` | `s1-no-role-path-is-light` | `item: light (band Light)` | `item: standard (the plan has no role path line)` (rename the check) |
| 24a | `tests/factory/test_item_band_350.sh:54-56` | `s1-role-matched-whole` (`architecture-notes`) | `item: light (band Light)` | `item: standard (its role path is not a list of roles)`: the part is matched whole, and is not one of the eight roles; plus the new rows of section 3 |
| 25 | `tests/factory/fixtures/items350/plan-light.md` and every gate call that passes it: `test_merge_gate.sh:33-36, 89, 111, 115`, `test_leftovers_214.sh:45, 49`, `test_protected_paths.sh:85`, `test_slice3_table.sh:141`, `test_slice5_gate.sh:69, 98, 100, 123`, `test_item_band_350.sh` M1 | `auto-merge` / exit 0 | a two-line plan | a full light plan that passes the full check against the table the call reads ([350-merge-gate](350-merge-gate.md) *Pins that move*); unverified which calls expect 0 |
| 26 | `tests/factory/test_item_band_350.sh` M2, M7 | the `not a light item (…)` reasons | unchanged if `normal.md` and the M7 plan keep their text: `item` reads them standard before the full check runs | unchanged |
| 27 | `tests/factory/test_round2_64.sh:80` (round 4, the lead's option A on QA's andon) | `r2-name-only-only-the-intended-forms` (every `--name-only` under `plugins/` is one of the allowed forms) | allows only `git -c core.quotePath=false diff --no-renames --name-only`, `check-bump.sh`, the `diff-tree -z` form and `plugins/toolkit` | also allows `git show --name-only --format= <` (the sentence of [350-item-band](350-item-band.md) section 7 in the four agent files, `<commit>`, and its copy in `item-band.md` *File tasks*, `<sha>`: five lines once round 3 is built, as QA's reference build showed; none on the branch before); the count stays 0. The sentence is kept: a quoted (non-ASCII) file name only makes the one-file check refuse, so the form fails closed |

**Command guards (round 4).** Every command the round 3 sentences quote was searched over `tests/` for a guard that counts or forbids it under `plugins/`: `git show`, `--name-only`, `--format=`, `format=%s`, `git log -1`, `gh api user`, `--paginate`, `startswith`, `select(.user.login`, `issues/comments`, `tail -n 1`, `mktemp`, `git add --`, `git commit`, `TZ=UTC`, `format-local`, `paths.sh list`, `skip.sh check`, `post-text.sh scan`, `--repo`, `--json body --jq .body`, `NN-brief`. Only row 27 is a hit. Checked and not moving: `test_role_tasks.sh:418` `ac17-no-nn-brief-file-instruction-in-plugins` (every new `NN-brief` line names a light item or sits in `item-band.md`, both left out); `test_bundle_326.sh:192` (no `git commit` in an agent file); `test_baseline_a3.sh:124` and `test_standard_text.sh:254` (`repos/{owner}/{repo}` holds no `--repo`); `test_round2_64.sh:173` (no `--json body --jq .body` in an agent file); `test_slice4_size.sh:135` and `test_items_349.sh:231` (`mktemp` only in `item-band.md`'s 5.1 command, not in `plan-check.sh` or `integrator.sh`); `test_gemba.sh:186` (reads hansei section 6 only). The scan of every hit is by reading, not a run: **unverified** until QA runs the suite.

**Whole-content guards (round 3).** `items.md`: `test_items_349.sh` title, heading order, `items-key-phrase-once` (seven phrases, each exactly once: section 12 repeats none), fence balance, guard words, `one at a time`; `test_slice4_text.sh:64` names it in a comment only. `item-band.md`: the S3 checks (headings counted outside fences, so 5.2's fenced `## Paths` is not a heading; no `slice` but `*Parallel slices*`; no `references/run-` but `run-publish.md`; the 5.1 command names no reference). The agent files: `test_bundle_326.sh:192` (no `git commit` example without ` -- `: the new sentence has none), `test_bundle_b_text.sh:50`, `test_slice6_text.sh:47`; no byte or line cap found (searched `agents/`, `$AG`, `wc -c`, `wc -l`). The router does not change in round 3 (its +129 stands). **Fingerprints** are computed after this round's build, as section 2 says.

## 5. Whole-content guards of the changed files

Found by searching `tests/` for each file's path or name (`SKILL.md`, `RUN_ROUTER`, `run_refs`, `run-roles`, `$RR`, `references/*.md`, `item-band`, `protocol.md`, `$PROTO`, `hansei.md`, `agents/*.md`, `$AG`, `plan-check`, `$PC`, `merge-gate`, `$MG`, `ledger.sh`, `andon-detect`, `board.sh`, `setup-factory-skill`, `assets/factory.md`, `CONTEXT.md`, `docs/adr`) and for byte sums (`bytes`, `wc -c`). The new text keeps each green:

| Test, check | Guards | The slice's text must |
|---|---|---|
| `test_slice4_text.sh` `walk-light-item-reads-fewer-bytes-than-today` | router + `run-route.md` + six references < 129,587 (129,382 at `c40138a`) | router growth ≤ 150 bytes (about +129 planned in round 2; round 1's text measured +213), `run-route.md` and the six references unchanged ([350-router-items](350-router-items.md) section 5; unverified, QA measures) |
| `test_slice4_text.sh` `walk-heavy-…` | the six references' growth since 3.1.0 ≤ 6,000 | leave the six references alone |
| `test_slice3_table.sh` `run-size-cap` | router + every `run-*.md` ≤ 165,000 (164,179 now) | together ≤ 800 bytes of growth (about 659 planned, unverified) |
| router cap copies (`test_run_split.sh` `e1`, `test_bundle_b_text.sh`, `test_lead_gaps_230.sh`, `test_slice4_text.sh`, `test_slice5_text.sh`, `test_slice6_text.sh`, `test_work_content_231.sh`, `test_slice7_calibration.sh`) | router ≤ 70,000 | keep |
| `test_run_split.sh` `h2`, `b1` to `b6`, `g1`, `g2`, `d-*` | no long router line also in a `run-*.md`; pointers resolve; a run reference names no `references/run-`; the scenario phrases (`the architect's result is read`, `when you brief QA or security`, `after each merge (the resurvey pause)`, …) | `run-roles.md`'s new section repeats no router line; it names `references/item-band.md` only; the reworded line 460 keeps its three scenario phrases |
| `test_skill_frontmatter.sh` | the run skill's `description` byte-equal to its golden | leave the frontmatter alone |
| `test_skill_fences.sh` | balanced fences in the router, every `references/*.md` and every agent file | `item-band.md` balances its fences |
| `test_release_split.sh` word guard | no `plugins/factory`, `plugin.json`, `CHANGELOG.md`, `factory-v`, `check-bump`, `release-class`, `forgotten bump` under `plugins/factory/` outside its allow list | `item-band.md`, the agent sentences and the script headers use none |
| `test_standard_text.sh` `path-rule-no-home-path-in-plugin`; `test_parallel.sh` `ac33-no-text-states-the-old-rule` | no home path; no "one at a time" | keep |
| `test_work_content_231.sh:258` | no `post-file.sh` or `stage-publish.sh` in an agent file or the protocol | the new sentences name neither (`item-band.md` may name `run-publish.md`) |
| `test_bundle_326.sh` `a322-no-plain-commit-example-in-agents` | every `git commit` in an agent file has ` -- ` | the agent sentence names no `git commit` |
| `test_bundle_b_text.sh` `b242-*` | the Summary rule not copied into agents | keep |
| `test_bundle_326.sh:160-168` | *Brief rules* is `run-roles.md`'s last section, after *Fresh or resumed* | `## Item band` goes after *Role path and test depth* |
| `test_role_tasks.sh` fence fixtures (`fixtures/fence/*.md`) | the protocol's fenced and pinned sections | *Messages* is not one of them; the hansei *Value grammar* is untouched |
| `test_slice4_size.sh` `plan-script-makes-no-table-of-its-own` | no `mktemp` in `plan-check.sh` | `plan-check.sh item` writes no file |
| `test_slice6_text.sh:47`, `test_slice7_calibration.sh:201` | one definition each over `references/*.md` and `agents/*.md` | `item-band.md` repeats neither |
| `test_fingerprint.sh` | `standard` hashes the router, `references/*.md`, `agents/*.md` | expected to move (section 1) |

## 6. Criteria map (the whole slice)

| Ticket line | Contract |
|---|---|
| Behaviour 1 (the flow table sizes each item; its band sets role path and test depth) | [350-item-band](350-item-band.md) sections 2, 5 (*Sizing an item*), 6; router step 5 ([350-router-items](350-router-items.md) 3.2) |
| Behaviour 2 (light: developer and QA; security and docs for their areas; QA and the proof never left out) | [350-item-band](350-item-band.md) sections 2 to 5 (`plan-check.sh item`, the flow-size facts, *A light item*); the floor is unchanged in `flow-size.sh`, `plan-check.sh`, `skip.sh` |
| Behaviour 3 (no role-task sub-issues for a light item; normal and heavy keep them) | [350-item-band](350-item-band.md) sections 5 (*File tasks*), 7, 8 |
| Behaviour 4 (light merges on the gate; normal and heavy wait for the yes) | [350-merge-gate](350-merge-gate.md), examples M1 to M8 |
| Behaviour 5 (ledger and hansei per item; light gets the short record) | [350-item-band](350-item-band.md) sections 5 (*The ledger and the record*), 8, 9 |
| Behaviour 6 (ADR 0029 accepted) | [350-item-band](350-item-band.md) section 10 (done in this slice) |
| Under test 1 (a light item: developer and QA only, no role-task sub-issue, merges on the gate) | [350-item-band](350-item-band.md) section 3 (`item: light`), section 4 (role path), section 5 key phrases; [350-merge-gate](350-merge-gate.md) M1 |
| Under test 2 (a normal item keeps its sub-issues and pauses at the gate) | [350-item-band](350-item-band.md) section 3 (`item: standard`); [350-merge-gate](350-merge-gate.md) M2, M3, M7 |
| Under test 3 (a light item on a protected area gets security, never merged without the person when always-human) | [350-item-band](350-item-band.md) section 4 (the 2-point protected row fixture); [350-merge-gate](350-merge-gate.md) M4, M5 |
| Deliberately faked (items are fixtures and plan files) | plan, table, ledger and verdict fixtures under `tests/factory/fixtures/items350/`; the fake `gh` of `test_merge_gate.sh` |
| Scope comment D1 (the router's shared text speaks of items) | [350-router-items](350-router-items.md) section 3, with the deferrals of section 6 |
| Scope comment D2 (a direct run's card is not `Kind` slice) | [350-router-items](350-router-items.md) sections 2 and 4 (a two-way door) |
| Scope comment D3 (run-parallel if edited) | not edited; deferred with its trigger ([350-router-items](350-router-items.md) section 6) |
| The release (minor 3.17.0, one per item; changelog, stale texts, pins, guards) | sections 1 to 5 here |

No one-way door is open: ADR 0029 decides the doors, the `Kind` option is a two-way door ([350-router-items](350-router-items.md) section 2), and every other choice is in the four contracts' decision tables. Step 8.1 is fence F1's text: this slice narrows the auto-merge (a standard item now needs the yes) and loosens nothing.
