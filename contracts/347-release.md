# Contract 347 — Release 3.14.0: version, changelog, every text that states a changed rule, the pins that move, the whole-file guards

Slice [#347](https://github.com/WimSuenens/agent-plugins/issues/347) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contract [347-release-mode](347-release-mode.md) (the seams and the behaviour) · Follows the shape of [326-release](326-release.md)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- README.md
- docs/factory/reference.md
- docs/factory/release-runbook.md
- tests/factory/test_merge_train.sh
- tests/factory/test_release_split.sh
- tests/factory/test_slice6_text.sh
- tests/factory/test_bundle_326.sh
- tests/factory/test_lean_rules.sh
- tests/factory/test_run_split.sh
- tests/factory/test_gemba.sh
- tests/factory/fixtures/split/slice347-added.txt
- tests/factory/fixtures/fence/protocol-shell.md
- tests/factory/fixtures/fence/protocol-minus-tests.md
- contracts/347-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only); `CHANGELOG.md`, `README.md` and `docs/factory/` the docs-writer's; the tests and fixtures QA's. The two fence fixtures follow the person's decision B on #347 ([347-release-mode](347-release-mode.md) §11): `protocol-shell.md` for the integrator's *Shell* line, `protocol-minus-tests.md` for the added *Messages* sentence. No ADR number, no `CONTEXT.md` here (the sister contract carries `CONTEXT.md`).

## 1. Release class and version

The lead ran the release-class check on the expected paths before the brief; its answer line, quoted from the brief:

> `needs: minor bump (standard work), 3.13.0 -> 3.14.0`

- **This slice merges under the current rule** (one version per merged PR): the run is frozen on 3.13.0, whose merge train knows no release mode. `plugins/factory/.claude-plugin/plugin.json` `version`: `3.13.0` becomes **`3.14.0`**; the merge train's `prepare` and `tag` do the rest, as for every item before.
- Standard work changes (`references/run-close-run.md`, the new `references/release.md`, `agents/integrator.md`, and `references/protocol.md`), so a minor. Tooling changes too (`factory-config.sh`, `release-hook.sh`, `merge-train.sh`, `run-state.sh`, `board.sh`). Both fingerprints move; they are recomputed with `bash plugins/factory/scripts/fingerprint.sh plugins/factory` after the last change (after QA's and security's pass and the last rework), never invented.
- **Not a major**, though behaviour changes for one kind of project: a project that declares a `release-hook:` and has no `release:` line releases per run after it updates. The entry says how to keep the old behaviour (one line). The open question in the result names the alternative (a declared major) for the lead.
- **From the next run on**, this repository runs per run (`release: per-run` in `docs/agents/factory.md`): the slices after this one in run #346 still merge per item (the run stays frozen on 3.13.0), and the first run frozen on 3.14.0 or later releases once at its close. A new minor starts series 3.14 in every baseline (`baseline.md` section 6); nothing to do here.

## 2. The changelog entry (docs-writer)

