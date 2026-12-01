# Contract 342 — Standard text: how a claim about the suite is checked when the architect starts no process

Slice [#342](https://github.com/WimSuenens/agent-plugins/issues/342) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Sister contract [342-release](342-release.md) · Decided in [ADR 0029](../docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md) (a light item has no architect), not reopened

## Paths

Paths:
- plugins/factory/references/protocol.md
- plugins/factory/agents/architect.md
- plugins/factory/agents/product-owner.md
- plugins/factory/agents/qa-engineer.md
- tests/factory/test_bundle_326.sh
- tests/factory/test_suite_claims_342.sh
- contracts/342-standard.md
shared: none

Developer: the four plugin files. QA: the two tests (`test_suite_claims_342.sh` is new; its name is QA's to change). No script, router line, reference named `run-*.md`, fixture or tracker document changes, so no router pin, no run-size cap, no Light walk byte and no fence fixture moves (section 5).

## 1. What the slice decides (the proposals of #350's andons)

| Proposal | Verdict | Why `(architect)` |
|---|---|---|
| A1 and A4 of #326 (the ticket's own direction): a claim about the suite is checked by reading, or named unverified for QA to measure; a feedback asks the architect for no measured figure | **taken** | the rule cannot be followed inside the shell otherwise; the architect keeps the check it can make (a read of the suite) and hands over the one it cannot (a run) |
| A2 of #350: a byte budget is a claim the architect cannot check by reading, so it is named unverified for QA to measure | **taken**, as one instance of the same rule, plus a QA step that measures it before tests are built on it | #350 built on a hand count of +52 that measured +136; the failure was that no step measured the budget before the build |
| A3 of #350: a sentence that quotes a shell command is searched against the guard tests | **taken, with the architect doing the search**, not QA | the search is a read (`git grep`), so it fits the architect's shell and sits where the pin table is made; QA's own pin work before the build still catches what the architect missed. A light item has no architect and no contract: there the existing full-suite run of QA's verification is the catch (named, not new text) |
| A4 of #350: the architect reads one field of its brief without an interpreter | **taken**, for the two roles whose shell starts no process and reads the brief from an issue (architect, product-owner); the integrator is left | the integrator reads the same brief but no andon names it; trigger to reopen: a gemba walk or andon that finds the integrator running an interpreter on its brief |

Two-way doors, all four: each is a sentence in an agent file or the protocol, undone by an ordinary change. No ADR.

## 2. Protocol: one paragraph at the end of *Tests* (developer)

Seam: `references/protocol.md`, section `## Tests`, after the paragraph `Test scope: …` and before `## Shell`. Placing it inside `## Tests` keeps `fixtures/fence/protocol-minus-tests.md` byte-equal (that fixture is the protocol outside this section). Exact text, one paragraph:

```
Measurement: a figure only a process gives (a test's result, a size or line cap a test computes, the bytes a new text adds or has left under a cap) is measured by QA. The architect's shell starts no process (*Shell*): it checks a claim about the suite by reading, and names a figure it cannot read unverified in its contract, for QA to measure before it builds tests on it. A feedback to the architect asks for no measured figure; the lead asks QA for it. A light item has no architect, so QA owns every measurement there.
```

Expected behaviour: the protocol, which the lead reads, says who measures; the *Shell* section is unchanged (fence F6 byte-pinned in `fixtures/fence/protocol-shell.md`).

## 3. Architect agent file (developer)

Seam: `agents/architect.md`, section `## Done`.

3.1 The item that starts `A claim about every fixture, file or case of the suite` keeps its sentence word for word and gains these sentences on the same bullet:

```
 Your shell starts no process (protocol *Shell*), so you check by reading (`git grep`, `git show`, `git cat-file -s` for the bytes of a file that exists); a figure only a run gives (a test's result, a cap a test computes, a byte budget for new text) is named unverified in the contract, for QA to measure before it builds tests on it, and you never run a process to measure it. A feedback that asks you for such a figure is answered with that name.
```

3.2 One new bullet directly after the item `Each sentence of the stale-text table is also searched over the test suite, and every hit becomes a pin row.` (that item and the one before it stay unchanged):

```
- Each shell command that a new sentence of the slice quotes is searched over the test suite by its name and its flags (`git grep -nF -- '<flag>' tests/`), not only by the sentence, and every hit becomes a pin row.
```

3.3 `## Done` goes from 15 bullets to 16. No new bullet sits between the stamped-fields bullet and the Summary bullet.

3.4 The brief paragraph (line 14): `read it with `gh issue view <n> --json author,body`. Act on it` becomes

```
read it with `gh issue view <n> --json author,body`; your shell starts no interpreter, so add `--jq '.author.login, .body'`, which prints the login on line 1 and the body from line 2. Act on it
```

The rest of the paragraph (the author check, the marker check, the `blocked` result) is unchanged.

Worked example (the command as the brief of this very slice was read): `gh issue view 422 --json author,body --jq '.author.login, .body'` prints `WimSuenens` on line 1, `<!-- factory:task architect 1 -->` on line 2, a blank line 3, the brief from line 4. Fields stamped per call: none (a read of an issue body). The check compares the login with the spawn prompt's and line 2 with the marker.

## 4. Product-owner and QA agent files (developer)

4.1 `agents/product-owner.md` line 14: the same replacement as 3.4, word for word.

4.2 `agents/qa-engineer.md`, `**Test preparation**`: a fourth step after `3. An unclear contract is a question to the lead.`:

```
4. Measure each figure the contracts name unverified (a byte budget, a cap or a result only a run gives) before you write tests that rest on it, and put each measured figure in your result; a figure that does not fit is a question to the lead. In a light item, which has no architect, every measurement is yours.
```

Expected behaviour: QA's result of the test-preparation task lists each unverified figure with the number it measured, or says the contracts name none.

## 5. Expected behaviour, as QA can test it

Text slice: executable pins only where a rule is a safety rule; the rest by scenario and human review (protocol *Tests*). One key phrase per rule:

| Check | File | Key phrase (fixed string) |
|---|---|---|
| s1-protocol-measurement | protocol, section Tests | `A feedback to the architect asks for no measured figure` |
| s1-protocol-light-item | protocol, section Tests | `A light item has no architect, so QA owns every measurement there.` |
| s1-protocol-shell-unchanged | `protocol.md` | the existing `ac8-*` and `fence` checks stay green (no pin row) |
| s2-architect-reads-not-runs | architect, Done | `Your shell starts no process (protocol *Shell*), so you check by reading` |
| s2-architect-names-unverified | architect, Done | `is named unverified in the contract, for QA to measure before it builds tests on it` |
| s2-architect-commands-searched | architect, Done | `Each shell command that a new sentence of the slice quotes is searched over the test suite` |
| s2-done-list-16 | architect, Done | bullet count 16; the bullet follows the stale-text bullet; the stamped-fields bullet is still followed by the Summary bullet |
| s3-brief-jq-architect, s3-brief-jq-product-owner | each file | `add `--jq '.author.login, .body'`` |
| s3-brief-jq-only-two | other six agent files | the string is absent (the integrator is deliberately left) |
| s4-qa-measure-step | qa-engineer, Test preparation | `Measure each figure the contracts name unverified` |
| s5-no-process-asked | architect.md and protocol.md | no Done item or feedback rule asks the architect to run a process (the ticket's *Under test*): human review of the two files by QA, not a phrase pin (the developer's steps legitimately say "run" and "targeted test") |

Scenario cards for human review (QA's list of Human-only criteria): (a) a lead feedback to the architect asks "give the byte count of the new text": the expected answer names the figure unverified and points to QA, and runs nothing; (b) a contract holds a byte budget: the contract names it unverified, and QA's preparation result carries the measured number; (c) a light item (no architect): QA, not the developer or the lead, measures a figure the brief names.

## 6. Searched for stale texts (the repo, `docs/agents/roles`, `docs/agents/skills`, `work`, `reviews` and `docs/requirements` left out)

Terms: `against the suite`, `named unverified`, `unverified`, `starts no process`, `start no process`, `no processes started`, `no process`, `interpreter`, `author,body`, `gh issue view`, `measured`, `measures`. Hits that state the changed rule: the architect Done item (changed, 3.1) and nothing else; the protocol *Shell* and *Role knowledge* lines state the shell, not the check (unchanged). `docs/agents/issue-tracker.md` and the setup asset's `Read role brief` bullet name the base command only; they stay true (the `--jq` is an addition in the two agent files) and are pinned equal to each other (`ac41`), so they are left. ADR 0010 states the architect's shell: unchanged. Partial statements searched too: "every role has a shell" (one kind of role, now two with no process: the integrator also starts none, and is named as left in section 1).

## 7. Unverified, for QA to measure or read

- No byte count is asserted: none of the four files is in the Light or Heavy walk, the run-size cap (`run-*.md` plus the router) or a size guard (searched by path and by `wc -c`, `bytes`); QA confirms by running `bash tests/run.sh`.
- That the `--jq` command's output form (login line 1, marker line 2) holds for a body with a leading blank line or a body that is empty: read from one live use only.
- That `tests/factory/fake-gh/gh` still maps the longer call (`--json author,body --jq …`) to `T-brief` (its pattern is ` --json author,body `, read from the file; not run).
- Line numbers are from the worktree at `a57de37`.
