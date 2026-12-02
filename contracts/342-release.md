# Contract 342 — Release 3.18.0: version, changelog, stale texts, pins and whole-file guards

Slice [#342](https://github.com/WimSuenens/agent-plugins/issues/342) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contract [342-standard](342-standard.md) · Follows the shape of [350-release](350-release.md)

## Paths

Paths:
- plugins/factory/.claude-plugin/plugin.json
- CHANGELOG.md
- README.md
- docs/factory/reference.md
- tests/factory/test_bundle_326.sh
- contracts/342-release.md
shared: plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md

`plugin.json` is the developer's (the `version` line only); `CHANGELOG.md`, `README.md` and `docs/factory/reference.md` the docs-writer's; the test QA's. Both shared files are the ones this repository's release hook resolves in the merge train. The slice's list is the union of this block and the one in [342-standard](342-standard.md).

## 1. Release class and version

Run #346 is frozen on factory 3.13.0, and `docs/agents/factory.md` says a run frozen before 3.14.0 merges per item whatever its `release:` line says, so this slice ships its own version, as #348 to #350 did. The lead's release-class answer, quoted from the brief (#422):

> `needs: minor bump (standard work), 3.17.0 -> 3.18.0`

- `plugin.json` `version`: `3.17.0` becomes **`3.18.0`**, a **minor** release: `references/protocol.md` and three agent files (`architect.md`, `product-owner.md`, `qa-engineer.md`) are standard work. No tooling changes (no script), so the tooling fingerprint stays and the standard fingerprint moves. No major: no record, ledger, marker or file layout changes.
- **The merge train.** At *Open PR* the hook's `check` passes with `3.18.0` on the branch; `prepare` raises it to the next minor when another item took `3.18.0` first, moving the heading `## factory <version> (#342)` and its `Release:` line; `tag` tags `factory-v<version>` after the merge.
- **Text that names the version.** Only the release files (`plugin.json`, the changelog entry, README line 199, the reference page, section 3). No standard text and no ADR names it.
- **Worked example.** After the merge, when no other item took the version first: `jq -r .version` of the plugin's `plugin.json` prints `3.18.0`; the first `## factory` heading of `CHANGELOG.md` is `## factory 3.18.0 (#342)`, its next line starts `` Release: `3.18.0`, a **minor** release ``; `test_slice6_text.sh` `version-is-the-newest-release` holds.
- **Fingerprint.** `standard` is recomputed with the plugin's fingerprint script after the last change of standard text (after QA's and security's pass and the last rework) and written in the entry's last line, never invented; `tooling` is recomputed too and written (it should equal 3.17.0's value; a difference is a finding).

## 2. The changelog entry (docs-writer)

`## factory 3.18.0 (#342)` above `## factory 3.17.0 (#350)`: a `Release:` line (`` `3.18.0` ``, a **minor** release, standard text changed, no migration, restart sessions), the two contracts ([342-standard](contracts/342-standard.md), [342-release](contracts/342-release.md)), then for the person who runs the factory:

- the architect checks a claim about the test suite by reading; a figure only a run gives (a test's result, a byte budget) is named unverified, and QA measures it before tests are built on it;
- a feedback to the architect asks for no measured figure; in a light item, which has no architect, QA owns every measurement;
- a sentence that quotes a shell command is searched over the tests by the command and its flags, not only by the sentence;
- the architect and the product-owner read their brief with `--jq`, since their shell starts no interpreter;

then **Tests**, **Old texts confirmed, not changed** (section 3's second list), **Unverified** (what only a live run shows: whether the architects and QA follow the new split, and whether a light item's QA measures what a brief names), and the fingerprints line.

## 3. Every text that states a changed rule (the stale-text table)

**Search terms**, run as `git grep -nIiF` over the worktree with `docs/agents/roles`, `docs/agents/skills`, `work`, `reviews`, `docs/requirements`, `contracts` and `CHANGELOG.md` left out, then each changed sentence's distinctive phrase over `tests/` alone: `against the suite`, `named unverified`, `unverified`, `starts no process`, `start no process`, `no processes started`, `interpreter`, `author,body`, `gh issue view`, `--jq`, `measured`, `A claim about every fixture`, `stale-text table is also searched`, `has a shell`, `3.17.0`, `3.17`, `is the newest`, `Forty-eight`, `release 3.17.0`. Changed figures: the version (digits `3.17.0` to `3.18.0`), the reference page's contract count (`Forty-eight`, word form, rising by two to `Fifty`; searched as the digit `48` beside `contracts` too) and the architect's Done count (15 to 16, digit and word `fifteen`: only `test_bundle_326.sh` holds it). Partial statements searched: "architect and product-owner" start no process (the integrator starts none either; section 1 of 342-standard); "the brief is read with `gh issue view <n> --json author,body`" (now with `--jq` in two of eight files).

| # | Text now (where) | Changed to | Role |
|---|---|---|---|
| T1 | `architect.md` Done: `A claim about every fixture, file or case of the suite is checked against the suite before hand-back, or named unverified in the contract.` | the same sentence plus the added sentences of [342-standard](342-standard.md) 3.1 | developer |
| T2 | `architect.md` Done (no text about quoted commands) | the new bullet of 342-standard 3.2 | developer |
| T3 | brief paragraph of `architect.md` (line 14) and `product-owner.md` (line 14) | 342-standard 3.4 and 4.1 | developer |
| T4 | `qa-engineer.md` Test preparation (three steps) | the fourth step of 342-standard 4.2 | developer |
| T5 | `protocol.md` `## Tests` (no rule on who measures) | the paragraph of 342-standard 2 | developer |
| T6 | `plugin.json` `"version": "3.17.0"` | `"version": "3.18.0"` | developer |
| T7 | `README.md` line 199: `3.17.0` is the newest | `3.17.0` listed like the others, and `3.18.0` (the architect checks by reading, QA measures; a minor release, no migration) is the newest | docs-writer |
| T8 | `docs/factory/reference.md` line 1 `(release 3.17.0)`; line 9 `Forty-eight contracts: …` | `(release 3.18.0)`; `Fifty`, and `, and two from 3.18.0 (`342-*`, …)` in the page's form | docs-writer |
| T9 | `docs/factory/reference.md`: no entry for the 342 contracts | two entries after 350-release, in the page's form | docs-writer |
| T10 | `CHANGELOG.md` | the entry of section 2 | docs-writer |

**Old texts confirmed, not changed:**

| Text (where) | Why it stays |
|---|---|
| `protocol.md` *Shell* (architect and product-owner bullet), `fixtures/fence/protocol-shell.md`, ADR 0010 | the shell is the premise; this slice fits the Done list to it (fence F6) |
| `docs/agents/issue-tracker.md` and the setup asset's `Read role brief` bullet | still true (base command); `ac41` keeps them equal to each other, and nothing here needs them to say `--jq` |
| the router's spawn prompt (`read your brief … with `gh issue view <n> --json author,body``), pinned word for word by `ac9-run-spawn-prompt-number` | the lead's prompt names the base command; the agent file adds the `--jq` |
| the five other agent files' brief paragraph (developer, qa-engineer, security-reviewer, docs-writer, devops) and the integrator's | those roles have an interpreter, or no andon names it (342-standard 1) |
| ADR 0029 | unchanged; it decides the light item without an architect, which the new protocol paragraph only restates |
| changelog entries of 1.x to 3.17.0, earlier contracts | records of their time |

## 4. The pin table (every check that pins a sentence the slice changes)

Each sentence of section 3 was cut to its distinctive phrase and searched with `git grep -nF` over `tests/`. Every hit, QA owns each row.

| # | Test | Check | Text now | Text after |
|---|---|---|---|---|
| 1 | `tests/factory/test_bundle_326.sh:74` | `a-done-list-has-15-items` (counts `^- ` lines of the Done list; the comment says "12 today, plus three") | 15 | 16 (rename the check; update the comment) |

Searched and **not** moving, each with its reason:
- `test_architect_done_306.sh` `a306-claim-over-the-suite-checked` (`grep -F` of the old sentence in the Done list: it stays a substring of the extended bullet); `a307-stale-sentences-searched-in-tests`, `a307-own-item`, `a307-follows-the-search-item` (the stale-text bullet and the bullet before it are untouched; `a307-own-item` compares the whole line of that bullet); `a308-*`, `terms-*` (untouched bullets).
- `test_bundle_326.sh` `a313`, `a314`, `a321` (whole-line `once` and `nextline` checks: the new bullet sits after the stale-text bullet, far from the network-operations, lockfile, stamped-fields and Summary bullets).
- `test_role_tasks.sh:397-400` `ac16-agent-*-reads-brief-from-issue`, `-checks-author`, `-checks-marker`, `-blocked-on-mismatch` (substrings that stay: `gh issue view <n> --json author,body`, `Act on it only when …`); `test_role_tasks.sh:294` `ac9-run-spawn-prompt-number` and `:295` `t-brief-ops-bullet` (router and tracker text, untouched).
- `test_round2_64.sh:174` `r2-protocol-or-agents-do-not-copy-the-old-read` (counts `--json body --jq .body` in the agents: the new form is `--json author,body --jq '…'`, so the count stays 0); `:80` `r2-name-only-only-the-intended-forms` (no `--name-only` in the new text); `test_bundle_326.sh:192` `a322-no-plain-commit-example-in-agents` (no `git commit` in the new text).
- `test_ownership_tdd.sh` `ac8-protocol-minus-tests-section-is-baseline` and the `fence` checks (the insertion is inside `## Tests`); `ac1-*`, `ac2-protocol-*`, `ac3-protocol-*`, `ac4-no-added-line-makes-qa-or-security-optional-*` (the new text holds no `optional`), `ac6-protocol-does-not-let-developer-create-tests-in-tests` (no `developer` in it), `ac9-no-file-lets-developer-edit-tests-*` (the same).
- `test_ownership_tdd.sh` `ac2-qa-*` and `ac3-qa-*` (regexes over the QA file that the fourth step does not disturb); `test_bundle_b_text.sh` `b249-qa-*`, `b242-rule-not-copied-into-agents` (the Summary rule is not copied).
- The checks that scan every agent file: `test_skill_fences.sh` (no code fence added; the new text uses inline code only), `test_work_content_231.sh:258` (no `post-file.sh` or `stage-publish.sh`), `test_standard_text.sh:482` (no home path), `test_release_split.sh` word guard (the new text holds none of `plugins/factory`, `plugin.json`, `CHANGELOG.md`, `factory-v`, `check-bump`, `release-class`), `test_role_knowledge.sh:119` `one-agent-per-role` (still 8 files), `test_fingerprint.sh` (computes over the files, no fixed value).
- Soft pins (`if grep … then ck else skip`) on these sentences: none found.
- **Quoted commands** (A3 of #350, searched by name and flag over `tests/`): `git grep`, `git show`, `git cat-file -s` (guards only on tests' own use and on `git show --name-only` in `plugins/`, which the new text avoids), `gh issue view` and `--jq` (`test_round2_64.sh:174` above; the other `--jq` hits in `test_andon_text.sh:228`, `test_baseline_a3.sh:63, 268`, `test_baseline_replay.sh:14`, `test_lean_rules.sh:60`, `test_standard_text.sh:302` read the tracker template and the andon text, not an agent file).

## 5. Whole-file guards of the files the slice changes (found by path and name)

| File | Guards of its whole content |
|---|---|
| `protocol.md` | the fence checks of `test_ownership_tdd.sh` (`fence`, `ac8-*`: the fenced section, *Processes and ports*, *Shared resources*, *Doors* byte-equal and the protocol outside `## Tests` equal to `fixtures/fence/protocol-minus-tests.md`); `test_fingerprint.sh` and `test_check_bump.sh` (the file is standard work); no size or line cap |
| `architect.md` | `test_bundle_326.sh` (Done count, `once` and `nextline` order checks), `test_architect_done_306.sh`, `test_fingerprint.sh`, `test_skill_fences.sh`, `test_role_knowledge.sh`; no size or line cap |
| `product-owner.md` | `test_role_tasks.sh` `ac16-*` (loop over every agent file), `test_skill_fences.sh`, `test_fingerprint.sh`; no size or line cap |
| `qa-engineer.md` | `test_bundle_326.sh` (`a317-*`, the `paths.sh` command), `test_ownership_tdd.sh` `ac1-*`, `ac2-*`, `ac3-*`, `ac7-*` (`kept` lines), `test_fingerprint.sh:72-73` (a same-length mutation, no fixed size), `test_skill_fences.sh`; no size or line cap |

None of the four files is in the Light or Heavy walk, or in the run-size cap (which sums the router and `references/run-*.md` only: 164,802 of 165,000 bytes at `a57de37`, read with `git cat-file -s`, hand-added), so the slice adds no byte to a measured budget.

## 6. Unverified, for QA

- The run-size cap figure above and the walks' margins are a hand sum of `git cat-file -s`; the slice adds nothing to them, so QA only confirms with `bash tests/run.sh` that they hold.
- Every "not moving" row of section 4 is derived by reading the check against the new text, not run.
- Line numbers are from the worktree at `a57de37`.
