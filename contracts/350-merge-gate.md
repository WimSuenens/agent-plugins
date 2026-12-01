# Contract 350 — A light item merges on the gate; a standard item waits for the person

Slice [#350](https://github.com/WimSuenens/agent-plugins/issues/350) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0029](../docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md) decision 4 · Sister contracts [350-item-band](350-item-band.md) (the light-item rule, `plan-check.sh item`), [350-router-items](350-router-items.md) and [350-release](350-release.md)

## Paths

Paths:
- plugins/factory/scripts/merge-gate.sh
- plugins/factory/skills/run/SKILL.md
- plugins/factory/references/run-roles.md
- tests/factory/test_item_band_350.sh
- tests/factory/fixtures/items350/
- contracts/350-merge-gate.md
shared: none

The plugin files are the developer's; the test and fixtures QA's; this contract the architect's.

## 1. Seams

| Seam | Where | What QA observes |
|---|---|---|
| G1 the band decision | `merge-gate.sh check <pr> … [--plan <plan file>]` with a fake `gh` (the form of `test_merge_gate.sh`) | the first line, the `reason:` and `item read:` lines, the validation script, the exit code (section 2) |
| G2 the router's step 8.1 and the line before it | `skills/run/SKILL.md` | the exact lines of section 3 |
| G3 the roles reference's gate sentence | `references/run-roles.md`, *Proof per artefact kind* | the exact sentence of section 4 |

## 2. `merge-gate.sh`: how it tells a light item from a standard one (G1)

**The rule.** The gate runs `plan-check.sh item <plan file>` on the file passed with `--plan` (the item's plan, [350-item-band](350-item-band.md) section 2). The item is light exactly when that command exits 0 and its line starts `item: light`. Without `--plan`, with a plan file that is not readable, or when the command exits non-zero, the item is not light, and the reason reads `no readable plan (--plan)`. One definition: the gate holds no band rule of its own.

**The full check (round 3, security SEC-2 and SEC-3).** When `plan-check.sh item` prints `item: light (…)`, the gate also runs the full plan check, `plan-check.sh <plan file> --table <table>` (no `--release`), where `<table>` is `docs/agents/factory.md` as `origin/main` holds it, read the way the gate already reads it for the `ci:` line and for `proof-kind.sh` (`git show origin/main:docs/agents/factory.md`; the working tree's copy only where there is no `origin/main`). When that check exits non-zero, the item is not light, and `<why>` is `the plan check did not pass (exit <rc>)`, `<rc>` its exit code; the check's own stdout is not echoed (it can quote plan text). So a light item's points, band, bands, triggers, route and role path must agree with the project's table on main, and a role path that is not a list of roles in canonical order pauses. The check runs only for a plan `item` reads light, so the standard reasons of M2, M3, M7 and M8 keep their text; the set of items that pause is the same as with the full check first (pause unless both pass). If the table cannot be read through a process substitution twice (`plan-check.sh` hands it on to `flow-size.sh`), the developer saves it to a temporary file removed on exit; that is the developer's choice, and the outputs below do not change.

The plan file passed with `--plan` is the one the Lead saves in the same Bash call, by the command of [350-item-band](350-item-band.md) section 5.1 (the newest `## Plan` comment by the Lead's own login): the gate cannot tell who wrote the file, so the command is the guard, and an empty file pauses. The existing light-verdict check (`Scope: light`) keeps its own messages and outcomes unchanged; the developer may make it read the same command as long as those messages stay byte for byte.

**The order of the outcomes** (the existing two come first, unchanged):

1. Any block reason → `blocked`, exit 11, as today. Not being light adds no `reason:` line and no `also needs the person` part to a blocked outcome.
2. Any always-human area (touch or path) → `pause`, exit 10, as today, byte for byte (its `reason: always human: …` line and its validation script).
3. **New.** Not light → `pause`, exit 10:
   ```
   gate <pr>: pause
   <the info lines as today: checks read, ci, artefact kind, verdict read, verdict scope>
   reason: not a light item (<why>): the person approves its merge
   validation script:
   1. Open the PR and read its description and the proof in it.
   2. Check the change is what you want, and that nothing else changed.
   3. Try the changed behaviour yourself the way the proof shows it, and compare what you see.
   4. Answer yes to merge and clean up, or tell the factory what to change.
   ```
   `<why>` is the text inside the parentheses of the `plan-check.sh item` line (`band Normal; the lightest is Light`), `no readable plan (--plan)`, or, for a plan `item` reads light, `the plan check did not pass (exit <rc>)`.
4. Otherwise → `auto-merge`, exit 0, as today, with one more info line `item read: light (band <band>)` directly before the exit (after every other info line).

**Worked examples.** A fake `gh` that answers `pr view` with a body `## Proof` plus a fenced log block and one check `ci` `SUCCESS`; a QA verdict file `qa.md` of kind `cli` (`Verdict: pass`, `Scope: standard`, one criterion `- AC-1: pass | check: x | proof: P1`, `## Proof` `- P1 [run-log]: log.txt`); `light.md` the plan of [350-item-band](350-item-band.md) section 3 with `- artefact: cli` added; `normal.md` the same with `- band: Normal`.

| # | Call (`check 7 --qa pass --qa-file qa.md --security pass` plus) | First line | Other lines QA checks | Exit |
|---|---|---|---|---|
| M1 | `--plan light.md --paths "plugins/x/a.md"` | `gate 7: auto-merge` | `item read: light (band Light)` | 0 |
| M2 | `--plan normal.md --paths "plugins/x/a.md"` | `gate 7: pause` | `reason: not a light item (band Normal; the lightest is Light): the person approves its merge`, `validation script:`, step 2 `2. Check the change is what you want, and that nothing else changed.` | 10 |
| M3 | `--kind cli --paths "plugins/x/a.md"` (no plan) | `gate 7: pause` | `reason: not a light item (no readable plan (--plan)): the person approves its merge` | 10 |
| M4 | `--plan light.md --paths "contracts/a.md"` | `gate 7: pause` | `reason: always human: contract`; no `not a light item` line | 10 |
| M5 | `--plan light.md --paths "contracts/a.md"` with `--security skipped --skip-reason r` in place of `--security pass` | `gate 7: blocked` | `reason: security review cannot be skipped for a protected area (contract)` | 11 |
| M6 | `--plan normal.md --paths "plugins/x/a.md"` with `--qa findings` | `gate 7: blocked` | `reason: QA verdict is findings, not pass`; no `not a light item` line | 11 |
| M7 | `--plan` a copy of `light.md` whose role path names `architect` | `gate 7: pause` | `reason: not a light item (band Light, but its role path names architect): the person approves its merge` | 10 |
| M8 | `--plan /nonexistent.md --kind cli --paths "plugins/x/a.md"` | `gate 7: pause` | `reason: not a light item (no readable plan (--plan)): …` (the kind comes from `--kind`) | 10 |

Round 3 adds (same base call; `light.md` must now pass the full check against the table the gate reads: QA confirms `plan-check.sh light.md --table docs/agents/factory.md` prints `plan ok` on this repository's `origin/main`, **unverified**):

| # | Call | First line | Other lines QA checks | Exit |
|---|---|---|---|---|
| M9 | `--plan` a copy of `light.md` with `- points: 3`, `--paths "plugins/x/a.md"` | `gate 7: pause` | `reason: not a light item (the plan check did not pass (exit 1)): the person approves its merge` | 10 |
| M10 | `--plan` a copy of `light.md` with role path `developer, Architect, qa-engineer, runtime-proof` | `gate 7: pause` | `reason: not a light item (its role path is not a list of roles): the person approves its merge` (`item` reads it standard first) | 10 |
| M11 | `--plan` the two-line plan (`- band: Light`, `- bands: Light 0 to 2, …`, no other field: the old `fixtures/items350/plan-light.md`) | `gate 7: pause` | `reason: not a light item (the plan has no role path line): the person approves its merge` | 10 |
| M12 | `--plan` an empty file (no plan comment by the Lead matched) | `gate 7: pause` | `reason: not a light item (the plan has no band or bands line): the person approves its merge` | 10 |
| M13 | `--plan` a copy of `light.md` with role path `developer, qa-engineer, runtime-proof` reordered as `qa-engineer, developer, runtime-proof` | `gate 7: pause` | `reason: not a light item (the plan check did not pass (exit 1)): …` (the full check refuses the order) | 10 |
| M14 | as M1, run in a git repository whose `origin/main` holds a `docs/agents/factory.md` without a flow table, and whose working tree's copy has one | `gate 7: pause` | `reason: not a light item (the plan check did not pass (exit 1)): …` (`flow-size.sh` exits 6 on a missing flow table, which `plan-check.sh` reports as a `triggers:` failure, exit 1): the table on main is read, not the branch's | 10 |

M9 is SEC-3 (points and band disagree with the table), M10 and M11 SEC-2, M12 SEC-1's empty case, M14 the main-not-branch rule. The gate's output still carries no field stamped per call. Derived by hand, **unverified by a run**.

M4 and M5 are the slice's Under test 3 (a light item that touches a protected area is never merged without the person); M1 and M2 are Under test 1 and 2 at the gate. The gate's output carries no field stamped per call (it reads no clock), so the same call twice gives the same output. These outputs are derived by hand from the script and this contract, **unverified by a run**: QA runs them.

**What else does not change:** the usage line gains nothing (`--plan` is already in it); the header gains one paragraph that states the rule above (round 3: with the full check against `origin/main`'s table for a plan `item` reads light, and that the plan file is the Lead's, saved fresh), and its `Exit:` line says that 10 is also a standard item.

## 3. The router (G2)

Step 8.1 is fence F1's text. Both edits make the auto-merge narrower and keep every pinned phrase as a substring (`test_merge_gate.sh` `run-auto-merge-gates`, the `pause` bullet's `these are always human`); they move the `f1-step-8-1-unchanged-in-router` pin ([350-release](350-release.md) section 4).

**3.1 The line before 8.1** (router line 323), from:

```
The merge gate of 8.1 also reads QA's verdict file: its command takes `--qa-file <verdict>` (required) and, as they apply, `--plan <plan file>` and `--kind <kind>`; read `references/run-roles.md` (*Proof per artefact kind*) before you run it.
```

to:

```
The merge gate of 8.1 also reads QA's verdict file: its command takes `--qa-file <verdict>` (required), `--plan <the item's plan>` and, as it applies, `--kind <kind>`; read `references/run-roles.md` (*Proof per artefact kind*) before you run it.
```

That the gate pauses without `--plan` is said once, in `run-roles.md` (section 4), which this line sends the Lead to read before the run; the router does not repeat it (round 2: byte budget).

**3.2 The `auto-merge` bullet** (line 326), the whole new line:

```
   - **`auto-merge`** (exit 0): QA and security pass, CI is green, proof is attached and no one-way door is open, and the item is light (a security review the lead skipped under *Skipping roles* counts as `skipped`, with its `--skip-reason`; QA and the proof are never skipped). No question is asked: stamp `date -u +%FT%TZ` as the merge time (no person touch is written), and go on with the merge train and the clean-up below as if the person had said yes.
```

The only change is the insertion `, and the item is light` (unchanged from round 1).

**3.3 The `pause` bullet** (line 328), the whole new line:

```
   - **`pause`** (exit 10): a contract, authentication, secrets, a data migration or a one-way door is touched, and these are always human; or the item is not light. Post the script's validation script in the needs-you comment (`Cause: validation`, `Options: yes or no`), set the slice `Waiting on you`, and continue with the person's answer as with the question below.
```

The only change is the insertion `; or the item is not light` before the first full stop (round 1's `, and the person approves each merge of a standard item` is cut: the bullet itself says the merge pauses for the person, and the validation script and the answer path cover both causes). F1's meaning holds: every merge that is not `auto-merge` still waits for the person's yes, and `auto-merge` is only narrowed.

No other line of 8.1 changes, and the always-human paragraph, the *merge and clean up?* paragraph and the production sentence stay as they are.

**3.4 Bytes of these three lines** (hand count, **unverified**: QA measures): line 323 +3 (the reordered words −3, `<plan file>` → `<the item's plan>` +6), line 326 +23, line 328 +26: **+52** for step 8.1 and the line before it (round 1 built at +136).

## 4. `references/run-roles.md`, *Proof per artefact kind* (G3)

In its last paragraph, `[--plan <plan file>]` becomes `--plan <the item's plan>`, and a sentence is added at its end:

```
Without a readable plan, or with the plan of an item that is not light (`plan-check.sh item`), the gate pauses for the person's yes.
```

## 5. Two-way decisions taken here

| Decision | Chosen | Rejected | Cost to undo |
|---|---|---|---|
| A gate run without `--plan` | pause (the person decides) | auto-merge as today: a forgotten flag would merge a standard item without the yes ADR 0029 requires | an hour |
| Order of the band pause | after blocked and after the always-human pause, so both keep their outputs byte for byte | first: every existing blocked and pause fixture would gain a line | an hour |
| A validation script for the band pause | yes, with a general step 2, so step 8.1 handles both pauses the same way | a bare pause and a second handling path in 8.1: more fenced text to change | an hour |
| Where the band rule lives | `plan-check.sh item`, called by the gate | a copy of the light-verdict's inline reading in the gate: two definitions | an hour |
| Order of the full check (round 3) | after `item` reads light, so a standard item keeps its informative reason | before `item`, as the round 3 feedback worded it: the same items pause (pause unless both pass), but M2's `band Normal; the lightest is Light` would read `the plan check did not pass (exit 1)` for a plan whose band disagrees with its points | an hour |
| The full check's failure text | `the plan check did not pass (exit <rc>)`, nothing from its stdout | its first stdout line: it can quote a role path part from the plan into the needs-you comment | an hour |

**Pins that move (round 3).** Every gate call that expects `auto-merge` with `fixtures/items350/plan-light.md` (a two-line plan, now M11's pause): `test_merge_gate.sh` (lines 33 to 36, 89, 111, 115), `test_leftovers_214.sh` (45, 49), `test_protected_paths.sh` (85), `test_slice3_table.sh` (141), `test_slice5_gate.sh` (69, 98, 100, 123, with its own `$T/plan-md.md` and `$T/plan-light.md`), and the gate rows of `test_item_band_350.sh`. The fixture becomes a full light plan that passes the full check (section 2's `light.md`). A call made in a scratch git repository (`cd "$T/proj"`, `"$T/g"`) reads that repository's table: with no `origin/main` there, its working-tree `docs/agents/factory.md`, which needs the flow table for a call that expects `auto-merge`. Found by searching `tests/` for `merge-gate.sh`, `plan-light`, `--plan` and `0 "$rc"`; which of these calls expect exit 0 after the always-human and blocked steps is **unverified**: QA reads each.
