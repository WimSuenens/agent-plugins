# Contract 347 — Release mode: one release per run by default, or one per item

Slice [#347](https://github.com/WimSuenens/agent-plugins/issues/347) · Map [#346](https://github.com/WimSuenens/agent-plugins/issues/346) · Builds [ADR 0027](../docs/adr/0027-a-project-releases-once-per-run-by-default.md) · Sister contract [347-release](347-release.md) (this slice's own version, the stale texts, the pins that move, the whole-file guards)

## Paths

Paths:
- plugins/factory/scripts/factory-config.sh
- plugins/factory/scripts/release-hook.sh
- plugins/factory/scripts/merge-train.sh
- plugins/factory/scripts/run-state.sh
- plugins/factory/scripts/board.sh
- plugins/factory/references/run-close-run.md
- plugins/factory/references/release.md
- plugins/factory/references/protocol.md
- plugins/factory/agents/integrator.md
- plugins/factory/skills/setup-factory-skill/assets/factory.md
- plugins/factory/skills/setup-factory-skill/SKILL.md
- plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md
- scripts/release.sh
- docs/agents/factory.md
- docs/agents/issue-tracker.md
- docs/adr/0027-a-project-releases-once-per-run-by-default.md
- CONTEXT.md
- tests/factory/test_release_mode_347.sh
- contracts/347-release-mode.md
shared: CONTEXT.md

Owners: everything under `plugins/` and `scripts/release.sh` is the developer's (the ownership table has no row for the root `scripts/`; the lead confirmed the developer, as in #207 and #210); `docs/agents/factory.md` outside `## Overrides` and `docs/agents/issue-tracker.md` are the docs-writer's; `tests/` is QA's; the ADR, `CONTEXT.md` and the contracts are the architect's. `plugins/factory/references/protocol.md` changes in two places (§11): the integrator's fenced *Shell* line (the person chose B on the decision card of #347, recorded in ADR 0027) and one added sentence in *Messages*. No new ADR: `adr-number` is not on the `shared:` line. No new package, no lockfile. No network operation is defined here: no operation is public, so no authentication statement applies.

**Words the shipped plugin may not hold.** `tests/factory/test_release_split.sh` (`no-release-step-in-the-shipped-plugin`) refuses any new line under `plugins/factory/` holding `plugins/factory`, `plugin.json`, `CHANGELOG.md`, `factory-v`, `check-bump` or `release-class`. Every new plugin text and script line of this contract says "the project's changelog", "the version", "the tag": the names of this repository's files stay in `scripts/release.sh` and `docs/agents/factory.md`.

## 1. The criteria, and where each is met

| Criterion (slice #347) | Section |
|---|---|
| `release: per-run \| per-item` in `docs/agents/factory.md`; no line means `per-run`; `factory-config.sh` reads it and refuses any other value | §2 |
| The setup template and the setup skill write the line | §9 |
| Under `per-run` an item merges without a version bump: the hook's per-merge check and the merge train's bump do not run | §3 |
| At the run close the integrator cuts one release over everything merged in the run: one version, one changelog entry naming every ticket the run closed, one tag | §4, §5, §6, §8 |
| A stopped run (budget reached, or the person stops it) releases what merged | §6.3 |
| Under `per-item` today's behaviour holds unchanged | §3 (gate table), §4.4 (equality check) |
| The Lead may cut an interim release during a run, says so in one line; the run close names the reason (the A3 line is slice #348's) | §7 |
| This repository's release rules support the run-close release, and this repository sets `release: per-run` | §5, §10 |
| ADR 0027's status becomes `accepted` | §12 |
| The person's decision B on #347: the integrator's fenced shell line names the run's release; the release task's parent is the run ticket | §11 |
| Under test 1: no `release:` line releases once per run; `per-item` releases on every merge | §13, scenarios S1, S2 |
| Under test 2: three merged items end with one version, one entry naming all three, one tag | §13, scenario S3 |
| Under test 3: a stopped run still releases what merged | §13, scenario S4 |

## 2. The setting (`factory-config.sh release`)

**Seam:** `bash plugins/factory/scripts/factory-config.sh release [<factory.md>]` (default `docs/agents/factory.md`). The header's usage list gains this line, and its first line names the setting among the lines it reads.

**Behaviour:**

- The line is matched at column 0 as `^release:`. `release-hook:` is another key and never matches.
- No `release:` line: prints `per-run`, exit 0.
- One line `release: per-run` or `release: per-item` (trailing spaces and a CR allowed): prints `per-run` or `per-item`, exit 0.
- Two or more `release:` lines: nothing on stdout, stderr `factory.md has release more than once`, exit 5.
- One line with any other value (`release: per-merge`, `release: per-run now`, `release:`): nothing on stdout, stderr `factory.md: release must be per-run or per-item`, exit 5. The line itself is not echoed.
- A missing or unreadable file: exit 2, as for every other command of the script.
- The other commands (`state`, `budget`, `table`, `reached`, `measurement`, `analysis`) are unchanged and ignore the line.

**Worked example.**

```
$ printf 'factory-state: 2\n\nrelease: per-item\n' > f.md && bash factory-config.sh release f.md; echo "exit $?"
per-item
exit 0
$ printf 'factory-state: 2\n\nrelease-hook: scripts/release.sh\n' > g.md && bash factory-config.sh release g.md; echo "exit $?"
per-run
exit 0
$ printf 'release: weekly\n' > h.md && bash factory-config.sh release h.md; echo "exit $?"
factory.md: release must be per-run or per-item      (stderr)
exit 5
```

## 3. The release hook's gate (`release-hook.sh`)

**Seam:** `bash plugins/factory/scripts/release-hook.sh <phase> <worktree> <id> <base> [<extra>]`, unchanged in shape. A sixth phase, `cut`, joins `check`, `resolve`, `prepare`, `tag` and `declared`.

**Where the mode is read.** From the same `docs/agents/factory.md` text the declaration was read from: the one at `<base>` when it holds the `release-hook:` line, else the worktree's own file (the existing rule). It is read through `factory-config.sh release` (the script's own folder), so §2's grammar is the one reading.

**Order.** No declaration: as today (exit 0 and nothing printed; `resolve` and `declared` exit 1), whatever the mode. With a declaration, the hook path is checked first, as today (outside the repository, missing or a symlink: exit 2); then the mode; then the gate below. A mode that §2 refuses: stderr `release-hook: docs/agents/factory.md: release must be per-run or per-item`, exit 2, nothing run.

| Phase | `per-item` | `per-run` (also: no `release:` line) |
|---|---|---|
| `check` | the hook runs (today) | the hook is not run; stdout `release: per-run (the release is cut at the run close)`, exit 0 |
| `prepare` | the hook runs (today) | the hook is not run; the same line, exit 0 |
| `resolve <file>` | the hook runs (today) | the hook runs (a clash in the changelog is still the hook's) |
| `tag <branch>` | the hook runs (today) | the hook runs; a hook tags only when the version changed, so an item's merge tags nothing (§5.3) |
| `cut <tickets>` | the hook is not run; stdout `release: per-item (every merge was released; nothing to cut)`, exit 0 | the hook runs: `bash <hook> cut <worktree> <run> <base> <tickets>` |
| `declared` | unchanged | unchanged |

The header comment names the sixth phase and the gate in one sentence each, and says what a project's hook implements for `cut`: on the worktree's branch, one commit that raises the version and writes one changelog entry naming every ticket of `<tickets>` (a comma-separated list of numbers), its own lines on stdout, exit 0 also when there is nothing to release (no commit); any other exit is a problem. And for `tag`: tag only when the version changed.

**Effect on the router's step 6 (*Open PR*, fenced F3, not changed).** Under `per-run` the check prints the per-run line and exits 0, which step 6 already handles ("Exit 0: open the PR, and say the hook's line in the stage summary when it printed one").

**Worked example** (a fixture repository whose `origin/main` holds `release-hook: scripts/h.sh` and a hook that echoes its arguments):

```
$ bash release-hook.sh check "$W" 7 origin/main            # factory.md has no release: line
release: per-run (the release is cut at the run close)
$ bash release-hook.sh tag "$W" 7 origin/main item/7       # the hook runs in both modes
phase=tag id=7 base=origin/main extra=item/7 cwd=w
$ bash release-hook.sh cut "$W" 46 origin/main 7,8         # per-run: the hook gets the tickets as <extra>
phase=cut id=46 base=origin/main extra=7,8 cwd=w
```

With `release: per-item` on that base, `check` prints `phase=check id=7 base=origin/main extra= cwd=w` (today's line) and `cut` prints `release: per-item (every merge was released; nothing to cut)`.

## 4. The merge train cuts the run's release (`merge-train.sh cut`)

**Seam:** `bash plugins/factory/scripts/merge-train.sh cut <worktree> <run> <tickets> --approved <time>`. `<run>` is the run ticket's number (`run-state.sh ticket`: the map, or the destination ticket in the direct route). `<tickets>` matches `^[0-9]+(,[0-9]+)*$`, or is the empty string (every ticket the run closed went out in interim releases, step 2a). The header's usage list and the `usage:` line gain the form; the header says what it does in the style of the other steps, including the two refusals of exit 4 below and the recovery after exit 5. The other subcommands are unchanged.

**Refusals (exit 2, nothing done):** wrong argument count, no `--approved <time>`, `<run>` not a number, `<tickets>` neither empty nor in its grammar (stderr `merge-train: the tickets must be numbers separated by commas`), the main checkout, a branch other than `settle/<run>`.

**Steps, in order:**

1. Rebase on `origin/main` (the existing step; the worktree was made from `origin/main`, so it is normally a no-op). A clash: exit 3, as today.
2. **The branch must be empty** (security M1). When `settle/<run>` holds any commit beyond `origin/main` (`git rev-list --count origin/main..HEAD` is not 0): `release refused: settle/<run> holds <n> commits beyond origin/main; the release is cut only on a fresh settle worktree -- worktree kept: <worktree>`, exit 4; the hook is not run, nothing pushed, nothing removed. (`<n>` is the count; this is also what a re-run after exit 5 meets, step 4.)
   2a. **No ticket left** (QA F1). `<tickets>` empty: `cut: no ticket left after the interim releases; nothing to cut`, then step 3's lines and clean-up, exit 0; the hook is not run.
3. `release-hook.sh cut <worktree> <run> origin/main <tickets>`; its lines pass through. A non-zero exit: `release: the release hook stopped with exit <rc>` unless the hook's exit was 4, then exit 4; nothing pushed, the worktree kept.
   3a. **At most one commit** (security M1). After the hook, `origin/main..HEAD` holds 0 or 1 commits. More than 1: `release refused: the release hook made <n> commits; one release commit is allowed -- worktree kept: <worktree>`, exit 4, nothing pushed, nothing removed.
   3b. **Nothing to release.** 0 commits (no change, per-item, or no hook): `nothing to release for run #<run>`; the worktree and the **local** branch `settle/<run>` are removed, **never a remote branch** (security M2: this path pushed nothing, so a remote `settle/<run>`, for example the settle round's with an open PR, is not the cut's); `done release <run> -- nothing to release`, exit 0. A clean-up that did not finish: today's `clean-up of <run> did not finish: …` line, exit 6.
4. Push the branch (`git push -u`), create its pull request with `gh pr create --base main --head settle/<run>` (title `#<run> release`, a body made of fixed words and numbers only: the run and the tickets), and merge it with `gh pr merge settle/<run> --merge`. What is pushed and merged is the one release commit of step 3a and nothing else. A failed push, create or merge: `merge failed: …` and the failed call's output on stderr under its header (the #323 form), worktree and branch kept, exit 5.
   **Recovery after exit 5** (code review on #347; the architect's two-way door, rejected: a re-run that skips the hook and the PR creation when the branch already holds a commit, because the merge train cannot tell a release commit from any other and step 2 would then let a foreign commit through): a re-run on the same worktree does not resume; step 2 refuses it (the branch holds the release commit). The release is redone from a fresh settle worktree: the lead removes the worktree (`git worktree remove <worktree>`), the local branch (`git branch -D settle/<run>`) and, only when the failed call was `gh pr create` or `gh pr merge` (so the cut's own push succeeded), the remote branch (`git push origin --delete settle/<run>`, which closes its open pull request); after a failed push a remote `settle/<run>` is not the cut's and stays, and the lead names it to the person. Then it asks the person the release question again, and on yes starts over at `worktree.sh add settle <run>`. `references/release.md` says so (§6.2).
5. `released <run>: PR of settle/<run> (approved <time>)`; then `release-hook.sh tag <worktree> <run> origin/main settle/<run>` (its lines pass through); then the clean-up of the worktree and the branch, local and remote (the cut pushed it in step 4), with today's lines and today's exit 6 when the tag or the clean-up did not finish.
6. Last line `done release <run> -- the lead reports the release`, exit 0.

The hook's `check` and `prepare` are not called by `cut`. The exit codes are today's set: 0, 2, 3, 4, 5, 6.

**Worked examples of the refusals and the empty list** (a fixture with a hook, `release: per-run`, run 9):

```
$ bash merge-train.sh cut "$W" 9 2,3 --approved T     # settle/9 already holds one unreviewed commit
rebase ok: settle/9 on origin/main
release refused: settle/9 holds 1 commits beyond origin/main; the release is cut only on a fresh settle worktree -- worktree kept: <W>
exit 4                                                  # no PR created, the remote unchanged, the worktree and branch kept
$ bash merge-train.sh cut "$W" 9 "" --approved T      # every ticket went out in interim releases
rebase ok: settle/9 on origin/main
cut: no ticket left after the interim releases; nothing to cut
nothing to release for run #9
done release 9 -- nothing to release
exit 0                                                  # worktree and local settle/9 gone; a remote settle/9 is untouched
```

The `rebase ok:` line is today's line of the rebase step; `<W>` stands for the worktree path the fixture fixes.

**4.4 Per-item equality.** With `release: per-item` declared, `merge-train.sh run` prints, line for line, what it prints today for the same fixture (the cases of `tests/factory/test_merge_train.sh`). Fields stamped per call: the approval time (pinned by `--approved`) and the worktree path (fixed by the fixture); the tag names follow from the fixture's versions. No other field varies.

**Worked example** (this repository's hook, run #346, tickets #347 and #348, main at 3.14.0 tagged):

```
$ bash merge-train.sh cut .claude/worktrees/settle-346 346 347,348 --approved 2026-12-01T10:00Z
rebase ok: settle/346 on origin/main
cut: 3.14.0 -> 3.15.0 (standard work changed), tickets #347 #348
released 346: PR of settle/346 (approved 2026-12-01T10:00Z)
tag factory-v3.15.0
cleaned 346: worktree and branch settle/346 removed
done release 346 -- the lead reports the release
```

The `cut:` and `tag` lines are the hook's (§5), not the merge train's.

## 5. This repository's hook: the `cut` phase (`scripts/release.sh`)

**Seam:** `bash scripts/release.sh cut <worktree> <run> <base> <tickets>`. The header gains the phase in the style of the others. `check`, `resolve`, `prepare` and `tag` are unchanged, byte for byte in what they print.

**Behaviour:**

1. Refusals (exit 2, usage on stderr): `<run>` not a number, `<tickets>` not `^[0-9]+(,[0-9]+)*$`.
2. `<old>` is the version at `<base>`. Not `MAJOR.MINOR.PATCH`: `cut: the version at <base> is not MAJOR.MINOR.PATCH`, exit 4.
3. The last release is the tag `factory-v<old>`. When the worktree does not have it, it is fetched from `origin`. Still absent: `cut: no tag factory-v<old>; cannot tell what is unreleased`, exit 4.
4. `check-bump.sh factory-v<old>` in the worktree (its classification, unchanged, reads every factory path changed since the last release and the `Release: major (<reason>)` declarations added since):
   - `pass: no factory paths changed`: `cut: no factory change since factory-v<old>; nothing to release`, exit 0, no commit.
   - a refusal: `<new>` is the version in its brackets, `<level>` the level it names, `<what>` the text between `refuse: ` and `; plugin.json version`.
   - exit 2, or a pass of any other form: `cut: check-bump failed: <its first line>`, exit 4.
5. The changelog's unreleased entries are the headings `^## factory unreleased \(#([0-9]+)\)$`. None: `changelog: no '## factory unreleased (#<id>)' entry in CHANGELOG.md; the docs-writer adds one per item`, exit 4.
6. They become one entry, at the place of the first of them; the others are removed from their places, nothing else of the file moves:

   ```
   ## factory <new> (#<a>, #<b>, …)

   Release: `<new>`, a **<level>** release cut at the close of run #<run> (<what>).

   ### #<id of the first unreleased entry>

   <its body, without leading or trailing blank lines>

   ### #<id of the next>

   <its body>

   Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on <YYYY-MM-DD>: standard `<sha>`, tooling `<sha>`.
   ```

   The heading names the union of `<tickets>` and the ids of the unreleased entries, each once, in ascending number, separated by `, `. The `### #<id>` parts keep the file order. The date is `date -u +%F`; the fingerprints are those `plugins/factory/scripts/fingerprint.sh plugins/factory` prints in the worktree after the version is raised (it fails: `cut: fingerprint failed`, exit 4).
7. The manifest version becomes `<new>` (the edit `prepare` makes). One commit, `#<run> factory: release <new> (run #<run>)`, holding the manifest and the changelog only.
8. After the commit, `check-bump.sh factory-v<old>` must pass, the changelog must hold exactly one `## factory <new> ` heading and no `## factory unreleased` heading; else `cut: the release does not check after the commit`, exit 4.
9. stdout: `cut: <old> -> <new> (<what>), tickets #<a> #<b> …` (the heading's tickets), exit 0.

**5.3 `tag` after an item's merge under per-run.** Unchanged: it tags only when the manifest version differs from `<base>`'s, so it prints nothing and tags nothing after an item that raised no version.

**Unchanged and why.** `scripts/check-bump.sh`, `scripts/release-lib.sh` and `scripts/release-class.sh` are not changed. The cut uses `check-bump.sh` with the last release's tag as its base, and through it `release-lib.sh`'s one classification; `release-class.sh` keeps its answer, whose version is, under `per-run`, the lowest the run's release can take (§10 says so). `tests/factory/test_release_split.sh` replays `check-bump.sh` and `release-class.sh` on this repository's history and requires the same answers; a mode-dependent answer would fail it on every commit that holds this repository's `docs/agents/factory.md`.

**Worked example** (a fixture repository; `origin/main` at `1.1.0`, tagged `factory-v1.1.0`; since the tag, item #2 added `plugins/factory/agents/x.md` and item #3 changed `plugins/factory/scripts/s.sh`, both merged without a bump). The changelog before:

```
# Changelog

intro

## factory unreleased (#3)

s.sh prints its lines in order.

## factory unreleased (#2)

x.md is new.

## factory 1.1.0 (#1)

old
```

`bash scripts/release.sh cut "$W" 9 origin/main 2,3` prints `cut: 1.1.0 -> 1.2.0 (standard work changed), tickets #2 #3`, exits 0, and leaves one new commit; the manifest reads `1.2.0` and the changelog:

```
# Changelog

intro

## factory 1.2.0 (#2, #3)

Release: `1.2.0`, a **minor** release cut at the close of run #9 (standard work changed).

### #3

s.sh prints its lines in order.

### #2

x.md is new.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-01: standard `<64 hex>`, tooling `<64 hex>`.

## factory 1.1.0 (#1)

old
```

The date and the two fingerprints are stamped per call: a test compares them by form (`[0-9]{4}-[0-9]{2}-[0-9]{2}`, 64 hex digits), or the fingerprints against `fingerprint.sh` run on the result.

## 6. The run close (step 9.3a and `references/release.md`)

### 6.1 `references/run-close-run.md`: one added line

Between item 3 (*The settle round*) and item 4 (*The feedback offer*) of step 9, this one line, word for word (proof A of `test_run_split.sh` reads it from the allow-file of [347-release](347-release.md) §4, row 6):

```
3a. **The release** (`references/release.md`): under `release: per-run` (the default; `bash "${CLAUDE_PLUGIN_ROOT}/scripts/factory-config.sh" release`), with a release hook declared and at least one item closed in the run, ask the person, then have the integrator cut one release over what merged, and say its lines in the report of 9.5. When it is skipped, say why in one line. A stopped run that reaches this step releases too.
```

No other line of `run-close-run.md` changes (each changed line counts against the allowed-missing cap of proof A, which is full).

### 6.2 `references/release.md` (new)

A reference of the run skill outside the `run-*.md` set, so the split proof and the run-size cap do not read it. Its first three lines follow the other references: `# Run skill: the release (step 9.3a and an interim release)`, a blank line, then a line starting `Read this at step 9.3a of the run close, and when you cut an interim release during a run.` that also says `${CLAUDE_PLUGIN_ROOT}` is not substituted here (the sentence of the other references, naming the `Plugin root:` line). It names no `references/run-…` file. Its rules, each with the key phrase a test may look for (the phrase appears word for word; the rest of the wording is the developer's):

| Rule | Key phrase |
|---|---|
| The mode comes from `factory-config.sh release`; `per-run` is the default and the same as no line | `per-run is the default` |
| Under `per-item` nothing is released at the close: every merge was released by the hook in the merge train; the close report says `release: per-item (every merge was released)` | `every merge was released` |
| No `release-hook:` line (`release-hook.sh declared` exits 1): nothing to release; the report says `release: no release hook` | `no release hook` |
| The run closed no item (`run-state.sh items` prints nothing): the report says `release: nothing merged in this run`; a release the person declined, or the work of a run that closed none, goes with the next run that closes an item | `nothing merged in this run` |
| When: after the settle merge of 9.3, or after 9.2 when the run has no settle round; before 9.4 | `after the settle merge` |
| The tickets: `run-state.sh items` minus every `#<n>` of the run's interim releases (`run-state.sh interim-releases`, §7) | `minus the tickets of the interim releases` |
| No ticket left after that subtraction (every ticket the run closed went out in interim releases): in *When nothing is cut at the close*; no question, no worktree, no cut; the report says `release: every ticket went out in an interim release`. Should a cut still get an empty list, it prints `cut: no ticket left after the interim releases; nothing to cut` and exits 0 (§4 step 2a) | `every ticket went out in an interim release` |
| The person's yes first, asked in the session: `Release what this run merged (#<a>, #<b>) as one version: cut, merge and tag it?` Silence, a timeout or a default is no answer (F1). The question is a `person` row of the Run waits table, written with `run-state.sh add-run-wait` when the answer is read | `cut, merge and tag it?` |
| On no: the report says `release: declined by the person`; nothing is cut | `declined by the person` |
| On yes: `worktree.sh add settle <run>` (the run close's worktree, protocol *Your place*; after the settle merge its branch is gone, so the same name is free), then a role task for the integrator with `Approved: <time>`, the run ticket's number, that worktree and the tickets; the task is a sub-issue of the run ticket (the map in the map route; protocol *Messages*, §11.2) | `a role task for the integrator` |
| The integrator runs `merge-train.sh cut`; on `done release <run>` the lead writes the hook's `cut:` and tag lines in the report of 9.5; on any other exit the worktree stays and the lead puts the line to the person | `done release` |
| After a failed release (exit 4 or 5): the same worktree is never cut again. To redo it, the lead removes the worktree, the local branch `settle/<run>` and, when it exists and the failed cut pushed it, the remote branch (deleting it closes the release's open pull request), asks the person the release question again, and on yes starts over with a fresh settle worktree (§4, *Recovery after exit 5*). A refusal of step 2 (the branch already held commits) is put to the person as it is: those commits are not the release's | `fresh settle worktree` |
| The release PR holds only the version and the changelog the hook wrote; it has no QA or security stage, like the version bump the merge train adds after an item's approval | `only the version and the changelog` |
| A stopped run: on yes at 9.0 the close runs 9.3a like any close; on no nothing is written and the release waits for the close that follows | `A stopped run releases` |
| An interim release: §7 | `interim release` |

### 6.3 A stopped run

Step 9.0 is unchanged: on yes it runs 9.1 to 9.5, so 9.3a with them. The budget reached (step 8.11) enters step 9 like an empty backlog. On no at 9.0 the run is not closed, and nothing is released until it is: the release is part of the close, not of the stop (decision D4 of the result).

## 7. The interim release, and the line #348 reads

**Rule** (in `references/release.md`): during a run, between merges (no merge train running), the lead may cut a release of what has merged so far, for example an urgent fix, with the same steps as §6.2 (the person's yes, the settle worktree, the integrator's `merge-train.sh cut`); only under `per-run` (under `per-item` every merge was released). Afterwards it says so in one line in the session, and appends one entry to the run ticket's Factory run section, scanned before posting:

`- interim releases: <entry>[; <entry>]…`, written after `- closed in this run:` when the line is absent. `<entry>` is `<version> #<a>[ #<b>]… (<reason>)`: the version the hook's `cut:` line names, the tickets it names, and the reason in one line holding no `;`, `(`, `)`, `|` or newline.

**Seam for slice #348** (the A3's interim-release line is #348's; this slice only records): `bash plugins/factory/scripts/run-state.sh interim-releases <body file>`.

- Reads the `- interim releases:` line of the `## Factory run` section only (as every other field).
- Value `none`: prints nothing, exit 0.
- Otherwise splits on `; ` and prints one entry per line, exit 0, when every entry matches `^[0-9A-Za-z][0-9A-Za-z.+-]* #[0-9]+( #[0-9]+)* \([^;()|]+\)$`.
- An entry that does not match: nothing on stdout, stderr `run-state: interim releases entry <k> is not in its format` (`<k>` counts from 1; the entry is not echoed), exit 2.
- No such line: exit 3; no section: exit 1; moved: exit 4 (the existing codes of the field reader).
- `start` is unchanged: a new run's section has no such line.

**Worked example.**

```
## Factory run

- started: 2026-12-01T09:00:00Z
- closed in this run: #350 https://…, #352 https://…, #353 https://…
- interim releases: 3.14.1 #350 (urgent fix of the merge gate); 3.14.2 #352 #353 (the person asked for it)
```

`run-state.sh interim-releases body.md` prints `3.14.1 #350 (urgent fix of the merge gate)` and `3.14.2 #352 #353 (the person asked for it)` on two lines, exit 0. At the run close the tickets are `run-state.sh items` minus `#350 #352 #353`.

## 8. The integrator agent (`plugins/factory/agents/integrator.md`, its release part only)

Slice #349 changes the same file afterwards for bundling; this slice touches only these places:

- **Frontmatter `description`**: the parenthesis of the merge-train duty becomes `(rebase, ADR number, the project's release step, merge, clean-up)`, followed by `, and at the run close to cut the run's release`. The rest of the description is unchanged.
- ***Merge train***, the sentence on the release hook: adds that under `release: per-run` (the default) the hook's check and prepare are not run at an item's merge, and the script prints `release: per-run (the release is cut at the run close)` in their place.
- **New section `## The run's release`** after *Merge train*: the lead gives `Approved: <time>` (the person's yes to the release question), the run ticket's number, the settle worktree and the tickets. Without `Approved:` write `Status: blocked` and stop. Run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/merge-train.sh" cut <worktree> <run> <tickets> --approved <time>` once, copy its lines into the result, and on any exit but 0 stop and keep the worktree, as in *Merge train*. You write no file but your result and make no tracker write; the script's pull request and merge are its own steps, as in *Merge train*.
- ***Done***: one item, `The run's release, when briefed, has the script's lines in the result, or the train stopped with the worktree kept.`

The sentences other tests pin stay as they are (`never merge a slice the lead did not mark approved`, `Keep the worktree`, `the lead sets the card Done`, `no proof, no merge`, …; [347-release](347-release.md) §4).

## 9. Setup: the template, the skill and `board.sh finish`

- **Template** (`skills/setup-factory-skill/assets/factory.md`): a new section directly after `## Release hook`:

  ```
  ## Release mode

  release: per-run

  `per-run` (the default, and the same as no line): an item merges without a release step, and the integrator cuts one release over everything the run merged at the run close, also when the run is stopped. `release: per-item`: every merge is released by the release hook in the merge train. Without a release hook neither mode releases anything.
  ```

  The *Release hook* paragraph's phase list becomes `` `check`, `resolve`, `prepare`, `tag`, `cut` `` and gains one sentence: `Under release: per-run the factory runs check and prepare at no merge, and cut at the run close.` (with the code spans the file's style gives). `No line means no release step` and `` `release-hook: <path of a script in this repository>` `` stay word for word (pinned).
- **`board.sh finish`**: adds the `## Release mode` section with `release: per-run` when the file has no `^release:` line; an existing line is kept; the section is never written twice (the rule it follows for `## Run budget`). **Where:** directly before the `## Tracker` heading, as `## Run budget` is placed (`board.sh` line 545 today); when `finish` writes both, `## Run budget` comes first and `## Release mode` second, then `## Tracker`. Never at the end of a file that has a `## Tracker` heading: `test_board_script.sh` `ac41` compares the file from `## Overrides` to its end (QA measured this on #347). Only a file without a `## Tracker` heading gets the section at its end, the fallback `## Run budget` already has (line 556). Its header says so.
- **Setup skill** (`skills/setup-factory-skill/SKILL.md`): the two sentences that list what `board.sh finish` adds (the 1.x bullet and step 6) name the `## Release mode` section with `release: per-run`, an existing value kept. One added sentence where the skill speaks of the release hook, or after step 6 when it has no such place: `When the project declares a release-hook:, tell the person that its hook needs a cut phase under release: per-run, or that release: per-item keeps one release per merge.`

## 10. This repository (`docs/agents/factory.md`, docs-writer)

- A `## Release mode` section after `## Release hook`, holding `release: per-run` at column 0 and the template's paragraph (§9).
- ***Releasing the factory plugin***, rewritten to say, in the file's style:
  - **Release class**: unchanged, plus: under `release: per-run` the answer names the class the slice's paths need, and its version is the lowest the run's release can take; the slice itself raises no version.
  - **At *Open PR* and before the merge**: under `per-run` the hook's check is not run (the plugin prints the per-run line); under `per-item`, as today.
  - **In the merge train**: a clash in the changelog is resolved as today (both entries kept, the branch's above main's); the version is raised and tagged at a merge only under `per-item`.
  - **At the run close** (new bullet): the integrator's merge train runs the hook's `cut` in the run close's worktree: the base of the class is the tag of the version on main, `check-bump.sh` against it names the level, the version is raised once, the `## factory unreleased (#<id>)` entries become one `## factory <version> (#<a>, #<b>)` entry with its `Release:` line and the fingerprints, one commit, one PR, one merge, one tag `factory-v<version>` (§5).
  - **The changelog entry**: under `per-run`, each item that changes the plugin adds `## factory unreleased (#<id>)` with what changed for the person; no `Release:` line except a declaration `Release: major (<reason>)`, no fingerprints (the cut writes both). Under `per-item`, as today.
  - **A run frozen on a release before 3.14.0** merges per item whatever this file says (its merge train knows no mode); its `prepare` still turns an `unreleased` heading into the version (it matches `## factory <anything> (#<id>)`).
  - The fixed-scheme bullet (tag scheme, fingerprint label, andon kind 6, the hansei `release` field) is unchanged.

## 11. The protocol: the integrator's *Shell* line, the parent of the release task

The person chose B on the decision card of [#347](https://github.com/WimSuenens/agent-plugins/issues/347#issuecomment-7263086407): the integrator's fenced shell line (F6) names the run's release, always after the person's yes (F1 unchanged). ADR 0027 records it in its section *The integrator's shell line for the run's release*. Two places of `plugins/factory/references/protocol.md` change; no other line of the file does.

### 11.1 *Shell*: the integrator's line

**Seam:** the `- **integrator**` bullet of `## Shell` (line 45 today). It becomes, word for word:

```
- **integrator**: read the tracker and git, run `scripts/integrator.sh plan` on a board snapshot, and, for a slice or the run's release the lead marks approved, run `scripts/merge-train.sh` (the lead decides approval with `scripts/merge-gate.sh`, and asks the person for the run's release; it rebases, bumps, merges, tags and cleans up that slice, or cuts that release). Nothing else: no tracker writes (the lead sets the card Done), no processes started, and no file but your result.
```

**Behaviour:** the integrator may run `merge-train.sh cut` (§4) for the run's release, on the lead's role task that carries `Approved: <time>`; everything else of its shell is as before. The fence fixture of the *Shell* section and the shell-scope check follow ([347-release](347-release.md) §4, rows 7 and 8).

### 11.2 *Messages*: the parent of the release task

**Seam:** the first paragraph of `## Messages` (line 62 today, `A **role task** is one spawn …`). After its second sentence (`… and the rest is the brief or the feedback below.`), this one sentence is added, word for word, separated by one space; the rest of the paragraph is unchanged:

```
The one exception to never the map is the integrator's role task for a release of the run (at the run close, or an interim release): it is a sub-issue of the run ticket, which is the map in the map route and the destination ticket in the direct route.
```

**Behaviour:** the lead links the integrator's release task (§6.2, §7) to the run ticket (`run-state.sh ticket`); every other role task keeps its parent (the slice ticket, or the frontier ticket in a frontier round). The test copy of the protocol without *Tests* moves with it ([347-release](347-release.md) §4, row 9).

### 11.3 The tracker operation *Link role task*

**Seam:** the `T-link` bullet of `## Factory operations` in `plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md` (line 23, developer) and in this repository's `docs/agents/issue-tracker.md` (line 63, docs-writer). Its last sentence becomes, word for word, in both files:

```
The parent is the slice ticket (the frontier ticket in a frontier round, never the map; the run ticket for the integrator's release task, protocol *Messages*).
```

The two files keep the same bullet (the setup copies the template's section). The command is unchanged.

## 12. ADR 0027 and the glossary (architect)

- `docs/adr/0027-a-project-releases-once-per-run-by-default.md`: `status: accepted`, with the section *The integrator's shell line for the run's release* (the person's choice B, citing the decision comment on #347; the options A and C rejected). Decisions 1 to 4 and the considered options are unchanged. Done in this contract's round 2.
- `CONTEXT.md`, *Worktree folder*: the settle-round worktree is also where the run's release is cut (one clause). *Role task*: the integrator's release task is the one role task under the run ticket (one sentence). *Release mode*, *Release* and *Integrator* already state this slice's rules.

## 13. What QA tests (scenarios)

Each scenario runs on fixture repositories with a bare `origin` and a fake `gh` (`pr create`, `pr merge`, `pr view` handled), as `test_merge_train.sh` does; no real factory release is cut (the ticket's *Deliberately faked*).

| # | Scenario | Expected |
|---|---|---|
| S1 | A project with a hook and **no `release:` line**: `merge-train.sh run` on an item that changed a factory path without a bump | stdout holds `release: per-run (the release is cut at the run close)`; main's version unchanged; no new tag; the item merged |
| S2 | The same with **`release: per-item`** | today's lines and effects: `bump: …`, the entry moved, `tag …` (the existing `test_merge_train.sh` cases with the line added) |
| S3 | **Three items** (#2, #3, #4) merged under per-run, each with its `## factory unreleased (#<n>)` entry; then `worktree.sh add settle 9` and `merge-train.sh cut <it> 9 2,3,4 --approved <t>` | exit 0; main's version raised once (one level, from the classes of all three); exactly one `## factory <v> (#2, #3, #4)` heading and no `unreleased` heading; exactly one new tag; last line `done release 9 -- the lead reports the release` |
| S4 | **A stopped run**: two of the three items merged; `cut … 2,3` | one release naming #2 and #3; plus key phrases `A stopped run releases` in `references/release.md` and `A stopped run that reaches this step releases too` in `run-close-run.md` |
| S5 | `cut` with nothing to release (no factory change since the tag) | `cut: no factory change since factory-v<old>; nothing to release`, then `nothing to release for run #9`, `done release 9 -- nothing to release`, exit 0, no PR, no tag, worktree gone |
| S6 | `cut` under `per-item` | `release: per-item (every merge was released; nothing to cut)`, then S5's last two lines, exit 0 |
| S7 | Refusals | §2's exit 5 cases; §4's exit 2 cases; §5's exit 4 cases (no tag, no unreleased entry) with nothing pushed |
| S8 | The interim seam | §7's example and one bad entry (exit 2, entry number named, no echo) |
| S9 | Setup | the template's `release: per-run` read by `factory-config.sh release`; `board.sh finish` on a file without the line adds it once, directly before `## Tracker` (after `## Run budget` when it adds both), and keeps an existing `release: per-item` |
| S11 | `cut` on a branch that already holds a commit (security M1 probe: one unreviewed commit on `settle/9`, also under `per-item`) | `release refused: settle/9 holds 1 commits beyond origin/main; …`, exit 4; the hook not run; no `gh pr create` or `gh pr merge` in the fake's log; nothing pushed; worktree and branch kept |
| S12 | A hook whose `cut` makes two commits | `release refused: the release hook made 2 commits; one release commit is allowed -- worktree kept: …`, exit 4; nothing pushed |
| S13 | Nothing to release while a remote `settle/9` exists (security M2 probe: the remote holds a commit, a fresh local `settle/9` from `origin/main`, no hook) | `done release 9 -- nothing to release`, exit 0; the worktree and the local branch gone; the remote `settle/9` still holds its commit |
| S14 | Recovery: `cut` with `gh pr merge` failing (exit 5), then the same `cut` again on the same worktree | first exit 5, worktree and branch kept; the second run is refused by step 2 (exit 4), the hook is not run a second time; key phrase `fresh settle worktree` in `references/release.md` |
| S15 | Empty ticket list (QA F1): `cut "$W" 9 "" --approved T` | §4's worked example: `cut: no ticket left after the interim releases; nothing to cut`, `done release 9 -- nothing to release`, exit 0, the hook not run; key phrase `every ticket went out in an interim release` in `references/release.md` |
| S10 | The protocol (§11) | the *Shell* section equals its fence fixture (§11.1's line in it); `protocol.md` holds `The one exception to never the map is the integrator's role task for a release of the run`; the template's `T-link` bullet holds `the run ticket for the integrator's release task` |

The text rules (§6.2, §8, §9, §10, §11) are tested with one key phrase per rule, as the research on #343 recommends; exact pins only for the grammars a script reads (§2, §3's lines, §4's lines, §5's heading and lines, §7's entry).
