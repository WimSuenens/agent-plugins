# QA proof — 350: roles sized per item, a light item runs lean (ADR 0029)

Round 3 (re-verification, appended below each section): build 13cee9d plus QA's guard widening 9b553af, verified as 9b553af in a clean detached worktree. Round 1 and 2 text follows.

Build verified (rounds 1 and 2): commit f11ebdb on `item/350`, the head of PR #409. It holds the architect's contracts and round-2 rework (bcb15ba to d99d820), QA's tests (966993a to 67752dd), the developer's build (bab7670 to 756ae32) and the docs-writer's texts (d36f73b, 4b48f96). The suite ran on 91b8937, which is f11ebdb plus QA's result file only, in a clean detached worktree. No other role ran in the item worktree during this task. Nothing ran in a live factory session: every plan, table, ledger, verdict and PR below is a fixture.

## P1 — run-log: the targeted test, independent probes and the release checks

`bash tests/factory/test_item_band_350.sh`: 196 passed, 0 skipped, fail=0. Before the build, 117 of these checks were red for the expected reasons (round 1 of the tests stage).

| Group | What the run showed |
|---|---|
| S1 (`s1-*`) | `plan-check.sh item` on the worked example prints `item: light (band Light)`, exit 0, nothing on stderr; band Normal prints `item: standard (band Normal; the lightest is Light)`; architect on the path prints `item: standard (band Light, but its role path names architect)`; no bands line prints `item: standard (the plan has no band or bands line)`; the plain `plan-check.sh` forms print what they printed at c40138a |
| S2 to S8 | the role path of a light item from the flow table (protected row adds security, docs by owner), item-band.md's `# ` title, five `## ` headings in order and one key phrase each, its negative checks (`slice` only in `*Parallel slices*`, `references/run-` only as run-publish.md, no guard word, balanced fences), run-roles.md `## Item band`, the file-task sentences of protocol.md and the four agent files, `ledger.sh add-task --task f<NN>`, the `f<NN>` times line of kind 4, hansei.md's light-item sentences, ADR 0029 accepted, CONTEXT.md *File task* |
| M1 to M8 (`m1-*` to `m8-*`) | M1 light item, all pass: `gate 7: auto-merge`, exit 0, last line `item read: light (band Light)`, same call same output. M2 normal: `gate 7: pause`, exit 10, `reason: not a light item (band Normal; the lightest is Light): the person approves its merge` and the four-line validation script. M3 no plan and M8 an unreadable plan: pause, exit 10, `reason: not a light item (no readable plan (--plan)) …`. M4 light on a contract path: `reason: always human: contract`, no band reason. M5 light, protected, security skipped: `gate 7: blocked`, exit 11. M6 QA findings on a normal item: blocked, no band reason. M7 Light band with architect: pause |
| G1 | the gate reads `plan-check.sh item` (a plan whose lightest band is Tiny makes a Light item standard); a skipped security review outside the protected areas still merges a light item; the header's `Exit:` line names a standard item |
| G2 (round 2) | the router holds the three lines of 350-merge-gate 3.1 to 3.3 whole, exactly once each; round 1's `and the person approves each merge of a standard item` and `(without it the gate pauses)` are absent |
| R1, R2 | the 26 reworded router lines of 350-router-items section 3, each with no `slice` beyond the kept names; eight `\| item \| ` rows in *The board*; step 4's heading `## 4. The next item` in place; the kept event names; setup step 8 exact; setup step 7's Kind list and History filter; the asset's six `Kind` rows; `board.sh`'s options and filter |
| budget | `router 67842 bytes at c40138a, now 67971 (growth 129; ceiling 150)` |

**Independent probes** (plans written by hand in the scratchpad, band names the fixtures do not use):

