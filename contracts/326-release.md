# Contract 326 — Release 3.13.0: version, changelog, every text that states a changed rule, the pins that move, the whole-file guards, and the map of every criterion

Slice [#326](https://github.com/WimSuenens/agent-plugins/issues/326) · Run [#325](https://github.com/WimSuenens/agent-plugins/issues/325) · Sister contract [326-standard](326-standard.md) (the seams and the behaviour) · Follows the shape of [286-release](286-release.md)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- tests/factory/test_slice6_text.sh
- tests/factory/test_slice3_table.sh
- tests/factory/test_slice4_text.sh
- contracts/326-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only); `CHANGELOG.md` the docs-writer's; the three tests QA's (`test_slice4_text.sh` for pin row 10 only). No ADR: this slice has no one-way door (§6), so `adr-number` is not on the `shared:` line, and `CONTEXT.md` is not changed (no term of the glossary changes meaning). The rest of the slice's paths are in [326-standard](326-standard.md).

## 1. Release class and version

The lead ran the release-class check on the expected paths before the brief; its answer line, quoted from the brief:

> `needs: minor bump (standard work), 3.12.0 -> 3.13.0`

- `plugins/factory/.claude-plugin/plugin.json` `version`: `3.12.0` becomes **`3.13.0`**. The slice changes `skills/run/SKILL.md`, `references/*.md` and `agents/*.md` (standard work, a minor bump). No major: no project migrates (no record, ledger, marker, override or file layout changes; `factory-state` stays 2).
- **Fingerprints.** `standard` moves (the run skill, four references, four agent files); `tooling` moves (`scripts/ci-steps.sh`, `scripts/integrator.sh`, `scripts/merge-train.sh`). Both are recomputed with `bash plugins/factory/scripts/fingerprint.sh plugins/factory` after the last change of standard text and scripts (after QA's and security's pass and the last rework), and written in the changelog entry's last line, never invented.
- A new minor starts series 3.13 in every baseline (`baseline.md` section 6); nothing to do in this slice.
- The developer changes the version line after rebasing on `main`, as for every `shared:` entry.

## 2. The changelog entry (docs-writer)

