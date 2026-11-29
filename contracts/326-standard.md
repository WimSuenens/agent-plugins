# Contract 326 — Eleven improvements to the standard and the tooling (#313 to #323): the seams, the words and the expected behaviour

Slice [#326](https://github.com/WimSuenens/agent-plugins/issues/326) · Run [#325](https://github.com/WimSuenens/agent-plugins/issues/325) · Requirements: the comment headed "## Agent Brief" on each of [#313](https://github.com/WimSuenens/agent-plugins/issues/313), [#314](https://github.com/WimSuenens/agent-plugins/issues/314), [#315](https://github.com/WimSuenens/agent-plugins/issues/315), [#316](https://github.com/WimSuenens/agent-plugins/issues/316), [#317](https://github.com/WimSuenens/agent-plugins/issues/317), [#318](https://github.com/WimSuenens/agent-plugins/issues/318), [#319](https://github.com/WimSuenens/agent-plugins/issues/319), [#320](https://github.com/WimSuenens/agent-plugins/issues/320), [#321](https://github.com/WimSuenens/agent-plugins/issues/321), [#322](https://github.com/WimSuenens/agent-plugins/issues/322), [#323](https://github.com/WimSuenens/agent-plugins/issues/323) · Sister contract [326-release](326-release.md) (version, changelog, the stale-text table, the pin table, the whole-file guards and the map of every criterion)

## Paths

Paths:
- plugins/factory/agents/architect.md
- plugins/factory/agents/integrator.md
- plugins/factory/agents/qa-engineer.md
- plugins/factory/agents/security-reviewer.md
- plugins/factory/references/protocol.md
- plugins/factory/references/hansei.md
- plugins/factory/references/run-parallel.md
- plugins/factory/references/run-roles.md
- plugins/factory/skills/run/SKILL.md
- plugins/factory/scripts/ci-steps.sh
- plugins/factory/scripts/integrator.sh
- plugins/factory/scripts/merge-train.sh
- tests/factory/test_bundle_326.sh
- tests/factory/test_parallel.sh
- tests/factory/test_bundle_a_ci_steps.sh
- tests/factory/test_integrator.sh
- tests/factory/test_merge_train.sh
- tests/factory/test_gemba.sh
- tests/factory/gemba_transcript.py
- tests/factory/test_run_split.sh
- tests/factory/fixtures/fence/protocol-processes-and-ports.md
- tests/factory/fixtures/fence/protocol-minus-tests.md
- tests/factory/fixtures/split/
- reviews/qa-326.md
- reviews/security-326.md
- contracts/326-standard.md
shared: none

Owners: `plugins/` is the developer's; `tests/` and `reviews/qa-*` QA's; `reviews/security-*` the security reviewer's; `contracts/` mine. This item runs on the frozen 3.12.0 plugin, whose check line still ignores only the verdict files, so QA and security keep their proof inside `reviews/qa-326.md` and `reviews/security-326.md` here, as today; the prefix ignores of §4 apply from the first item that runs on 3.13.0. `tests/factory/test_bundle_326.sh` is the one new test file: QA puts the new checks of this slice there or in the existing files listed, as it judges. A role's own role file is not listed (protocol, *Role knowledge*): QA's lesson in `docs/agents/roles/qa-engineer.md` that this slice makes stale is QA's to change (§4, and [326-release](326-release.md) §3).

**Where the run-skill rules go, and why not in step 6.** `tests/factory/test_run_split.sh` pins step 6 (*Run the stages*, with its subsections), *The integrator*, *Role tasks* and five other router sections word for word against the 3.0.0 skill (`f-section-unchanged-in-router`), because step 6 carries fence F3 and step 7 F2. So no rule of this slice is added there: the CI-dependency question (#320) goes in step 5 (*Start the item*) as a pointer line, and the pointer to the brief rules (#316, #319, #323) extends step 5's existing `run-roles.md` line. Nothing in a pinned router section changes.

**Where the run-skill rules go, and the walk's byte budget (rework, task #329).** `tests/factory/test_slice4_text.sh` holds #207 slice 4's claim that a Light item reads fewer bytes than at 3.1.0, counting the router and seven references (`run-andon-detect`, `run-improve`, `run-intake`, `run-overrides`, `run-close-item`, `run-parallel`, `run-route`), and a Heavy limit that counts the same references beside the 3.1.0 ones (§11). A build of the first version of this contract broke both. So only what an Agent Brief places in the router or in `run-parallel.md` stays there, shortened: #320's question (the start step and the parallel-run reference, #320 criterion 1) and #317's check line (it lives in `run-parallel.md`). The brief rule of #316 and the rebase rule of #323 go in `references/run-roles.md`, the run skill's reference on briefs, which the router already sends the lead to before every role task; the router's 3.3 pointer is dropped, and the *Parallel slices* pointer is not changed.

## 0. Rules for every text line of this slice

- Each new rule is its own line (a list item, a bullet or a paragraph), in the plain style of the text around it. Where this contract gives a line **word for word**, the developer writes exactly that line; QA may pin it.
- A rule this contract places in one file is not copied into another, except the #317 check line, which is the same in its three files (§4), and #320's question, which the router asks in one pointer line and `run-parallel.md` states in full (§3.1, §7.1).
- No new line in `plugins/factory/agents/*.md` or `references/protocol.md` names `post-file.sh` or `stage-publish.sh` (`test_work_content_231.sh` `leadonly-*`), and no new line in the protocol, the QA or architect agent, or the run skill says a QA verdict, a security review or the bump check is optional (`test_ownership_tdd.sh` `ac4-no-added-line-…`).
- No line of a `references/run-*.md` file names another reference as `references/run-…` (`test_run_split.sh` `b4`); headers keep `is not substituted` and `Plugin root:` on line 3 (`g1`).

## 1. The architect's Done list (#313, #314, #321)

**Seam:** `plugins/factory/agents/architect.md`, section `## Done` (the lines between `## Done` and the next `## ` heading or the end of the file).

Three new items, inserted after the item that starts `- Where the contract defines network operations` and before the item that starts `- Summary at most 10 lines`, in this order, word for word:

```
- A name or rule that two sections of one contract both state is checked for contradiction before hand-back.
- When a contract adds a package to a project, it names every referencing project whose generated lockfile changes, and the ownership table allows that lockfile.
- Every equality check between two calls (pass-through, parity, before and after) names the response fields stamped per call (times, generated ids, counters) and either leaves them out of the comparison or pins them in the request; a check that names none states that the operation has none.
```

**Expected behaviour (observable):** each string above is one line of the Done list, found by the same `done_of` cut `test_architect_done_306.sh` uses; the items pinned there (`a306`, `a307` and its order check, `a308`), in `test_bundle_b_text.sh` (`b241`, `b249`) and `test_parallel.sh` (`ac27`) are unchanged and still pass; the Done list keeps every other item and its order.

## 2. The protocol (#315, #316, #322)

**Seam:** `plugins/factory/references/protocol.md`, three sections. Each new line is word for word.

### 2.1 *Your place* (#322)

A new paragraph line directly after the line that starts `Commit only paths you own.` and before the line that starts `Commit at every **checkpoint**`:

```
When another role may work in the same worktree, commit with an explicit path list, staged and committed in one step (`git add -- <your paths> && git commit -m "<message>" -- <your paths>`), never a plain `git commit` of whatever is staged: a worktree has one index, so a plain commit also takes the files another role staged.
```

`git commit -- <paths>` commits only the named paths (git's `--only` mode) and leaves anything else staged as it was; the `git add -- <paths>` before it covers a new file, which `git commit -- <path>` alone refuses.

**Not changed, on purpose:** the *Shell* section's `` `git add` and `git commit` the paths you own `` (line 43) names the commands the architect and the product-owner may run, not a form of commit; the section is fence F6 and pinned word for word (`fixtures/fence/protocol-shell.md`). The new line binds those two roles as every other. `references/run-overrides.md` line 9 (`` git -C "<worktree>" commit ``) is the lead's commit of an override during an andon, when the item's roles are stopped (`run-andon.md`, step 2), so no role shares the index then; it stays.

### 2.2 *Processes and ports* (#316)

A new bullet directly after the bullet that starts `- Stop only processes you started.`:

```
- Before you start a long-running process (a local stack, a dev server), check that you may run the command that stops it, which the brief names. When you may not, do not start the process, and say so in your result.
```

How the role checks is its own: for example, run the stop command once before the start where stopping nothing is harmless, or read the session's allowed commands. The rule adds no `Status` and no andon kind: a role that does not start the process says so in its `Summary` and carries on with the rest of its work. (A `blocked` result here would raise kind 1 by the *Missing input* rule, and widening the kind-1 exceptions of the *Andon* table is a fenced change, F4; this slice does not make it.)

### 2.3 *Role knowledge* (#315)

A new paragraph line directly after the line that starts `Each role has, in the project under version control, a role file` and before the line that starts `The changed-paths check and the overlap check allow`:

```
A script you save in your skills folder is checked with the repository's own lint for its file type before you hand back; when the repository has no lint for that file type, nothing more is needed. The architect and the product-owner start no process (*Shell*), so they save no script there.
```

**Expected behaviour (2.1 to 2.3):** each line above appears once in its section; every other line of the protocol is byte-identical to `origin/main`. The fixtures `fixtures/fence/protocol-processes-and-ports.md` (the section with the new bullet) and `fixtures/fence/protocol-minus-tests.md` (the protocol without `## Tests`, `## Role knowledge` and the integrator shell line, with the 2.1 line and the 2.2 bullet) change with it ([326-release](326-release.md) §4). The *Shell*, *Never overridable locally*, *Shared resources*, *Doors*, *Missing input*, *Overrides* and *Andon* sections stay word for word.

## 3. The run skill, router (#316, #319, #320, #323)

**Seam:** `plugins/factory/skills/run/SKILL.md`, step 5. One new line and one extended line; no other line changes (the *Parallel slices* pointer stays as it is). The router stays at most 70,000 bytes (67,432 today; the two changes add 346 bytes, §11).

**3.1 #320, the question at slice start.** A new paragraph directly after list item 4 of step 5 (the line that starts `4. Write \`work/<id>/00-lead-state.md\``) and before `**Worktrees at the old location.**`, word for word:

```
**A CI dependency.** At the start gate, ask whether this slice's CI proof needs a fix from another slice in flight; when it does, give it `depends_on` on that slice in the board snapshot: read `references/run-parallel.md` (*A CI dependency*).
```

**3.2 #316, #319, #323, the pointer to the brief rules.** The step-5 line that today reads

```
Before you create a role task, read `references/run-roles.md` (*Fresh or resumed*): a role's first task in a new slice gets a fresh agent, and a resume has a context limit.
```

becomes, word for word:

```
Before you create a role task, read `references/run-roles.md` (*Fresh or resumed*): a role's first task in a new slice gets a fresh agent, and a resume has a context limit. The same file holds the brief rules (a test command, a long-running process, a conflict with `main`).
```

The rules themselves are in `run-roles.md` (§6.2, §6.3). A brief for a conflict with `main` is a role task too, so the lead reads the rebase rule at that moment.

**Expected behaviour:** both lines are present once each in step 5 and in no reference; both name `references/run-…`, so the split proof reads them as pointer lines and the router adds no plain line; `test_bundle_b_text.sh` `b251-router-points-to-rule` (the substring ``read `references/run-roles.md` (*Fresh or resumed*)``) still passes; the router's headings are the pinned list (`h1`); the five scenario phrase sets of `test_run_split.sh` part D give the same files as today (neither line holds one of their phrases); every `f-section-unchanged-in-router` check and `f1-step-8-1` still pass with no change to their fixtures. The line under `## Parallel slices` is byte-identical to `origin/main`.

## 4. The path check line (#317)

**Seam:** the line that QA's and the security reviewer's `Done` lists carry, in three files: `plugins/factory/references/run-parallel.md` (*QA and security check the diff against the list*), `plugins/factory/agents/qa-engineer.md` (`## Done`, the item that starts `- Changed paths checked against the item's list`) and `plugins/factory/agents/security-reviewer.md` (the same item). A search of the repository (§ search terms in [326-release](326-release.md) §3) finds no other copy outside tests, history (contracts of earlier slices, `CHANGELOG.md`) and fixtures.

In each of the three, the `paths.sh … check` command changes from

```
check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/security-<id>.md --ignore docs/requirements/<id>- contracts/<id>-*.md
```

to, word for word:

```
check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/qa-<id>- --ignore reviews/security-<id>.md --ignore reviews/security-<id>- --ignore docs/requirements/<id>- contracts/<id>-*.md
```

Nothing else in the three lines changes; in the two agent files the command keeps its `bash "${CLAUDE_PLUGIN_ROOT}/scripts/paths.sh" ` prefix, in `run-parallel.md` its `paths.sh ` form. `paths.sh` is not changed (out of scope: `--ignore` already takes a plain string prefix).

**Expected behaviour (worked example).** Item `12`, contract `contracts/12-a.md` with `Paths:` listing `plugins/x/` and `shared: none`. The diff names, one per line on stdin:

```
plugins/x/a.sh
reviews/qa-12.md
reviews/qa-12-proof.log
reviews/security-12-scan.txt
reviews/qa-13-x.log
reviews/qa-123-y.log
work/12/01-result-qa-engineer.md
```

`paths.sh check --own-role-files --ignore work/12/ --ignore reviews/qa-12.md --ignore reviews/qa-12- --ignore reviews/security-12.md --ignore reviews/security-12- --ignore docs/requirements/12- contracts/12-a.md` prints exactly

```
off-list: reviews/qa-13-x.log
off-list: reviews/qa-123-y.log
```

(`reviews/qa-12-` is not a prefix of `reviews/qa-123-y.log`.) QA's test builds the command from the line as it stands in `agents/qa-engineer.md`, with `<id>` filled in, so the test fails if the text and the behaviour part. The three copies are equal: the `check …` part, from `check --own-role-files` to `contracts/<id>-*.md`, is byte-identical in the three files.

**Stale lesson:** QA's role file says `reviews/qa-<id>.md` is an exact name and proof transcripts must stay inside the verdict file; after this slice merges a proof file named `reviews/qa-<id>-<name>` is allowed. QA changes its own lesson.

## 5. The gemba view (#318)

**Seam:** `plugins/factory/references/hansei.md`, section 6, *The commands and the cap*: the `jq` program of the view (inside the first command block, step 2) and the prose line under the block.

**Option chosen: the whole-input rule, not the bounded grep.** The view keeps the whole input of a shell call and cuts any other call at 300 characters. Why: the walk is already bounded as a whole (at most 30,000 characters printed, every read under `head -c <budget>`, and the partial rule with its one extra bounded read), so a longer shell input cannot make the walk read more; it can only make a walk reach `partial (cap)` sooner. The grep option would add a second read mode for the same evidence. Trigger to reopen: two walks in one run that read `partial (cap)` where the view's size came mostly from shell inputs.

The view line that today reads

```
           | if .type == "tool_use" then "CALL " + .name + " " + ((.input | tojson) | .[0:300])
```

becomes, word for word:

```
           | if .type == "tool_use" then "CALL " + .name + " " + (if .name == "Bash" then (.input | tojson) else ((.input | tojson) | .[0:300]) end)
```

The prose line that today reads `The view keeps each tool call (name and the first 300 characters of its input), each result (its first line, 200 characters) and the final reply (1,500 characters, as a claim).` becomes, word for word:

```
The view keeps each tool call (its name, the whole input of a shell call (`Bash`), and the first 300 characters of the input of any other call), each result (its first line, 200 characters) and the final reply (1,500 characters, as a claim).
```

The result cut (200) and the final-reply cut (1,500) do not change (out of scope).

**Expected behaviour (worked example).** A transcript with one `Bash` call whose input is `{"command":"echo start <500 x's> TAIL-MARK","description":"long"}` (about 540 characters as JSON) and one `Edit` call whose input is about 400 characters ending in `EDIT-TAIL`. The view (the block of section 6 run with the test's placeholders, as `test_gemba.sh` runs it) holds the line `CALL Bash {"command":"echo start …TAIL-MARK","description":"long"}` whole, so `TAIL-MARK` is in the view, and the `CALL Edit …` line is exactly 300 characters of input long, so `EDIT-TAIL` is not. Every existing check of `test_gemba.sh` still passes: the cap checks hold because the cap is unchanged; the synthetic filler pairs of `gemba_transcript.py` are `Bash` calls with a 400-character command, so each pair's view line grows from 300 to about 460 characters of input and the 400-pair view stays far over the budget (still `partial (cap)`), the 6-pair view far under it (claim reasoned from the generator and the checks, not run by me; QA's run decides).

## 6. CI steps with their working directory (#319)

### 6.1 `scripts/ci-steps.sh`

**Seam:** `bash ci-steps.sh [<factory.md>]`, run in the item worktree; stdout one line per `run:` step; exit codes unchanged (0 printed; 2 usage, an unreadable file, no `ci:` line, a workflow path outside `.github/workflows/` or missing). Everything the script does today stays: which workflow, which jobs (pull request only, a push-only `if:` left out), the joining of a multi-line `run:`, the quote removal, `none` when there is no step, nothing expanded or run.

**New:** each printed step carries the working directory that GitHub Actions would run it in, when the workflow sets one:

- A step's own `working-directory:` key (a key of the same step item, written before or after its `run:`), else
- the job's `defaults:` → `run:` → `working-directory:`, else
- the workflow's top-level `defaults:` → `run:` → `working-directory:`, else
- none.

**Output form:** a step with a working directory prints `[working-directory: <dir>] <command>`; a step with none prints `<command>` exactly as today (it runs from the repository root). `<dir>` is the value as written, trimmed, with one pair of surrounding quotes removed, nothing expanded (`${{ matrix.dir }}` is printed as it is). A `defaults:` → `run:` block is never printed as a step.

The script's header comment (lines 2 to 9) says the same in one added sentence: the form, and the three places in their order. The header is printed as the usage text on exit 2.

**Expected behaviour (worked examples).** Each is a workflow at `.github/workflows/<name>.yml` and a factory file whose `ci:` line names it.

Fixture A, a step-level directory:

```
name: a
on: pull_request
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Unit
        working-directory: apps/web
        run: npm test
      - run: npm run lint
        working-directory: "apps/api"
      - run: make check
```

prints exactly

```
[working-directory: apps/web] npm test
[working-directory: apps/api] npm run lint
make check
```

Fixture B, a job default, overridden by one step, and a job without one:

```
name: b
on: [pull_request]
jobs:
  site:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: apps/site
    steps:
      - run: npm ci
      - run: npm test
        working-directory: apps/site/e2e
  root:
    runs-on: ubuntu-latest
    steps:
      - run: bash tests/run.sh
```

prints exactly

```
[working-directory: apps/site] npm ci
[working-directory: apps/site/e2e] npm test
bash tests/run.sh
```

Fixture C, a workflow default and a job that overrides it:

```
name: c
on: pull_request
defaults:
  run:
    working-directory: packages/core
jobs:
  j:
    runs-on: ubuntu-latest
    steps:
      - run: npm test
  k:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: packages/cli
    steps:
      - run: npm test
```

prints exactly

```
[working-directory: packages/core] npm test
[working-directory: packages/cli] npm test
```

**Unchanged output (a before-and-after equality).** For a workflow with no `working-directory` anywhere the output is byte-identical to today's: every existing case of `test_bundle_a_ci_steps.sh` (`ci.yml`, `push.yml`, `inline.yml`, `pr.yml`, `ci: none`, the refusals, and this repository's own `factory-tests.yml`) keeps its expected value; I checked that none of those workflows sets `working-directory` or `defaults`. Fields stamped per call: none; the script reads files only and prints no time, id or path of the run.

### 6.2 `references/run-roles.md`

**Seam:** the section today headed `## The QA brief carries the CI steps`, and the header's line 3.

- Line 3: in the first sentence, `when you brief QA or read its verdict,` becomes, word for word, ``when you brief QA or read its verdict, when a brief names a test command, when a brief starts a long-running process, when an item branch conflicts with `main`,``. The rest of line 3 stays (it holds `is not substituted` and `Plugin root:`).
- The heading becomes, word for word, `## Briefs take test commands from the CI steps` (the router's 3.2 line says the file holds the rule for a test command).
- The section's first sentence becomes, word for word: ``Before you brief QA, and before any brief that names a test command, run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/ci-steps.sh"` in the item worktree: it reads the workflow the project's `ci:` line names and prints the `run:` steps of the jobs a pull request runs, each with its working directory when the workflow gives it one (`[working-directory: <dir>] <command>`), or `none`.`` The sentences after it (`Paste the output into QA's \`Inputs\` as it is.` to the end of the paragraph) stay as they are.
- A new paragraph line after that paragraph, word for word:

```
A brief that names a test command takes the command and its working directory from that output, never from memory or another file; a step printed without a working directory runs from the repository root. When the output is `none`, the brief says so beside the test command it names.
```

**Not changed:** `agents/qa-engineer.md` (*Done*, the CI-steps item) says QA runs each step named in the brief's `Inputs`; with the directory now on the step's line it stays true. Step 6 item 1 of the router (a role whose *Inputs needed* lists the test command gets it on its own line) stays true and is pinned (§0, §3).

### 6.3 `references/run-roles.md`, *Brief rules* (#316, #323)

**Seam:** a new section at the end of the file, after the last line of `## Fresh or resumed` (the line that starts `The first task of a role in a new slice`): one blank line, the heading, one blank line, then two paragraph lines separated by one blank line, the file ending in one newline. Word for word:

```
## Brief rules

**A long-running process in a brief.** A brief that asks a role to start a long-running process (a local stack, a dev server) names the command that stops it.

**A conflict with main.** An item branch that conflicts with `main` during the item is rebased onto `origin/main`, never merged with it, by the owner of the conflicting file, so the merge train's rebase replays cleanly. Brief that role for it while no other role of the item is running (one worktree, one index). An owner whose shell runs no rebase (architect, product-owner: protocol *Shell*) resolves and stages its file while you run `git rebase origin/main` and `git rebase --continue`. Then scan each file the rebase resolved (`post-text.sh scan`) and push the branch with `git push --force-with-lease`: a plain push is refused after a rebase.
```

The two paragraphs are the lines of the first version of this contract (its §3.2 and §8.1), unchanged; only their file moves. `## Brief rules` is a heading no other run-skill file holds (searched), so `run_section "Brief rules"` finds it in `run-roles.md`. Why the push is in the rebase rule: §8.1.

**Expected behaviour:** each of the three lines is present once in `run-roles.md` and in no other file of the run skill; the section is the file's last; `## Fresh or resumed` keeps its text, and `test_bundle_b_text.sh` `b251-revisit-trigger` still passes.

## 7. A CI dependency between slices (#320)

### 7.1 `references/run-parallel.md`

**Seam:** *Parallel slices*. Line 3 does not change (its moment `another slice could start` is the start gate, where the question is asked). A new paragraph directly after the paragraph that starts `**The gate is a script.**`, word for word:

```
**A CI dependency.** At slice start, ask whether the slice's CI proof needs a fix from another slice in flight. When it does, give it `"depends_on": ["<that slice's id>"]` in every board snapshot until that slice is `Done`, and say so on the slice ticket: the integrator then pauses it until that slice is done and merges it only after that slice.
```

The paragraph is the one plain line this slice adds to a reference the split proof reads (`fixtures/split/slice326-added.txt`, [326-release](326-release.md) §4). Text that goes on the slice ticket is scanned like every tracker text (router step 6), so the paragraph does not repeat it.

### 7.2 `scripts/integrator.sh` and `agents/integrator.md`: the merge order follows `depends_on`

**What the suite shows today (checked against `test_integrator.sh` and the script):** `depends_on` already orders and pauses **Ready** slices (`dep-order`, `dep-advise`, `dep-pause`, `dep-done-starts`, `dep-unknown-pauses`, `no-advise-when-dependency-already-first`, `pause-gives-both-reasons`). No case shows a merge order, and the script does not make one: it prints the `merge` lines of the `merge_ready` slices in snapshot order and never reads their `depends_on`. So #320's second criterion needs a script change and a test.

**Seam:** `bash integrator.sh plan <board.json>`, stdout; exit codes unchanged. The `merge` block (the lines printed before `order:`) changes; everything after it is unchanged.

**Expected behaviour.**

1. The `merge_ready` slices are taken dependencies first, by the rule `order:` uses: in snapshot order, a slice comes after every slice its `depends_on` names that is also `merge_ready` and still waiting; a cycle keeps snapshot order for the rest.
2. In that order, each `merge_ready` slice prints either its `merge` line (unchanged form: `merge <id> -- PR <pr> approved; merges before any start`) when each id in its `depends_on` is `Done` or already has a `merge` line above it; or, in place of the `merge` line, one `pause` line with the first failing dependency: `pause <id> -- waits for <d> (dependency not on the board)` when `<d>` is not on the board, else `pause <id> -- waits for <d> (dependency not done)`.
3. A `merge_ready` slice holds its paths whether it merges or pauses (as today); `measure in-flight` counts by status, as today.
4. A `merge_ready` slice with no `depends_on` prints exactly what it prints today.

**Worked examples** (contracts as in `test_integrator.sh`; only the merge block shown):

| Snapshot (in this order) | Merge block, exactly |
|---|---|
| `70` merge_ready, PR 701, `depends_on ["71"]`; `71` merge_ready, PR 711 | `merge 71 -- PR 711 approved; merges before any start` then `merge 70 -- PR 701 approved; merges before any start` (today: 70 first) |
| `70` merge_ready, PR 701, `depends_on ["72"]`; `72` Running | `pause 70 -- waits for 72 (dependency not done)`, and no `merge 70` line |
| `70` merge_ready, PR 701, `depends_on ["73"]`; `73` Done | `merge 70 -- PR 701 approved; merges before any start` |
| `70` merge_ready, PR 701, `depends_on ["99"]`; no `99` | `pause 70 -- waits for 99 (dependency not on the board)` |
| `70` merge_ready, PR 701, `depends_on ["71"]`; `71` merge_ready, PR 711, `depends_on ["72"]`; `72` Running | `pause 71 -- waits for 72 (dependency not done)` then `pause 70 -- waits for 71 (dependency not done)` |

`test_integrator.sh`'s existing cases keep their expected values: `b3.json` has one `merge_ready` slice without `depends_on` (`merge-first`, `merge-holds-paths`, `merge-others-start`). `start-gate.sh` needs no change: for a `merge_ready` slice it now may find a `pause` line and print `gate: stay <id> -- waits for …` where it printed `gate: stay <id> -- the plan neither starts nor pauses it (not Ready)`; both exit 1. Same board, same plan: still true (`same-board-same-plan`, `rerun-same-plan`; no field is stamped per call except `now`, which the snapshot pins).

**Text.** `integrator.sh` header: the `merge` line's note becomes `(slices with merge_ready, dependencies first, else in priority order)`, and one header line after it describes the merge-block `pause` (`pause <id> -- waits for <d> (…)` in place of the merge line of a merge_ready slice whose dependency is neither Done nor merging before it). `agents/integrator.md`, *Plan*: a new bullet directly after the `merge` lines bullet, word for word:

```
- A `merge` line comes after the `merge` line of every slice its `depends_on` names. An approved slice whose dependency is neither `Done` nor merging before it gets a `pause` line in place of its `merge` line (`waits for <id> (dependency not done)`), and still holds its paths.
```

and in the next bullet `` - `start` and `pause` lines: one per Ready slice. `` becomes `` - `start` and `pause` lines: one per Ready slice, plus the `pause` of an approved slice held by a dependency (above). `` (the rest of that bullet stays).

## 8. A conflict with main, and the merge train's error output (#323)

### 8.1 The rebase rule, `references/run-roles.md`

The rule is the second paragraph of *Brief rules* (§6.3), word for word as given there; `run-parallel.md` gets no line for it (its line 3 and its *ADR number* and *The resurvey pause* paragraphs stay as they are). #323 asks that "the run skill has the rebase rule": `run-roles.md` is part of the run skill, and the router's 3.2 line names it for the moment a conflict is briefed.

Why the push is in the rule: after a rebase the branch on the remote is not an ancestor of the local one, so the plain push of `stage-publish.sh push` fails (exit 4) until the branch is pushed with a lease, and the PR, its CI and the merge gate would read the old head. The scan stands in for the one `stage-publish.sh` makes before it pushes. `stage-publish.sh` is not changed.

### 8.2 `scripts/merge-train.sh`: a failed step prints its error output

**Seam:** `bash merge-train.sh rebase|adr|release|merge|run …`; stdout and exit codes unchanged; stderr gains the output of the git or `gh` call that failed.

**Expected behaviour.** Where the script today sends a git or `gh` call's output to `/dev/null` and a failure of that call ends the script with a non-zero exit (or sets exit 6), it keeps that output, and when the step fails it prints, on stderr, before it exits, one line `merge-train: output of <call>:` and then the call's output (stdout and stderr together) as it was, unchanged. `<call>` is, word for word, one of:

| Step and failure | `<call>` | Exit (unchanged) |
|---|---|---|
| rebase stops on a clash in a file the hook does not resolve | `git rebase origin/main`, or `git rebase --continue` when the clash came at a later commit (the call that stopped there) | 3 |
| rebase fails without a clash | `git rebase origin/main` | 3 |
| rebase did not finish after 100 steps | `git rebase --continue` (the last one) | 3 |
| push of the rebased branch refused | `git push --force-with-lease origin <branch>` | 5 |
| `gh pr merge` refused | `gh pr merge <branch> --merge` | 5 |
| clean-up: local branch not deleted | `git branch -D <branch>` | 6 |
| clean-up: remote branch not deleted | `git push origin --delete <branch>` | 6 |

The header line is printed even when the call printed nothing. A rebase clash that the release hook resolves is not a failure: nothing new is printed. The calls whose stderr already reaches the terminal (`git fetch`, `git mv`, `git commit` of the ADR, the hook's phases, `git worktree remove`) are unchanged. The script's header (lines 20 to 22) gets one sentence: a failed step prints the output of the call that failed on stderr, after the line `merge-train: output of <call>:`.

**Worked example (the clash of `test_merge_train.sh`, slice 5).** The branch changed `README.md` to `branch side`, main to `main side`. `bash merge-train.sh run <w5> 5 --approved now` exits 3; stdout holds the line `conflict in: README.md -- rebase aborted, worktree kept: <w5>` as today; stderr holds `merge-train: output of git rebase origin/main:` followed by git's own lines, among them `CONFLICT (content): Merge conflict in README.md`. The other lines git prints (the commit it could not apply, hints) vary with the git version: a test matches the `CONFLICT` line only.

**Success output unchanged (a before-and-after equality).** For every run that exits 0, stdout and stderr are what they are today, line for line. Fields stamped per call in that output: the worktree path (a scratch path per run) and the approval time, which the request pins (`--approved <time>`); a test compares the lines it already compares (`first-slice-done-line`, the `resolved …`, `bump:`, `adr …` lines, `nohook-no-release-words`) and adds an empty-stderr check on a successful run.

**Security note.** git's output can name a path of the worktree; the integrator's result already must not hold an absolute home path (protocol, *Messages*), and `post-text.sh render` refuses one. `agents/integrator.md` (*A step fails*) is not changed: the integrator reports the script's line and exit code as today, and now sees the cause on stderr.

## 9. Seams and checks for QA, in one list

| # | Seam | Check, from this contract alone |
|---|---|---|
| 1 | `agents/architect.md` *Done* | the three lines of §1, in order, between the two named items |
| 2 | protocol *Your place*, *Processes and ports*, *Role knowledge* | the three lines of §2 at their places; both fence fixtures updated; every other fence fixture unchanged |
| 3 | `skills/run/SKILL.md` | the two lines of §3 in step 5, the *Parallel slices* line unchanged; split proof, headings, scenario sets and pinned sections pass |
| 4 | the check line, three files | §4 string in each, byte-identical; the worked example's two `off-list:` lines exactly |
| 5 | `hansei.md` section 6 | §5 lines; a `Bash` input over 300 characters shows its tail; another call's input is cut at 300 |
| 6 | `ci-steps.sh` | fixtures A, B, C exactly; old cases unchanged |
| 7 | `run-roles.md` | §6.2 heading, sentences and line 3; §6.3 section, last in the file |
| 8 | `run-parallel.md` | §7.1 paragraph; line 3 unchanged; no `A conflict with main` paragraph |
| 9 | `integrator.sh` | the five rows of §7.2 exactly; old cases unchanged |
| 10 | `agents/integrator.md` | §7.2 bullet and changed bullet |
| 11 | `merge-train.sh` | clash: exit 3, `CONFLICT` line on stderr after `merge-train: output of git rebase origin/main:`, stdout line unchanged; a successful run's stderr empty |

## 10. Non-functional targets

- The suite stays green: `bash tests/run.sh` ends `ALL PASSED`.
- bash 3.2 for every script changed (`#!/bin/bash` or the existing shebang kept, no `mapfile`, `declare -A`, `${v,,}`, `&>>`; `${arr[@]+"${arr[@]}"}` for a possibly empty array); `ci-steps.sh` keeps needing only `awk`; a `--name-only` diff anywhere in `plugins/` keeps the form `git -c core.quotePath=false diff --no-renames --name-only` (`test_round2_64.sh`).
- No network and no tracker call is added to any script; no data leaves the project.
- Maintainability: each new rule is its own line, in the plain style around it; no rule is written twice except the #317 check line and #320's question, which #320 criterion 1 puts in both the start step and the parallel-run reference (the router's §3.1 line asks it and points to §7.1, which says how long `depends_on` stays and what the integrator does; checked for contradiction: none).
- Read cost: the walk checks of `test_slice4_text.sh` hold with at least 500 bytes of margin on a build of this contract's words (§11).
- No network operation is defined by this contract, so no authentication statement applies.

## 11. The walk's byte budget (`test_slice4_text.sh`)

**Seam:** two checks of `tests/factory/test_slice4_text.sh` that sum the bytes of the router and of the `references/run-*.md` files its walk names (the file list is fixed in the test; `run-roles.md` is not on it). Let `rb` be the router's bytes, `refs` the bytes of the six references `run-andon-detect`, `run-improve`, `run-intake`, `run-overrides`, `run-close-item`, `run-parallel`, `ROUTE` the bytes of `run-route.md`, `WAY` those of the two wayfinding skills, and `TODAY` the 3.1.0 figure of `fixtures/slice4/sizes-3.1.0.txt` (129,587 = router 62,272 + those six references 45,608 + `WAY` 21,707).

- `walk-light-item-reads-fewer-bytes-than-today`: `rb + refs + ROUTE < TODAY`.
- `walk-heavy-item-reads-at-most-run-route-more-than-today`: `rb + refs + ROUTE + WAY <= TODAY + ROUTE + (rb - 62,272) + slack`; `rb` and `ROUTE` cancel, so it reads `refs <= 45,608 + slack`. Only the six references count; the router does not.

**Figures** (byte counts of `origin/main` at 3.12.0 and of this contract's lines; the two checks themselves not run by me):

| | `origin/main` | this contract's build | limit | margin |
|---|---|---|---|---|
| router `rb` | 67,432 | 67,778 (+243 and one blank line for §3.1, +102 for §3.2) | | |
| `run-parallel.md` | 6,332 | 6,739 (+58 for the §4 check line, +348 and one blank line for §7.1) | | |
| `refs` | 50,198 | 50,605 | 50,608 with slack 5,000; 51,608 with 6,000 | 3; 1,003 |
| Light walk `rb + refs + ROUTE` | 128,131 | 128,884 | below 129,587 | 703 |

The first version of this contract built to 130,324 (Light) and 152,031 against 151,151 (Heavy), as QA measured.

**Light.** Held as it is: the claim of #207 slice 4 stands, with 703 bytes of margin. Text a Light item does not need at every item moved to `run-roles.md`, which the walk does not count (§6.3).

**Heavy.** Cannot reach 500 bytes of margin by shortening. Today `refs` has 410 bytes of slack left; #317 must change the check line in `run-parallel.md` (+58) and #320 must name the question and `depends_on` in the parallel-run reference (#320 criterion 1), so `refs` grows by at least about 200 bytes even with the shortest wording. 500 bytes of margin would need `run-parallel.md` to shrink by 90 bytes, and that means cutting a rule no Agent Brief of this slice touches. So QA raises the check's slack from 5,000 to 6,000, as #230 and slice 7 raised it before ([326-release](326-release.md) §4, pin row 10): margin 1,003.

**Expected behaviour:** on the build, `bash tests/factory/test_slice4_text.sh` passes both checks, and its printed walkthrough line for the small destination reads about 128,884 bytes (a developer's build may differ by a few bytes).