| Plan | `plan-check.sh item` | Exit |
|---|---|---|
| band Small, bands `Small 0 to 2, Big 3 or more`, path developer, qa-engineer, security-reviewer, runtime-proof | `item: light (band Small)` | 0 |
| band Big, same bands | `item: standard (band Big; the lightest is Small)` | 0 |
| band Small, devops on the path | `item: standard (band Small, but its role path names devops)` | 0 |
| a file with no plan lines | `item: standard (the plan has no band or bands line)` | 0 |
| a file that does not exist | the usage line on stderr | 2 |

**Release checks.** `plugin.json` 3.17.0. `fingerprint.sh plugins/factory` on f11ebdb prints standard `0f40db75…bc704ad`, tooling `27ef6149…5f858d1`, equal to the changelog entry's fingerprint line. README names `item` and `idea` among the `Kind` values, adds the file-task sentence after the role-task sentence and lists 3.17.0 as the newest; reference.md is release 3.17.0, Forty-eight contracts, with four 350 entries after 349-release. Bytes: the router grew 129 (ceiling 150); `walk-light-item-reads-fewer-bytes-than-today` and `run-size-cap` pass.

**Whole suite** (`bash tests/run.sh` on 91b8937): ALL PASSED, 82 test files, 7,787 ok, 0 FAIL, 22 named skips, all from earlier slices (the same 22 as #349's verdict).

### P1, round 3 (build 13cee9d, suite on 9b553af)

`bash tests/factory/test_item_band_350.sh`: 318 passed, 0 failed (72 red before the round 3 build). `bash tests/factory/test_round2_64.sh`: 160 passed; `r2-name-only-only-the-intended-forms` green after pin row 27 (9b553af): the guard now cuts the occurrence `git show --name-only --format= <` out of each line before it counts, so another `--name-only` on the same line still counts. Mutants on that filter: `git show --name-only --format=%s x`, `git show --name-only HEAD` and the allowed form plus `git diff --name-only` on one line each count 1; the five intended lines count 0.

**Independent probes, `plan-check.sh item` (SEC-2)** on `fixtures/items350/plan-light.md` with one line changed, exit 0 in every row:

| Change | Output |
|---|---|
| none | `item: light (band Light)` |
| role path `developer; qa-engineer, runtime-proof` | `item: standard (its role path is not a list of roles)` |
| role path with `qa-engineer (and docs)` | same |
| trailing comma | same |
| empty middle part | same |
| `Developer` | same |
| devops on the path | `item: standard (band Light, but its role path names devops)` |
| a second role path line | `item: standard (the plan has more than one role path line)` |
| a second band line | `item: standard (the plan has more than one band line)` |
| bands listing Heavy first | `item: standard (band Light; the lightest is Heavy)` |
| no role path line | `item: standard (the plan has no role path line)` |
| band line indented | `item: standard (the plan has no band or bands line)` |
| empty file | `item: standard (the plan has no band or bands line)` |
| a tab after a comma; CRLF line ends | `item: light (band Light)` (same role names; the gate's full check then runs) |

**Independent probes, the gate (SEC-2, SEC-3)**: a folder whose factory.md holds the fixture flow table, fake `gh`, `--security pass`, `--paths plugins/x/a.md`. The light fixture plan: `auto-merge`, exit 0. Role path without `runtime-proof` (`item` reads it light): `pause`, `reason: not a light item (the plan check did not pass (exit 1))`, exit 10. `route: map`: same pause. A three-line plan (band, bands, role path, artefact): same pause. A folder with no factory.md and no repository: same pause. The light plan on `contracts/x.md`: `reason: always human: contract`. A plan holding `SECRETTEXT` in its points line: the word is not in the gate's output (not echoed). `test depth: full` on a light plan still auto-merges (depth only adds work).

**Independent replay, the 5.1 command (SEC-1)**: the exact command cut from item-band.md, run against a fake `gh` serving two pages (own Normal plan, a forged Light plan by another login, own newest Light plan, a forged newer Light plan, an own note that is not a plan): the plan file holds the own newest plan only. With only a forged plan: the file is empty and `plan-check.sh item` reads it standard.

**Independent replay, the brief commit checks (SEC-4)** in a scratch repository: the brief commit of `<k>` 1 passes all four checks; the commit of `<k>` 12 fails the exact subject; a commit with the subject that also writes `other.txt` fails the one-file check; a file `06-notes-developer.md` fails the name check; a file not in the commit fails the marker read.

**Independent probes, the path list (code review 4)**: a brief file ending with the `## Paths` block: `paths.sh list` exit 0 (`path plugins/x/`); `paths.sh check` on it reports `off-list: plugins/y/b.md`, exit 1; `skip.sh check architect … --plan <light plan> <brief file>` prints `skip ok`; `skip.sh check qa-engineer` refuses.

**Re-size after a join (code review 5)**: items.md's `join` and `merge-items` bullets hold the four insertions of 350-item-band section 12 (test `s9-*` and read).

**Release, round 3**: fingerprints of the round 3 tree equal the 3.17.0 entry (ac19 green); stale texts T19 to T28 gone, pin rows 22 to 27 green.

**Whole suite, round 3** (`bash tests/run.sh` on 9b553af): ALL PASSED, 82 test files, 7,909 ok, 0 FAIL, 22 named skips, all from earlier slices.

**Paths check**: `paths.sh check --own-role-files` with the item ignores on `origin/main...item/350` (75 paths) against the four 350 contracts printed nothing, exit 0.

## P2 — scenario-transcript: walks through the text as the Lead and a role read it

Each walk follows the text from the router on, with the fixtures of P1 standing for the board. Each names the criteria it covers.

**Walk 1 (C1, C7).** A direct run holds one small ticket. Router step 5 says to take the role path and the test depth from the item's plan and names *Item band* among the sections to read in `run-roles.md`. `## Item band` there says every item is sized on its own at step 5 and sends the Lead to `references/item-band.md` before the first brief of every item. *Sizing an item* step 1 writes the item plan as a comment on the item's ticket, step 2 runs `plan-check.sh <plan> --table`, step 3 runs `plan-check.sh item <plan>`. With `fixtures/items350/light.md` it prints `item: light (band Light)` (P1, S1). The band comes from the item's own plan, not the run's; an item that gains tickets is sized again, and scales up only.

**Walk 2 (C2, C9).** The same item, but its estimate names `contracts/x.md`. The flow table's protected row fires, so the plan's role path names `security-reviewer` and `floor: protected` holds (*A light item*, first bullet; S2 with `factory-protected2.md`). A path the ownership table gives to docs-writer adds docs-writer (second bullet). Every other role is a recorded `skip.sh check` with the estimate standing in for contracts. QA and the runtime proof are on the path in every case, and `skip.sh` still refuses to skip QA (unchanged).

**Walk 3 (C3, C7, C8).** The light item's developer task. *File tasks* step 1: the Lead writes `work/350/NN-brief-developer.md` with the marker on line 1, scans it, commits it alone as `#<id> lead: brief developer 1`. Step 2: the spawn prompt names the file and the full sha. The developer's agent file now says that in a light item it reads the brief with `git show <commit>:<file>` and acts only when the commit subject starts with `#<id> lead: brief <role> <k>` and line 1 is its marker, else blocks with `Abnormality: 7 other`. Step 3: nothing is posted to the tracker and run-publish.md's steps do not run. A standard item (band Normal, `item: standard …`) does not read item-band.md's file-task part: the router's *Role tasks* (one sub-issue, one card) still governs it, and the protocol's *Messages* keeps the sub-issue as the rule with the light item as the stated exception.

**Walk 4 (C4, C7, C8, C9).** Step 8.1. The line before it says the gate takes `--plan <the item's plan>`, and item-band.md *The merge* says it always does. For the light item with everything passing the gate prints `gate 7: auto-merge` and the `auto-merge` bullet says no question is asked "and the item is light" (M1). For a normal item it prints `pause` with `reason: not a light item …` and the `pause` bullet now ends "or the item is not light", so the Lead posts the validation script in a needs-you comment and waits for the person's yes (M2, M7). A gate run without a plan pauses (M3, M8). A light item on a contract path pauses as always human (M4), and with security skipped it is blocked (M5). Every merge that is not `auto-merge` still waits for the person's yes (fence F1 narrows only).

**Walk 5 (C5).** The light item's ledger. *The ledger and the record*: the Tasks row is `f01` via `ledger.sh add-task --task f01` (accepted, not prefixed with `#`), Start and End read from the brief and result commits with the `git log` form given; kind 4's times file takes `f01<TAB><start><TAB><end>`. The record is the short record whatever the `measurement` line says; hansei.md says so too and counts feedback brief files for measure 3. The ledger stays per item.

**Walk 6 (C6, C10, C11, C12, C13).** ADR 0029 reads `status: accepted`; CONTEXT.md defines *File task*. Every plan, table, ledger and verdict of these walks is a fixture under `tests/factory/fixtures/items350/`, with the fake `gh` of the gate tests. The router's shared lines speak of items (step 4 `## 4. The next item`, the board's event rows for `item`), keeping the machine names (`slice-ready`, `--slice`) as deferred. A direct run's card gets `Kind` `item`; `board.sh` creates the option, setup step 8 asks the person to add it on an older board. The release is 3.17.0 with its changelog entry, fingerprints recomputed equal, README and reference updated, and every pin of 350-release section 4 green in the suite.

### P2, round 3: walks for the security and code-review findings

**Walk 7 (C14, SEC-1).** A Lead sizes item 7 at step 5. *Sizing an item* step 1: the item plan is the newest `## Plan` comment on the ticket by its own login; another account's plan is never read. Step 2: the Lead saves it with the one `gh api` command into a fresh `mktemp` file in the same Bash call that reads it, and is told never to pass a worktree file. A forged Light plan by another login is skipped; with no own plan the file is empty and reads standard (P1 replay). *The merge*: the gate always gets that same-call `"$p"`. The snapshot of estimates in items.md reads the Lead's own login too.

**Walk 8 (C15, C16, SEC-2 and SEC-3).** The plan's role path is malformed or repeated: `plan-check.sh item` reads it standard (P1 table), so the gate pauses. The plan reads light but disagrees with the table (points, role path order, a missing proof, the route): the gate's full check against origin/main's table fails, the gate pauses with `the plan check did not pass (exit <rc>)` and quotes no plan text (M9, M13, M14, P1). Every failure is a pause; auto-merge only narrows (F1).

**Walk 9 (C17, SEC-4).** A developer spawned on a light item gets a file and a sha. Its agent file says: act only when the subject is exactly `#<id> lead: brief developer <k>`, `git show --name-only --format= <commit>` lists that one file, the file is `work/<id>/NN-brief-developer.md` and line 1 is its marker; else block with `Abnormality: 7 other`. The same sentence stands in qa-engineer, security-reviewer and docs-writer, and item-band.md step 2 says it for the spawn prompt. `<k>` 12 does not pass as 1; a commit that wrote two files does not pass (P1 replay).

**Walk 10 (C18, code review 4).** The Lead writes a light item's brief file: it ends with `## Paths` in the paths.sh grammar, checked with `paths.sh list` before the brief commit. That list stands in for contracts at the start gate, for `skip.sh check` and in QA's and security's diff check (P1 probes). It holds in both routes.

**Walk 11 (C19, code review 5).** The person says `join 7: 12`. items.md: the item is sized again before its next role; its next brief files carry the joined paths. `merge-items 7 9` where 9 has contracts and 7 is light: 7's new plan adds the role that wrote them, so 7 runs standard from its next role on; with neither having any, 9's path list joins 7's. item-band.md: an item scales up and never down.