`## factory 3.13.0 (#326)` above the 3.12.0 entry, in its form: a `Release:` line (`3.13.0`, a **minor** release, standard text and tooling changed, no migration, restart sessions), then what changed for the person who runs the factory, one bullet per change, then **Tests**, **Old texts confirmed, not changed** (the texts of §3's second table), **Unverified** (what only a live run shows: whether a lead asks the CI-dependency question at slice start; whether a role that may not stop a process leaves it unstarted; whether roles commit with a path list), and the fingerprints line.

- The entry **names each of #313, #314, #315, #316, #317, #318, #319, #320, #321, #322 and #323 exactly once**: the string `#313` … `#323` occurs once each between the entry's heading and the next `## ` heading (a link written `[#313](…/issues/313)` counts once; a bullet that repeats the number does not belong). Check: `awk '/^## factory 3.13.0 \(#326\)$/{f=1;next} f&&/^## /{exit} f' CHANGELOG.md | grep -oE '#3(1[3-9]|2[0-3])' | sort | uniq -c` prints eleven lines, each with count 1.
- It says which option #318 took (the whole input of a shell call, not the bounded grep) and why, in one sentence ([326-standard](326-standard.md) §5).
- No `README.md` or `docs/factory/` text states a rule this slice changes (searched, §3), so neither is changed.

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, each run as `grep -rnF` over the repository (`--exclude-dir` `worktrees`, `node_modules`, `.git`, `work`, `.nuxt`, `.output`) and as `git grep -nF` over `tests/` on `origin/main`: `reviews/qa-<id>`, `reviews/security-<id>`, `ignore reviews`, `--ignore reviews/security-<id>.md --ignore docs/requirements`, `300 characters`, `first 300`, `0:300`, `three hundred`, `520 characters`, `tool call`, `QA brief carries`, `Before you brief QA`, `steps of the jobs`, `brief QA or read its verdict`, `test command`, `ci-steps`, `working-directory`, `working directory`, `defaults`, `depends_on`, `merges before any start`, `one per Ready slice`, `in priority order`, `dependency not done`, `merge-train`, `merge train`, `conflict in:`, `merge failed`, `rebas`, `merge main`, `conflict`, `Commit only paths`, `paths you own`, `git commit`, `git add`, `commit -`, `Stop only processes`, `long-running`, `dev server`, `local stack`, `stop command`, `Processes and ports`, `skills folder`, `lint`, `lockfile`, `stamped`, `pass-through`, `contradict`, `another slice could start`, `the ADR number, the resurvey pause`, `and after each merge (the resurvey pause)`, `"version": "3.12.0"`, `3.12.0`; and, for the rework of task #329, `Fresh or resumed`, `Brief rules`, `conflicts with`, `A CI dependency`, `walk-`, `slack`, `5000`, `5,000`, `five thousand`, `129587`, `sizes-3.1.0`. Figures were searched in digit form and in word form (`300`, `three hundred`; `520`; `200` and `1,500` stay). The partial-statement case (a text that names one brief where there are now all, one place of a working directory where there are now three, one ignored file where there are now a file and a prefix) is covered by `QA brief carries`, `Before you brief QA`, `brief QA or read its verdict`, `working-directory`, `defaults` and `reviews/qa-<id>`.

**Stale texts found**, each changed in this slice:

| Text | Says now | Changed by | Where the change is |
|---|---|---|---|
| `plugins/factory/references/run-parallel.md:19` | the check line ignores `reviews/qa-<id>.md` and `reviews/security-<id>.md` only | developer | [326-standard](326-standard.md) §4 |
| `plugins/factory/agents/qa-engineer.md:57` | the same check line | developer | idem §4 |
| `plugins/factory/agents/security-reviewer.md:40` | the same check line | developer | idem §4 |
| QA's role file, its lesson on `reviews/qa-<id>.md` (line 22, as the brief names it) | `reviews/qa-<id>.md` is an exact name; keep proof transcripts inside the verdict file | qa-engineer (its own role file) | idem §4 |
| `plugins/factory/references/hansei.md:626` | the view cuts every tool call's input at 300 characters | developer | idem §5 |
| `plugins/factory/references/hansei.md:640` | "the first 300 characters of its input" for every call | developer | idem §5 |
| `tests/factory/gemba_transcript.py:3` | each filler pair is "about 520 characters in the walk's view" (its calls are `Bash`, so the figure grows) | qa-engineer | §4, pin row 8 |
| `plugins/factory/scripts/ci-steps.sh:2-9` | prints the `run:` steps, no working directory | developer | [326-standard](326-standard.md) §6.1 |
| `plugins/factory/references/run-roles.md:3` | read this "when you brief QA" (only the QA brief takes the CI steps; no brief rule, no conflict with `main`) | developer | idem §6.2 |
| `plugins/factory/references/run-roles.md:66-68` | *The QA brief carries the CI steps*: only QA's brief takes them, without a directory | developer | idem §6.2 |
| `plugins/factory/scripts/integrator.sh:8` | `merge` lines "in priority order" | developer | idem §7.2 |
| `plugins/factory/agents/integrator.md:26, 28` | `merge` lines with no dependency order; `pause` lines "one per Ready slice" | developer | idem §7.2 |
| `plugins/factory/skills/run/SKILL.md:194` | `run-roles.md` is read before a role task for *Fresh or resumed* only | developer | idem §3.2 |
| `tests/factory/test_run_split.sh:24` | its comment: "#326 adds 3 (the router's long-running-process brief line, run-parallel's CI dependency and conflict-with-main paragraphs …)" | qa-engineer | §4, row 4 |
| `tests/factory/test_slice4_text.sh:113` | its comment: the slack "grew … to 5000 in slice 7" | qa-engineer | §4, row 10 |
| `plugins/factory/scripts/merge-train.sh:20-22` | the exit list, without the error output | developer | idem §8.2 |
| `plugins/factory/.claude-plugin/plugin.json:3` | `3.12.0` | developer | §1 |
| tests listed in §4 | the old check line, the old version, the old size cap and the run-split fixtures | qa-engineer | §4 |

**Old texts confirmed, not changed** (each states the rule correctly after this slice, or is history):

| Text | Why it stays |
|---|---|
| `plugins/factory/references/protocol.md:43` (*Shell*) | names the commands two roles may run (`git add`, `git commit`), not a form of commit; fence F6, pinned word for word ([326-standard](326-standard.md) §2.1) |
| `plugins/factory/references/run-overrides.md:9` | the lead's override commit during an andon, when the roles are stopped (idem §2.1) |
| `plugins/factory/agents/qa-engineer.md:56` | QA runs each CI step the brief names; with the directory on each step's line it stays true (idem §6.2) |
| `plugins/factory/agents/qa-engineer.md:18`, `agents/docs-writer.md:18` | "the project's test command and how to run it": an input, not its source |
| `plugins/factory/skills/run/SKILL.md:221` (step 6, item 1) | puts the test command on its own line in `Inputs`; true, and step 6 is pinned word for word (idem, *Where the run-skill rules go*) |
| `plugins/factory/agents/integrator.md:37, 39` | the train's steps and "report the script's line and exit code"; both still true |
| `plugins/factory/scripts/start-gate.sh:12-13` | `gate: stay <id> -- <reason>`, "the plan's own `pause` reason": still true for a merge-block `pause` (idem §7.2) |
| `plugins/factory/scripts/stage-publish.sh:87` | "do not use a plain `git push`, it skips this scan": the rebase rule scans first (idem §8.1) |
| `CONTEXT.md:46` (*Role file*) | defines the role file and skills folder; says nothing of their contents' checks |
| `CHANGELOG.md:137` and earlier entries; `contracts/60-standard-changes.md:95`; `contracts/64-parallel-slices.md:38`; `contracts/73-ownership-and-tdd-loop.md:85` | history of earlier releases and slices |
| `tests/factory/fixtures/split/allowed-missing.txt:12`, `fixtures/split/run-skill-3.0.0.md:472` | frozen older forms of the check line (the 3.0.0 skill and the line it replaced); the split proof reads them as the old text |
| `README.md:314` (`git add -A && git commit`) | a wayfinding set-up example, no role works there |
| `tests/site/workflow.test.mjs:60` | the site's own test of its workflow; it reads the working directory in the same order as §6.1 (step, job, workflow) |

**Role files of other roles.** A repository-wide search for `git add` and `git commit` also lists lines in other roles' role files. I do not read another role's file (protocol, *Role knowledge*), so I name no content: the lead searches the role-file folder for `git add` and `git commit` and sends each hit that shows a plain commit in a shared worktree to the role that owns the file, as #322's second criterion asks ("role files … that show a commit example use the explicit path form"). The plugin's own agent files show no commit example (searched: `git commit`, `git add`, `commit -`).

## 4. Test pins that move (the pin table, QA)

Found by `git grep -nF` over `tests/` on `origin/main` for each sentence of §3 cut to its distinctive phrase (the search terms above), and by the whole-file search of §5. QA moves each; the developer touches none.

| # | Test | Check | Now | After |
|---|---|---|---|---|
| 1 | `test_parallel.sh:145` | `ac32-qa-engineer-check-command`, `ac32-security-reviewer-check-command` | `paths.sh" check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/security-<id>.md --ignore docs/requirements/<id>- contracts/<id>-*.md` | `paths.sh" check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/qa-<id>- --ignore reviews/security-<id>.md --ignore reviews/security-<id>- --ignore docs/requirements/<id>- contracts/<id>-*.md` |
| 2 | `fixtures/split/bundle-a-added.txt:2` (read by `test_run_split.sh` `a2b`) | the run-parallel check line as a line the split allows | the line with the old command | the line with the new command ([326-standard](326-standard.md) §4); either edited in place or moved to the new file of row 3, so the allowed set holds the new line and not the old one |
| 3 | `test_run_split.sh:12` and a new `fixtures/split/slice326-added.txt` | `a2-no-line-added-but-pointers-stubs-headers`, `a2b-every-pinned-slice4-line-is-present` | the allowed added lines of earlier slices | plus one line, word for word: the run-parallel §7.1 paragraph (the router's §3.1 and §3.2 lines name `references/run-…` and pass as pointers; `run-roles.md`, which holds §6.2 and §6.3, is not in proof A). The fixture then holds two lines: the check line of row 2 and the §7.1 paragraph; the router's long-running-process line and the conflict-with-main paragraph of the first version leave it |
| 4 | `test_run_split.sh:24` | `a0-slice4-added-lines-are-few` | at most 54 (54 on `origin/main`) | at most 55, with the comment saying #326 adds 1 (run-parallel's CI dependency paragraph; its reworded check line moved from `bundle-a-added.txt`) |
| 5 | `fixtures/fence/protocol-processes-and-ports.md` (read by `test_role_tasks.sh` `f-processes-and-ports-unchanged`) | the section word for word | three bullets | four: the §2.2 bullet after the first |
| 6 | `fixtures/fence/protocol-minus-tests.md` (read by `test_ownership_tdd.sh` `ac8-protocol-minus-tests-section-is-baseline`) | the protocol without `## Tests`, `## Role knowledge` and the integrator line | today's text | with the §2.1 line and the §2.2 bullet (the §2.3 line sits in *Role knowledge*, which the fixture leaves out) |
| 7 | `test_slice6_text.sh:57` | `version-3-12-0` | `"version": "3.12.0"` | `"version": "3.13.0"` (rename the check) |
| 8 | `gemba_transcript.py:3` | docstring, not a check | "each about 520 characters in the walk's view" | the figure as built (each filler call is `Bash`, now kept whole) |
| 9 | `test_slice3_table.sh:224` | `run-size-cap` | router plus references at most 162,000 bytes (161,115 today, 885 of slack) | raised by the slice's real growth (about 2.15 KB, so about 163,260 bytes: router 346, `run-parallel.md` 407, `run-roles.md` about 1,395), with the comment extended as before; measure the built text |
| 10 | `test_slice4_text.sh:114` | `walk-heavy-item-reads-at-most-run-route-more-than-today` | slack 5,000 (comment line 113: "grew from 2000 to 3500 in #230 and to 5000 in slice 7") | slack 6,000, the comment extended: #326 (3.13.0) adds the #317 check line and the #320 CI dependency paragraph to `run-parallel.md` (407 bytes; 410 were left); margin 1,003 on the contract's words ([326-standard](326-standard.md) §11) |

**QA's own pins of the first version that move** (`tests/factory/test_bundle_326.sh`, the `exp.txt` lines and the checks that read them): line 27 (E 7, the router's CI dependency line: the §3.1 text), line 28 (E 8: same text, now in `run-roles.md` *Brief rules* after its heading, not in step 5; checks `a316-brief-names-stop-command-in-step-5`, `a316-after-the-run-roles-paragraph`, `r-line-8-only-in-the-router`), line 29 (E 9: the router's 3.3 pointer is dropped; in its place the §3.2 line, checks `a319-test-command-pointer-in-step-5`, `a319-after-the-stop-command-line`, `a319-then-resumed-item`, `r-line-9-only-in-the-router`), line 30 (E 10: the *Parallel slices* pointer stays as E 26; checks `a320-a323-parallel-slices-pointer`, `a320-a323-pointer-once`, `a320-a323-old-pointer-gone`, `r-line-10-only-in-the-router`), line 37 (E 17: `run-parallel.md` line 3 is unchanged; check `a320-line-3-moments`), line 38 (E 18: the §7.1 text), line 39 (E 19: same text, now in `run-roles.md` *Brief rules*; checks `a323-conflict-with-main-paragraph`, `a323-after-adr-number`, `a323-then-resurvey-pause`), and line 144 (`a319-line-3-names-a-test-command-brief`: its substring still holds; the §6.2 line 3 adds two moments after it). `a320-after-list-item-4` and `a320-then-worktrees-at-the-old-location` keep their places with the new E 7. `exp-file-has-26-lines` follows the count QA settles on.

Soft pins: none found (no `if grep … then ck else skip` over a changed sentence).

**Pins that must not move** (the developer keeps the text): `test_architect_done_306.sh` (all; `a307-follows-the-search-item` holds because the new Done items go after the network-operations item); `test_bundle_b_text.sh` `b241-*`, `b249-*`, `b242-pointer-*`, `b251-router-within-cap`; `test_parallel.sh` `ac27-*`, `ac32-*-diff-command`, `ac32-*-severity-medium`, `ac32-*-fetch-first`, `ac32-run-text-severity`, `ac32-run-text-lead-changes-version-at-merge`, `ac29-*`, `ac30-*`, `ac33-*`; `test_run_split.sh` `h1`, `h2`, every `f-section-unchanged-in-router`, `f1-step-8-1-*`, the `d-*` scenario sets, `b1` to `b6`, `g1`, `a5`, `e1-router-at-most-70000`; `test_lead_gaps_230.sh:190` (router at most 70,000); `test_role_tasks.sh` `ac16-shell-section-word-for-word-unchanged` and every other `f-*` fence check (only the *Processes and ports* fixture changes); `test_ownership_tdd.sh` `ac8-fenced-section-byte-identical`, `ac4-no-added-line-makes-qa-or-security-optional-*`; `test_work_content_231.sh` `leadonly-*-no-post-file`; `test_integrator.sh` all existing cases; `test_merge_train.sh` all existing cases; `test_bundle_a_ci_steps.sh` all existing cases; `test_gemba.sh` all existing cases (the cap is unchanged; reasoned in [326-standard](326-standard.md) §5, not run); `test_round2_64.sh:80` (the `--name-only` form); `test_skill_fences.sh` (balanced fences in every changed file); `test_slice4_text.sh` `walk-light-item-reads-fewer-bytes-than-today` (128,884 below 129,587 on the contract's words, 703 bytes of margin, [326-standard](326-standard.md) §11), `router-at-most-70000` and every other check of that file but row 10; `test_bundle_b_text.sh` `b251-router-points-to-rule` and `b251-revisit-trigger`; `test_slice5_text.sh` `router-under-cap`, `router-points-at-roles-reference-from-sizing-verification-and-gate` and its `ref-section-*` headings of `run-roles.md`; `test_slice6_text.sh:8`, `test_slice7_calibration.sh:202` and `test_work_content_231.sh:246` (router at most 70,000).

**New checks** (QA, from [326-standard](326-standard.md) §9): the Done lines, the protocol lines, the router lines, the check line and its worked example (#317 criterion 2), a long `Bash` input in the view (#318 criterion 3), fixtures A to C (#319 criterion 1), the five merge-block snapshots (#320 criterion 2), the clash's stderr and exit code and an empty stderr on success (#323 criteria 2 and 3), the changelog's eleven numbers once each (§2).

## 5. Tests that guard a changed file's whole content

Found by searching `tests/` for each changed file's path or name (`SKILL.md`, `RUN_ROUTER`, `run_all_file`, `run_refs`, `run-parallel.md`, `run-roles.md`, `protocol.md`, `PROTO`, `hansei.md`, `agents/*.md`, `architect.md`, `qa-engineer.md`, `security-reviewer.md`, `integrator.md`), then keeping the checks that read the whole file, not a sentence. The rework (task #329) searched again for every helper or loop that reads files by glob or sums bytes: `run_refs`, `run_all`, `run_all_file`, `run_section`, `references/*`, `references/run-*`, `agents/*`, `for … in "$PLUGIN"`, `ls "$PLUGIN`, `find "$PLUGIN`, `wc -c`, `wc -l`, `bytes `, and the count checks (`grep -c` over `$RUN`, `$SK`, `$ALL`). The first version missed the walk checks of `test_slice4_text.sh` (they sum named files, not a glob) and four router caps; both are added below.

| Changed file | Whole-file guards |
|---|---|
| `skills/run/SKILL.md` | `test_run_split.sh` (proof A over every line, `h1` heading list, `h2` no line in router and a reference, the pinned sections, the scenario sets, `e1` at most 70,000 bytes); `test_bundle_b_text.sh:30`, `test_lead_gaps_230.sh:190`, `test_slice4_text.sh:92`, `test_slice5_text.sh:8`, `test_slice6_text.sh:8`, `test_slice7_calibration.sh:202` and `test_work_content_231.sh:246` (at most 70,000 bytes); `test_slice4_text.sh:111` (the Light walk: router plus six references plus `run-route.md`, below the 3.1.0 figure; holds, [326-standard](326-standard.md) §11); `test_slice3_table.sh:224` (router plus references, pin row 9); `test_ownership_tdd.sh` `ac4` (every added line against the base); `test_skill_fences.sh` (fences balanced, no section inside a fence); `test_fingerprint.sh` (a copied tree; any content) |
| `references/run-parallel.md` | `test_run_split.sh` (proof A, `b4`, `g1`, `a5` header shape, `h2`); `test_slice4_text.sh:111` (Light walk, holds) and `:114` (Heavy walk: the six references against the 3.1.0 ones plus a slack, pin row 10); `test_slice3_table.sh:224`; `test_skill_fences.sh`; `test_fingerprint.sh` |
| `references/run-roles.md` | `test_run_split.sh` (`b4`, `g1`, `a5`, `h2`; not in proof A); `test_slice3_table.sh:224`; `test_slice5_text.sh` (`ref-section-*`: its headings, which stay); `test_skill_fences.sh`; `test_fingerprint.sh`. Not in either walk of `test_slice4_text.sh` (its file list leaves it out) |
| `references/protocol.md` | `test_role_tasks.sh` (eight sections against `fixtures/fence/`); `test_ownership_tdd.sh` `ac8` (the protocol minus three parts against `protocol-minus-tests.md`; the fenced section) and `ac4`; `test_andon_text.sh:19` (section order); `test_work_content_231.sh` `leadonly-protocol`; `test_skill_fences.sh`; `test_fingerprint.sh` |
| `references/hansei.md` | `test_role_tasks.sh` `f7-value-grammar-unchanged` (that section only, not changed); `test_gemba.sh` (section 6's command blocks cut out and run; `t12` the cap command only in hansei.md); `test_skill_fences.sh`; `test_fingerprint.sh` |
| `agents/architect.md`, `agents/qa-engineer.md`, `agents/security-reviewer.md`, `agents/integrator.md` | `test_role_tasks.sh` `ac16-agent-*` (no tracker-write instruction, the brief and author lines); `test_bundle_b_text.sh:47-50` (the Summary pointer in each, the rule not copied); `test_work_content_231.sh:258` (no `post-file.sh` or `stage-publish.sh`); `test_role_knowledge.sh:119` (eight agent files); `test_slice6_text.sh:46`, `test_slice7_calibration.sh:201`, `test_standard_text.sh:493` (one definition across all agents); `test_ownership_tdd.sh` `ac4` (architect, qa-engineer); `test_skill_fences.sh`; `test_fingerprint.sh` |

**Phrase bans over the whole plugin** (a count of a phrase in every file, so any new line could hit one): `test_parallel.sh:153` `ac33` (`one at a time`), `test_role_tasks.sh:414` `ac17` (`NN-brief` and the like), `test_ledger_fields.sh:144` (`## Stage log`, `## Waits`), `test_gemba.sh:432` and `:552` (two sentences once in the plugin), `test_standard_text.sh:363` (`git add -A`), `:364` (`git rm -f`), `:512` (`gh pr merge … --squash|--rebase`), `test_round2_64.sh:80` (`--name-only`), `test_baseline_replay.sh:189-190`. Checked against every word-for-word line of [326-standard](326-standard.md): none holds a banned phrase (the §2.1 line uses `git add --`, not `git add -A`; the rebase rule names `git rebase`, not `gh pr merge --rebase`).

None of these moves except pin rows 2 to 6, 9 and 10.

## 6. Doors

No one-way door. Every choice of this slice is text or a script that the next release can change for the price of an ordinary change, and no record, marker or stored format changes. The two-way choices are in the architect's result under `Decisions`.

## 7. Every criterion to a contract

| Ticket, criterion | Contract and section |
|---|---|
| #313 1 the Done item | [326-standard](326-standard.md) §1 |
| #313 2, #314 2, #321 2 the pins of the Done list | §4 (none moves; new pins), [326-standard](326-standard.md) §1 |
| #314 1 the Done item | [326-standard](326-standard.md) §1 |
| #315 1 *Role knowledge* | [326-standard](326-standard.md) §2.3 |
| #315 2 its pins | §4 row 6 (*Role knowledge* is outside the fixture), new pin |
| #316 1 the run skill's brief rule | [326-standard](326-standard.md) §6.3 (in `run-roles.md`), §3.2 (the pointer) |
| #316 2 *Processes and ports* | [326-standard](326-standard.md) §2.2 |
| #316 3 its pins | §4 rows 5, 6; QA's own pins of the first version (§4) |
| #317 1 every copy, all equal | [326-standard](326-standard.md) §4 |
| #317 2 the proof file and another item's file | [326-standard](326-standard.md) §4, worked example |
| #317 3 its pins | §4 rows 1, 2 |
| #318 1 the `jq` program | [326-standard](326-standard.md) §5 |
| #318 2 the prose | [326-standard](326-standard.md) §5 |
| #318 3 a long shell call's tail | [326-standard](326-standard.md) §5, worked example; §4 row 8 |
| #319 1 step and `defaults.run` fixtures | [326-standard](326-standard.md) §6.1, fixtures A, B (and C) |
| #319 2 output without a working directory | [326-standard](326-standard.md) §6.1, *Unchanged output* |
| #319 3 run-roles says every brief | [326-standard](326-standard.md) §6.2, §3.2 |
| #320 1 start step and parallel reference | [326-standard](326-standard.md) §3.1, §7.1 |
| #320 2 the plan orders the merge | [326-standard](326-standard.md) §7.2 |
| #321 1 the Done item | [326-standard](326-standard.md) §1 |
| #322 1 the protocol rule | [326-standard](326-standard.md) §2.1 |
| #322 2 commit examples | [326-standard](326-standard.md) §2.1; §3, *Role files of other roles* |
| #322 3 its pins | §4 row 6 |
| #323 1 the rebase rule | [326-standard](326-standard.md) §6.3, §8.1, §3.2 |
| #323 2 the clash on stderr, exit unchanged | [326-standard](326-standard.md) §8.2 |
| #323 3 success output unchanged | [326-standard](326-standard.md) §8.2 |
| every ticket: version, changelog, `bash tests/run.sh` | §1, §2, §4 |

## 8. Equality checks in this slice (the stamped fields)

- `ci-steps.sh` output before and after, for a workflow with no working directory: no field stamped per call.
- `merge-train.sh` output on success before and after: the worktree path (a scratch path per run) and the approval time (pinned by `--approved`); the checks compare chosen lines, never the whole output with a path in it.
- `integrator.sh` same board, same plan: `now` is pinned by the snapshot; nothing else is stamped.
