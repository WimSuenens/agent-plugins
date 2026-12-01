# QA proof — 350: roles sized per item, a light item runs lean (ADR 0029)

Build verified: commit f11ebdb on `item/350`, the head of PR #409. It holds the architect's contracts and round-2 rework (bcb15ba to d99d820), QA's tests (966993a to 67752dd), the developer's build (bab7670 to 756ae32) and the docs-writer's texts (d36f73b, 4b48f96). The suite ran on 91b8937, which is f11ebdb plus QA's result file only, in a clean detached worktree. No other role ran in the item worktree during this task. Nothing ran in a live factory session: every plan, table, ledger, verdict and PR below is a fixture.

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

## P2 — scenario-transcript: walks through the text as the Lead and a role read it

Each walk follows the text from the router on, with the fixtures of P1 standing for the board. Each names the criteria it covers.

**Walk 1 (C1, C7).** A direct run holds one small ticket. Router step 5 says to take the role path and the test depth from the item's plan and names *Item band* among the sections to read in `run-roles.md`. `## Item band` there says every item is sized on its own at step 5 and sends the Lead to `references/item-band.md` before the first brief of every item. *Sizing an item* step 1 writes the item plan as a comment on the item's ticket, step 2 runs `plan-check.sh <plan> --table`, step 3 runs `plan-check.sh item <plan>`. With `fixtures/items350/light.md` it prints `item: light (band Light)` (P1, S1). The band comes from the item's own plan, not the run's; an item that gains tickets is sized again, and scales up only.

**Walk 2 (C2, C9).** The same item, but its estimate names `contracts/x.md`. The flow table's protected row fires, so the plan's role path names `security-reviewer` and `floor: protected` holds (*A light item*, first bullet; S2 with `factory-protected2.md`). A path the ownership table gives to docs-writer adds docs-writer (second bullet). Every other role is a recorded `skip.sh check` with the estimate standing in for contracts. QA and the runtime proof are on the path in every case, and `skip.sh` still refuses to skip QA (unchanged).

**Walk 3 (C3, C7, C8).** The light item's developer task. *File tasks* step 1: the Lead writes `work/350/NN-brief-developer.md` with the marker on line 1, scans it, commits it alone as `#<id> lead: brief developer 1`. Step 2: the spawn prompt names the file and the full sha. The developer's agent file now says that in a light item it reads the brief with `git show <commit>:<file>` and acts only when the commit subject starts with `#<id> lead: brief <role> <k>` and line 1 is its marker, else blocks with `Abnormality: 7 other`. Step 3: nothing is posted to the tracker and run-publish.md's steps do not run. A standard item (band Normal, `item: standard …`) does not read item-band.md's file-task part: the router's *Role tasks* (one sub-issue, one card) still governs it, and the protocol's *Messages* keeps the sub-issue as the rule with the light item as the stated exception.

**Walk 4 (C4, C7, C8, C9).** Step 8.1. The line before it says the gate takes `--plan <the item's plan>`, and item-band.md *The merge* says it always does. For the light item with everything passing the gate prints `gate 7: auto-merge` and the `auto-merge` bullet says no question is asked "and the item is light" (M1). For a normal item it prints `pause` with `reason: not a light item …` and the `pause` bullet now ends "or the item is not light", so the Lead posts the validation script in a needs-you comment and waits for the person's yes (M2, M7). A gate run without a plan pauses (M3, M8). A light item on a contract path pauses as always human (M4), and with security skipped it is blocked (M5). Every merge that is not `auto-merge` still waits for the person's yes (fence F1 narrows only).

**Walk 5 (C5).** The light item's ledger. *The ledger and the record*: the Tasks row is `f01` via `ledger.sh add-task --task f01` (accepted, not prefixed with `#`), Start and End read from the brief and result commits with the `git log` form given; kind 4's times file takes `f01<TAB><start><TAB><end>`. The record is the short record whatever the `measurement` line says; hansei.md says so too and counts feedback brief files for measure 3. The ledger stays per item.

**Walk 6 (C6, C10, C11, C12, C13).** ADR 0029 reads `status: accepted`; CONTEXT.md defines *File task*. Every plan, table, ledger and verdict of these walks is a fixture under `tests/factory/fixtures/items350/`, with the fake `gh` of the gate tests. The router's shared lines speak of items (step 4 `## 4. The next item`, the board's event rows for `item`), keeping the machine names (`slice-ready`, `--slice`) as deferred. A direct run's card gets `Kind` `item`; `board.sh` creates the option, setup step 8 asks the person to add it on an older board. The release is 3.17.0 with its changelog entry, fingerprints recomputed equal, README and reference updated, and every pin of 350-release section 4 green in the suite.