`## factory 3.14.0 (#347)` above the 3.13.0 entry, in its form: a `Release:` line (`3.14.0`, a **minor** release, standard text and tooling changed, restart sessions), then what changed for the person who runs the factory, then **Migration**, **Tests**, **Old texts confirmed, not changed** (§3's second table), **Unverified**, and the fingerprints line.

- What changed: the `release: per-run | per-item` setting and its default; under per-run an item merges without a version and the integrator cuts one release at the run close (one version, one entry naming every ticket, one tag), also for a stopped run that closes; an interim release, recorded on the run's Factory run section; the new `cut` phase of a release hook; this repository releases per run from the next run on.
- **Migration** (one paragraph): a project that declares a `release-hook:` and wants a release per merge adds `release: per-item` to its `docs/agents/factory.md`; otherwise its hook needs a `cut` phase (`scripts/release-hook.sh` describes it). A project without a release hook changes nothing: neither mode releases anything there.
- **Unverified**: nothing ran in a live factory session; what only a real run shows: whether the lead asks the release question at the close, whether a run-close release PR merges on a protected `main` (the merge train creates and merges it in one go), and the first real cut of this repository.
- The entry names `#347`; it may name ADR 0027.
- `README.md`, `docs/factory/reference.md` and `docs/factory/release-runbook.md` follow §3's rows; `docs/factory/reference.md` gets its entries for the two 347 contracts in its usual form.

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, each run as `git grep -nIF` over the repository with `docs/agents/roles` and `docs/agents/skills` left out (other roles' files; see the abnormality in the result), and as `git grep -nF` over `tests/` on `origin/main`: `one version per`, `per merged`, `every merged`, `each merged`, `every merge`, `each merge`, `version bump`, `one entry per item`, `one changelog entry per`, `entry per item`, `own version`, `release step`, `bumps, merges`, `raises the version`, `per-merge`, `cuts the release`, `its phases`, `rebase, adr, release, merge`, `adr|release <worktree>`, `release-hook:`, `Release hook`, `merge-train.sh run`, `the release hook`, `prepare`, `release: `, `settle-round worktree`, `settle-<map>`, `run's release`, `one release`, `Dispatch and merge train`, `version bump, changelog line`, `before the merge and after it`, `With no hook there is no release step`, `documents its phases`, `No line means no release step`, `Releasing the factory plugin`, `is the plugin's release record`, `Phases: check`, `started | step | in-flight`, `adds `## Run budget` with`, `Every merge bump is checked`, `Any change under `plugins/factory/` needs a bump`, `Bump `version` in`, `status: proposed`, `0027`, `per-run`, `per-item`, `interim`, `run-close-run`, `"version": "3.13.0"`, `3.13.0`; for §11 of the sister contract (round 2): `marks approved`, `mark approved`, `cleans up that slice`, `lead decides approval`, `never the map`, `sub-issue of the slice`, `sub-issue** of the slice`, `frontier ticket in a frontier round`, `sub-issue of the run`, `The parent is the slice ticket`, and the regular expressions `sub-issue (of|under) (the )?(slice|frontier|map|item)`, `parent is the` and `role task.{0,40}(parent|under the)` (`git grep -nIiE`). No figure changes, so no digit or word form was needed. The partial-statement cases (a list that now has one more member) are covered by `its phases` (four phases, now five), `rebase, adr, release, merge` and `adr|release <worktree>` (five subcommands, now six), `settle-round worktree` (a settle worktree that now also holds the release), `adds `## Run budget` with` (one section `finish` adds, now two), `started | step | in-flight` (the field list) and `README.md:60` (what the setup writes); and, for the parent of a role task (two parents, now three), `never the map` and the regular expressions above.

**Stale texts found**, each changed in this slice:

| Text | Says now | Changed by | Where the change is |
|---|---|---|---|
| `plugins/factory/scripts/factory-config.sh:2-9` (header, usage) | reads factory-state and run-budget; no release line | developer | [347-release-mode](347-release-mode.md) §2 |
| `plugins/factory/scripts/release-hook.sh:2-14` (header) | four phases plus `declared`; every phase runs the hook | developer | idem §3 |
| `plugins/factory/scripts/merge-train.sh:3-22, 37` (header, usage) | five subcommands; the release step at every merge | developer | idem §4 |
| `plugins/factory/scripts/run-state.sh:9` (field list) | no interim releases field | developer | idem §7 |
| `plugins/factory/scripts/board.sh` (`finish` header and code near line 489) | `finish` adds `## Run budget` only | developer | idem §9 |
| `plugins/factory/agents/integrator.md:3` (description) | `(rebase, version bump, changelog line, ADR number, merge, clean-up)` | developer | idem §8 |
| `plugins/factory/agents/integrator.md:38` | the hook runs "before the merge and after it" in every project | developer | idem §8 |
| `plugins/factory/references/run-close-run.md`, step 9 | the close has no release | developer | idem §6.1 |
| `plugins/factory/skills/setup-factory-skill/assets/factory.md:51-53` | the hook's phases are `check`, `resolve`, `prepare`, `tag`; no release mode | developer | idem §9 |
| `plugins/factory/skills/setup-factory-skill/SKILL.md:58, 88` | `finish` adds `## Run budget`; nothing on the release mode | developer | idem §9 |
| `plugins/factory/references/protocol.md:45` (*Shell*, the integrator's line) | the integrator runs the train "for a slice the lead marks approved" | developer | idem §11.1 |
| `plugins/factory/references/protocol.md:62` (*Messages*, first paragraph) | a role task is a sub-issue of the slice ticket, or of the frontier ticket, "never the map"; no run-ticket parent | developer | idem §11.2 |
| `plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md:23` (`T-link`) | "The parent is the slice ticket (the frontier ticket in a frontier round, never the map)." | developer | idem §11.3 |
| `docs/agents/issue-tracker.md:63` (`T-link`) | the same sentence | docs-writer | idem §11.3 |
| `CONTEXT.md:99` (*Role task*) | a role task is on "a slice or frontier ticket" | architect | idem §12 |
| `scripts/release.sh:2-15` (header) | four phases | developer | idem §5 |
| `docs/agents/factory.md:113-121` (*Releasing the factory plugin*) | one version and one `## factory <version> (#<id>)` entry per merged item; no release mode line | docs-writer | idem §10 |
| `docs/adr/0027-a-project-releases-once-per-run-by-default.md:2` | `status: proposed` | architect | idem §12 |
| `CONTEXT.md:29` (*Worktree folder*) | the settle-round worktree, without the release | architect | idem §12 |
| `README.md:60` (the setup row) | what the setup writes, without the release mode | docs-writer | §2 |
| `README.md:199-205` (*Versions and updates*) | "Any change under `plugins/factory/` needs a bump in `plugin.json`" | docs-writer | §2 |
| `docs/factory/reference.md:262-280` (*Maintainer procedure*, steps 2, 3, 6, 7, 8) | each change bumps, is checked at *Open PR*, merged and tagged, and gets its own entry | docs-writer | §2 |
| `docs/factory/release-runbook.md:14` | "Every merge bump is checked by `scripts/check-bump.sh`" | docs-writer | §2 |
| `plugins/factory/.claude-plugin/plugin.json:3` | `3.13.0` | developer | §1 |
| the docs-writer's own role file (a hit for `version bump`, about the newest-entry fingerprint check; its content is the docs-writer's to judge) | — | docs-writer (its own role file) | §4, row 5 |
| tests of §4 | the default mode, the version, the newest entry, the allow-files | qa-engineer | §4 |

**Old texts confirmed, not changed** (each states the rule correctly after this slice, or is history):

| Text | Why it stays |
|---|---|
| `plugins/factory/skills/run/SKILL.md:241` (step 6, *Open PR*, item 1: "It runs the release hook the project declares") | step 6 is fenced (F3) and pinned word for word; under per-run `release-hook.sh check` prints its per-run line and exits 0, which item 2 handles ("say the hook's line") |
| `plugins/factory/skills/run/SKILL.md:74` (*The merge train*: "the project's release hook when it declares one") | true: the train calls the hook, which prints the per-run line; *The integrator* is pinned word for word |
| `plugins/factory/skills/run/SKILL.md:335` (step 9's pointer: "9.0 to 9.5 … the settle round, the feedback offer, the close report") | names the step's main parts; 3a is read in the reference. A router line costs the Light walk budget (the router's bytes count there, margin not measured) and the brief keeps the router out when the references suffice |
| `plugins/factory/skills/run/SKILL.md:161`, `references/run-overrides.md` settle step 5 | the frontier and settle PR checks get the per-run line and exit 0 |
| `plugins/factory/references/run-close-item.md:12` (step 7: "the project's release step when it declares one; the merge train does it for you") | true in both modes; the file is in both walks of `test_slice4_text.sh` |
| `plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md:50-51`, `docs/agents/issue-tracker.md:90-91` (*Merge PR*) | its check gets the per-run line; its `tag` tags nothing without a version change; the run's release is merged by the merge train, not by *Merge PR* |
| `plugins/factory/references/protocol.md:11` (*Your place*, settle round "the run close's worktree") | the release is cut in that worktree |
| `plugins/factory/skills/run/SKILL.md:142` (frontier round, item 2: "Each role task is a sub-issue of the **frontier ticket** (never the map; *Role tasks*)") | true: it speaks of a frontier round, and the release task is not one; pinned by `test_board_status.sh` `ac3-frontier-role-task-parent` |
| `plugins/factory/skills/run/SKILL.md:404` (*Role tasks*, the `parent` row: "the slice ticket for an item; the **frontier ticket** for a frontier round, never the map") | true for an item and a frontier round; the release task is neither, and its parent is stated in `references/release.md` (§6.2) and the protocol's *Messages* (§11.2). *Role tasks* is pinned word for word in the router (`test_run_split.sh` `f-section-unchanged-in-router`) and pinned by `test_role_tasks.sh` `ac9-run-parent-slice-or-frontier-never-map`; the brief places the exception in *Messages* |
| `plugins/factory/agents/integrator.md:36` ("You never merge a slice the lead did not mark approved") | true: the run's release has its own section with `Approved: <time>` (sister §8); pinned by `test_merge_train.sh` `agent-no-merge-without-approval` |
| `README.md:113` ("Each spawn of a role on an item is one role task: a sub-issue of the slice") | true: it speaks of a spawn on an item |
| `docs/adr/0014-…:19, 43` (role tasks under the slice ticket; frontier-round tasks under the frontier ticket, not the map) | history; ADR 0027's section *The integrator's shell line for the run's release* records the exception and names ADR 0014 |
| `plugins/factory/references/hansei.md:96` | a refused *Open PR* still exists under per-item |
| `plugins/factory/references/baseline.md:47-51` (a skipped release step, kind 6) | true: an install from `main` between a merge and the cut shows a fingerprint that differs under the same version, which kind 6 flags; slice #348 owns these files |
| `plugins/factory/agents/docs-writer.md:25` ("one changelog entry per item … When the project's rules … say more about the entry, follow them") | true: under per-run each item still writes its entry, in the form `docs/agents/factory.md` gives |
| `CONTEXT.md:5, 27, 61` (*Integrator*, *Release mode*, *Release*) | already state this slice's rules |
| `tests/factory/test_merge_train.sh:31` (comment: "the merge train itself knows no release step") | true: the train only calls the hook |
| `CHANGELOG.md` earlier entries; `contracts/39-*`, `64-release.md`, `73-release.md`, `94-release.md`, `112-integrator.md`, `113-merge-train.md`, `286-release.md`, `326-release.md`, `64-role-tasks.md`; `docs/requirements/`; `docs/factory/release-runbook.md` release notes of earlier versions | history of earlier slices and releases |

## 4. The pins that move (the pin table)

Each row is a check this slice breaks; nothing else is loosened (the brief; the deferral on #346). The text after follows the research on #343: key phrases, no new number pins.

| # | Test | Check | Now | After |
|---|---|---|---|---|
| 1 | `tests/factory/test_merge_train.sh` | the fixture's `docs/agents/factory.md` (line 33), read by `first-slice-tag`, `second-slice-bump-reported`, `second-slice-bumped-above-first`, `second-slice-tag`, `changelog-moves-second-entry`, `changelog-release-line-follows`, `changelog-newest-first`, `missing-changelog-exit-4`, `missing-changelog-reported`, `missing-changelog-nothing-merged`, `missing-changelog-worktree-kept` | `release-hook: scripts/release.sh` only, which now means per-run (no bump, no check) | the fixture also writes `release: per-item`; the checks stay as they are. The per-run cases are new ([347-release-mode](347-release-mode.md) §13) |
| 2 | `tests/factory/test_release_split.sh` | `hook-gets-its-arguments`, `hook-exit-code-passes-through` (fixture `p1`, line 57), `base-declaration-runs-the-hook` (`p3`, line 69, the committed file), `branch-line-counts-where-the-base-has-none` (`p4`, line 72, the worktree's file) | a `check` reaches the hook | each of those fixture files also holds `release: per-item` (the mode is read from the file the declaration came from). The path refusals (`hook-outside-the-repository-refused`, `declared-but-missing-exit-2`, `symlinked-hook-refused`) and `hook-gets-the-extra-argument` (`tag`) need no change |
| 3 | `tests/factory/test_slice6_text.sh:57` | `version-3-13-0` | `"version": "3.13.0"` | breaks at 3.14.0, and would break at every run's release with no role to move it: the manifest's version is `MAJOR.MINOR.PATCH` and equals the version of the first `^## factory [0-9]` heading of `CHANGELOG.md` |
| 4 | `tests/factory/test_bundle_326.sh:196` | `rel-changelog-entry-is-newest` | the newest heading is `## factory 3.13.0 (#326)` | the heading `## factory 3.13.0 (#326)` occurs once |
| 5 | `tests/factory/test_lean_rules.sh:169-171` | `ac19-changelog-has-the-standard-fingerprint`, `ac19-changelog-has-the-tooling-fingerprint` (the newest `## factory ` entry holds today's fingerprints) | true at 3.14.0; false after the first per-run merge (an `unreleased` entry on top, and the plugin no longer matches the last release) | read the first `^## factory [0-9]` entry, and only while no `^## factory unreleased ` heading exists; otherwise a named skip (`unreleased entries wait for the run's release`) |
| 6 | `tests/factory/test_run_split.sh` | line 11 (the allow-files read), `a0-slice4-added-lines-are-few` (line 21, at most 55) | 55 added lines allowed, all used | `fixtures/split/slice347-added.txt` (new) holds [347-release-mode](347-release-mode.md) §6.1's line word for word; line 11 reads it; the cap is 56, with a comment naming #347 |
| 7 | `tests/factory/fixtures/fence/protocol-shell.md:6` | `test_role_tasks.sh` `ac16-shell-section-word-for-word-unchanged` | the integrator line of 3.13.0 | [347-release-mode](347-release-mode.md) §11.1's line |
| 8 | `tests/factory/test_release_split.sh` | `architect-shell-scope-unchanged` (the whole *Shell* section against commit `bb3107c`) | the section equals the old one | both sides without the `- **integrator**` line: the check guards the architect's scope, as its comment says |
| 9 | `tests/factory/fixtures/fence/protocol-minus-tests.md:47` | `test_ownership_tdd.sh` `ac8-protocol-minus-tests-section-is-baseline` (the protocol without *Tests*, *Role knowledge* and the integrator line, hashed against the fixture) | the *Messages* paragraph of 3.13.0 | the same paragraph with [347-release-mode](347-release-mode.md) §11.2's sentence after its second sentence; nothing else of the fixture moves (the integrator line is not in the hash) |
| 10 | `tests/factory/test_gemba.sh:557` | `t12-no-second-numbered-walk-in-skill` (the run skill, `run_all_file`, holds exactly one line starting `3a. `) | one `3a. ` line: the gemba walk of step 8 (`run-close-item.md:7`) | counts only the `3a. ` lines that name the gemba walk (`gemba walk`), still exactly 1; the release line of [347-release-mode](347-release-mode.md) §6.1 (`3a. **The release**`) is a second `3a. ` line and is not counted. The §6.1 line and the allow-file `slice347-added.txt` stay as they are (QA's question on #347, option A, chosen by the lead) |

Searched and not moved: `test_gemba.sh` `t12-skill-8-3a-has-no-rule-steps` (the §6.1 line holds none of `mod n`, `head -c`, `eligible`, `index`); `test_ownership_tdd.sh` `ac8-protocol-minus-tests-section-is-baseline` drops the integrator line before hashing (it moves only for the *Messages* sentence, row 9), and `ac8-fenced-section-byte-identical` reads *Never overridable locally*, which does not change; `test_role_tasks.sh` `ac16-fence-fixtures-present` (10 fixtures, none added), `ac16-protocol-no-role-instruction-to-write-tracker` (the new sentence holds no `gh` command), `ac9-run-parent-slice-or-frontier-never-map` and `test_board_status.sh` `ac3-frontier-role-task-parent` (both read the router, unchanged); `test_integrator.sh` `protocol-shell`, `test_merge_train.sh` `protocol-shell-train` and `test_merge_gate.sh` `protocol-shell-gate` (substrings the new integrator line keeps); `test_board_script.sh` `ac41-tracker-doc-operations-equal-template` (`board.sh finish` copies the template's section, so the new `T-link` sentence is on both sides); `ops_extract.py` reads the `T-link` bullet's code spans, and the new sentence adds none; `test_release_class.sh`, `test_check_bump.sh`, `test_release_major.sh` and the history replays of `test_release_split.sh` run scripts this slice does not change; `test_merge_train.sh` lines 128-160 (no hook) and 170 (a `resolve` hook, rebase only) run the same way in both modes; `test_standard_text.sh`, `test_ownership_tdd.sh` and `test_release_split.sh` pins on `release-hook.sh" check`, `release-hook.sh" tag`, `No line means no release step` and the template's `release-hook:` line keep their text.

## 5. The guards of a whole file

For every file of standard work the slice changes, the tests that read its whole content (found by searching the suite for the file's path or name, and for byte sums):

| File | Whole-content guards | Effect |
|---|---|---|
| `plugins/factory/references/run-close-run.md` | `test_run_split.sh` proof A (`a1` no line lost, `a2` none added outside the allow-files, `a3` allowed-missing at most 18 and full, `a0` added at most 55 and full), `a5` header shape, `b4` names no `references/run-…`, `g1` plugin-root sentence; `test_slice3_table.sh` `run-size-cap` (router plus `run-*.md` at most 165,000 bytes; 163,263 at #326, about 1,737 bytes of slack then); `test_skill_fences.sh`; `test_fingerprint.sh` (the standard list); `test_release_split.sh` `no-release-step-in-the-shipped-plugin`; `test_gemba.sh` `t12-no-second-numbered-walk-in-skill` and `t12-skill-8-3a-has-no-rule-steps` (they read every `3a. ` line of the whole run skill) | one added line (rows 6 and 10); no line changed (a3 is full); about 470 bytes against the cap, which should hold (not measured: QA measures; over the cap is a question to the lead, not a raise). Not in the Light or Heavy walk of `test_slice4_text.sh` and not in `e3` |
| `plugins/factory/references/release.md` (new) | `test_skill_fences.sh`; `test_fingerprint.sh` (the standard list, read with `ls`); `test_release_split.sh` words; `test_slice6_text.sh` `resume-question-defined-once` and `test_slice7_calibration.sh` `t-one-definition-of-the-settle-number` (both grep every `references/*.md` for one phrase each, which the new file must not repeat) | outside `run_refs` (`run-*.md`): not read by proof A, the run-size cap or the walks |
| `plugins/factory/agents/integrator.md` | `test_skill_fences.sh`; `test_bundle_326.sh` `a322-no-plain-commit-example-in-agents`; `test_bundle_b_text.sh` `b242-rule-not-copied-into-agents`; the two one-definition greps above; `test_release_split.sh` words | no plain `git commit` example, none of those phrases |
| `plugins/factory/references/protocol.md` | `test_role_tasks.sh` fence fixtures (`protocol-shell.md`, `ac16-fence-fixtures-present`); `test_ownership_tdd.sh` `ac8-*` (the whole file without *Tests*, *Role knowledge* and the integrator line, hashed against `protocol-minus-tests.md`); `test_release_split.sh` `architect-shell-scope-unchanged`; `test_fingerprint.sh` (the standard list); no byte or line cap found (searched `wc`, `shasum`, `cmp` over the tests naming the file) | rows 7, 8 and 9 |

`plugins/factory/skills/run/SKILL.md` is not changed, so the router cap (70,000 in eight files), the heading list and the section checksums of `test_run_split.sh` and the walks are untouched. The setup template and the setup skill are not standard work; the release-split guard reads them (the template's only allowed hit is the ownership row naming the changelog).

## 6. Claims about the suite

Checked by reading the suite on `origin/main`: the fixture lines and check names of rows 1 to 10 (row 10 added in round 3, after QA found it: `SK` of `test_gemba.sh` is `run_all_file`, which reads `run-close-run.md`); that `protocol-minus-tests.md` holds no integrator line and line 47 is the *Messages* paragraph; that `board.sh finish` writes the template's *Factory operations* section into the tracker doc (lines 456 and 561-570), so `ac41` sees the new `T-link` sentence on both sides; that `test_release_class.sh` and the `release-class-same-answers` replay commit no `release:` line (the first has no `docs/agents/factory.md`, the second reads this repository's file at `bb3107c`); that `run_refs` is `references/run-*.md`; that the split allow-files hold 55 lines and the allowed-missing files 18. **Not verified** (my shell runs no test): the run-size figure today, that no other check of `test_board_script.sh` compares a whole file `board.sh finish` writes, and that the tests copying this repository's `docs/agents/factory.md` (`test_andon_detect.sh`, `test_andon_kind3_kind4.sh`, `test_leftovers_214.sh`) are indifferent to a new section. QA confirms each on its first run.
