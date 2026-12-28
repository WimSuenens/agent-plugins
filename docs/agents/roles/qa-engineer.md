# Role file: qa-engineer

Project rules, checks and knowledge for the qa-engineer role, kept under version control. Only the qa-engineer role reads this file and its skills folder, `docs/agents/skills/qa-engineer/`.
It may add rules, checks and knowledge. It never lifts a protocol guard, an ownership rule or a one-way-door rule; such a line has no effect and the lead reports it.

## Rules and checks

- Site acceptance suite (`tests/site/`): fixtures are builds of a copy of `apps/site` (`lib.siteCopy` + `buildCopy`, node_modules symlinked, a build is about 2 s); never edit the real pages. Expected pages, tree, breadcrumbs, see-also and counterparts come from `oracle.mjs` reading `src/data/pages.mjs`, never from a typed-in count.
- Before the build exists, validate new site tests against a throwaway reference site in the scratchpad (copy of repo `tests/`, `apps/site`, `plugins/`, `.github/`), then kill-test it with 3 to 6 one-line mutants.

## Knowledge

- Reference-build trap (188): a contract pair can contradict (a11y rule "nav must hold a link" vs a breadcrumb that is one plain item); the reference build is where it shows. Ask the lead before pinning either side.
- A source-scan test for "no hard-coded URLs" must look for quoted URL strings (`"reference/"`, `/agent-plugins/`), not bare slugs: slugs are legitimate data keys (component keys, model calls). Keep a control that the scan can fail.
- Helpers shared by two site test files go in a non-`.test.mjs` module (`oracle.mjs`, `oracle-agents.mjs`): importing one test file from another registers its tests and hooks again.
- Run the site suite as `node --test --test-concurrency=1 tests/site/*.test.mjs` (a directory argument runs nothing; the whole suite takes about 4 minutes). A loader written as a plain `.mjs` is tested directly by `import()` for exact messages, and through `PLUGINS_DIR` builds for the page.
- A worktree has no `apps/site/node_modules` until `npm ci` there; a throwaway reference worktree can symlink it.
- Order refusals across A3 versions (286): when a new version inserts keys in the middle of the template order, a fixture that moves an old key changes which key is flagged `out of order` under one order track. Check it on the reference build and ask; 286 settled it with two tracks (old keys as on main, new keys from the old track's position, bounded by the first key after the group, not the next key inside it).
- A de-duplication fixture for an ordered, de-duplicated list must also tell first-seen from last-seen: in one slot put a reason twice before a new one (a, a, b), in another a, b, a. Kill-test with no-dedup, wrong separator, sorted and last-seen mutants.
- Before the build, a refusal check that expects `exit 2` passes vacuously, because an unknown subcommand also exits 2 with usage. Pair it with a positive check of the same subcommand, and say so in the result.
- An awk helper that moves a key line up must read that line first (`-v g="$(grep …)"`). Capturing it while streaming finds it empty when the target line comes earlier.
- `paths.sh check` takes the contract files as arguments (`contracts/<id>-*.md` unquoted, expanded by the shell); a quoted glob exits 2 `unreadable`. The `docs/requirements/<id>-` ignore is a prefix. From factory 3.13.0 (#317) the check line also ignores the prefixes `reviews/qa-<id>-` and `reviews/security-<id>-`, so a proof file `reviews/qa-<id>-<name>` is allowed (the dash keeps item 12 apart from 123); an item frozen on an older plugin still ignores only `reviews/qa-<id>.md`: keep proof as sections inside the verdict file there.
- The merge gate needs every `## Criteria` line to link a proof item of the artefact's kind (instruction-markdown: `scenario-transcript`) and status `pass`; post-merge criteria go under `Human-only criteria:`, not under `## Criteria`.
- A split allow-file change (test_run_split.sh): a line an earlier slice pinned and this slice rewords moves out of the earlier `sliceN-added.txt` into this slice's file, or `a2b` fails; the `a0` and `a3` caps both move.
- Inside `$( … )` a `case` arm such as `"$2"*)` ends the substitution early (bash parse error): put the `case` in a helper function and call that.
- merge-train.sh: a successful `run` prints nothing on stderr (measured on 3.12.0, #326); the worktree.sh notice in the test's `slice()` goes to the terminal, not to the run's stderr.
- Size pins (run-size-cap in test_slice3_table, the walk slacks in test_slice4_text): measure on the reference build before the build, set from the built figure at verification (`wc -c` of `run_all_file`; Heavy bound = today + run-route.md + router growth + slack). #326's built figures equalled the reference build to the byte.
- The memory guard hook refuses any Bash command whose text names the role-files folder path, even inside a heredoc of a verdict; write such text with the Write tool into the scratchpad and assemble from there, or name "other roles' role files" without the path.
- Forcing merge-train rebase paths: an untracked file that a later branch commit adds (commit adds N, next commit removes N, then an untracked N) makes every `rebase --continue` and `--skip` fail with no unmerged file, so the loop reaches its 100-step abort in a 3-commit repo; a project hook (`release-hook:` script, `resolve` taking `--ours`) empties a commit. A failed `git branch -D` (worktree kept by an untracked file) prints a path, for home-prefix checks with `HOME=$T`. git 2.39 drops a commit emptied by a resolution on `--continue` itself.
- A contract line that starts with a list number (`3a. ` in #347) can trip a count pin that is not in the pin table (`test_gemba.sh` `t12-no-second-numbered-walk-in-skill` counts `^3a\. ` in the whole run skill). On the reference build, grep the suite for the new line's leading token too, not only for its words.
- `board.sh finish` placement (#347): `test_board_script.sh` `ac41-overrides-section-unchanged` compares from `## Overrides` to the end of the file, so a section appended at the end of factory.md fails it; a new section goes before `## Tracker`, as `## Run budget` does.
- Release-cut fixtures (#347, `test_release_mode_347.sh`): the fixture plugin needs `skills/run/SKILL.md` and `scripts/fingerprint.sh` (the cut runs the fixture's own fingerprint); make all item worktrees before the first merge, or no changelog clash reaches the hook's `resolve`.
- ci-steps fixtures: GitHub YAML varies in indentation (4-space jobs, a step list at the indent of `steps:`, a key before `run:`) and carries trailing comments; a parser fixture set needs each, not only the 2-space house style (#326 escaped two high defects this way).
- `bash tests/run.sh` ends with `ALL PASSED` or `FAILURES` (not `FAILED`); a wait loop must match those, and the whole suite takes about 5 minutes. When a criterion waits on another role's files (#347: the docs-writer's), split the criterion, mark that half `block` with the waiting checks named, and say the block has that one cause.
- `git rev-parse <name>` of a missing ref prints the name on stdout (exit 128), so a "ref exists" fixture check passes vacuously: use `rev-parse --verify -q refs/heads/<name>`. A probe that needs a foreign remote branch makes it with `commit-tree` and a push of `<sha>:refs/heads/<name>`, not by reusing a branch an earlier step of the same build may already have deleted (#347 S13).
- Verdict criterion lines (#347): the merge gate reads everything up to the first colon as the id and the next word as the status. A criterion text holding a colon (`release: per-run`, `decision B: …`) is read as a verdict such as `is`. Keep colons and pipes out of the text before `: pass`. For instruction-markdown, every criterion links the scenario-transcript item, so write P2 as numbered walks, each naming the criteria it covers. Before hand-back, check with `merge-gate.sh check <pr> … --qa-file reviews/qa-<id>.md --kind <kind>` (it makes read-only gh calls; exit 10 with only the always-human reason is the target).
- A contract table of "one-line edits of the worked example, stdout exactly" can contradict a cross-line check the same contract adds (#348: `series and release: three` also makes the interim line's `in series 3.12` differ). Run every edit row on the scratch reference before pinning, and ask the lead which reading holds.
- A shell helper that does `IFS=… read -r a b …` inside a `while read … a b` loop overwrites the loop's variables (bash has no block scope): declare them `local` in the helper (#348: the session release became the last record's).
- When a rule change moves replay goldens (#348, series across minors), keep the old records and recompute their expectations, and add a variant with the new trigger (a person's-start A3) that keeps the old expectations, so the old mechanism (history headings, carry-over) stays covered. Ledgers that state a derived value (a series) should state its input (a release plus the starts) so the rule is measured, with a contrast that drops the trigger.
- `tests/site/section.test.mjs` AC-9 is a #225 branch-scope check (no `plugins/` or `.github/` path in the diff to main): it fails on every branch that touches `plugins/`, passes on main by construction, and is in no CI job. Report it as a low finding outside the slice, not a block (#348 F1).
- `merge-gate.sh check` also reads the PR's CI state and the PR description's Proof section; with CI pending or no Proof section it prints those reasons beside the always-human one. They are the lead's, not the verdict file's: judge the file by its `verdict read:` line (#348).
- Never run two `bash tests/run.sh` at once in one worktree (current build and a `FACTORY_ROOT` reference side by side): `test_obeya_app.sh` builds in the same app folder and fails with `FAIL: npm run build`. It passes alone (#348 round 3).
- A new refusal that fires on a malformed line can also fire on an older contract row that malformed the same line for another check (#348: the interim no-series refusal beside the P2 row `series and release: three`). Run the old rows on the scratch reference too, and ask the lead which reading holds.
- Reference build for an extension of an existing script (#349 integrator bundling): a throwaway Python reference in the scratchpad that computes only the new lines and hands a rewritten snapshot to the base commit's script (`git archive <base> plugins/factory/scripts`), behind a two-line wrapper. Expected reds on that reference: header pins of the replaced script (`test_bundle_326` a320) and the changelog fingerprints (`test_lean_rules` ac19). Kill-test it by string-replacing one rule per mutant in the Python file.
- A "today's output byte for byte" criterion: compare with the script of a fixed base commit, extracted with `git archive`, not with `origin/main` (after the merge that compares the script with itself); skip when the commit is not in the checkout.
- Ledger copies (#349): a Waits row's `Held item` is read as `yes` or not by `run-timing.sh`; any other value (an item number) silently drops the wait. The Waits table has no `Notes` column; an origin note goes in `What`.
- `ledger.sh` (#349): every edit prints `ledger: <cmd> done (<file>)` on stdout and leaves `<in>.bak` beside its input, so run it only on a copy under `$T` or the scratchpad (never on a fixture in place), and send stdout to /dev/null when a check reads its exit. It accepts any `--held` word; `run-timing.sh` counts only `yes`. A ledger-copy rule is replayed by running the real `ledger.sh` calls the text names, then `run-timing.sh line`, with the contract's wrong forms as contrasts.
- A snapshot field copied from another record keeps that record's form (#349: `started` from the ledger is `YYYY-MM-DDTHH:MMZ`, every fixture had the seconds form, so a minute-form fallback to board order escaped). Write fixtures in each form the producer writes, a mixed pair, and the items out of board order, so a fallback to board order or a text compare goes red.
- Byte budgets stated in a contract (#350: the router's Light-walk room) are hand counts: build the contract's text on the reference and measure with `wc -c` per line before the developer starts; #350's count was 88 bytes short (step 8.1's edits), which became a question to the lead at the Tests stage. Keep the reference build as a script of exact `rep()` edits (scratchpad `tools/build_ref.py`): a contract rework then means editing two strings, rebuilding in a fresh detached worktree and diffing the router line by line, which regenerates the split pair and re-measures the growth in minutes (#350 round 2: +129, as the architect counted). When a contract gives a line whole, pin it whole (`grep -cxF`), not a prefix.
- A contract's pin table misses pins: run the whole suite on the reference build and move every red that the rule change explains (#350 missed four: a `Kind` row check, the asset's `Kind` rows, one board-event row, the `ac17` "no brief file" rule that ADR 0029 changes for a light item). Name each unlisted pin in the result.
- Proof A of test_run_split for in-place rewording: a `slice<N>-added.txt` / `slice<N>-replaced.txt` pair line for line; ALLOW gets the replaced file; ADDOK drops one occurrence of each replaced line that an earlier slice added, then appends the new lines; `undo<N>` runs before `undo309` in the section checks and f1. Generate both files from the reference router by a line-by-line diff (in-place edits keep the line count).
- Reference build with history (base-commit checks): `git worktree add --detach <scratchpad>/wt HEAD`, apply the reference there, `rsync` the tests in; never `git init` inside a tree whose suite is running (it moved several unrelated reds).
- A home-path prefix written literally inside a test's own regex, or in this file, trips `test_release64.sh` `ac45-no-home-path-or-token-in-changed-files`; rely on `test_standard_text.sh` `path-rule-no-home-path-in-plugin` for plugin files.
- Since #350 round 3 the merge gate runs the full plan check for a plan `plan-check.sh item` reads light, against `docs/agents/factory.md` (origin/main's, else the working tree's of the cwd's repository, else `./`). A gate call that expects `auto-merge` runs in a folder whose factory.md holds the flow table (`fixtures/items350/factory-table.md`, with `fixtures/items350/plan-light.md` the full light plan); never put the table in `$T` itself where other checks rely on its absence (no-kind, no protected-paths file). `plan-check.sh --table <(…)` fails (`flow-size.sh` reads the table a second time): use a file.
- A list split with `tr ',' '\n'` inside `$( … )` loses an empty last part (command substitution strips trailing newlines): a fail-closed role check needs a trailing-comma fixture (`a, b,`) beside an empty middle part (#350 r3 reference build passed every other case).
- Fake `gh api … --paginate --jq` (#350 SEC-1): apply the filter per page file, so a `tail -n 1` outside the filter is what picks the newest across pages; serve `user` and `issues/comments/<id>` from fixed ids so two runs give the same file.
- Widening an allow-list guard over text (`grep -v '<allowed form>'`, #350 pin row 27): cut the allowed occurrence out with `sed 's/<form>//g'` and grep again, rather than dropping the whole line, so a second, unallowed form on the same line still counts; kill-check with that mixed line.
- Regression test for a security finding: kill-check with `FACTORY_ROOT=<git archive of the pre-fix commit>/plugins/factory` (lib.sh honours it), once per rework commit; controls (in-grammar input, the contract's worked example) must stay green on the old build too. A no-echo check greps stderr for the bad text and for other fields of the line.

- Starlight fixture builds (#436): a site copy needs its own `node_modules` (Astro cannot compile Starlight's styles through a link from another top folder). A Tab walk with scripts off ends at the first repeat; never count `a[href]` in advance, hidden ones are no Tab stop. For UI proof, copy `dist` to the scratchpad and shoot through `lib.serve`; prototype files come from `git show prototype/<id>:...`. After any change to page-body markup run all of `pages.test.mjs`: its fixture pages open with a heading, which no real page does (round 2 defect).
- Run the site suite and `tests/run.sh` under `caffeinate -is` (#436 round 3): a closed lid put the machine to sleep, fixture builds hit their 300 s limit and failed with a cut-off log (4 false reds, 64 minutes). A suite far slower than usual: read `pmset -g log` before reading the failures as defects.
- Site on Starlight (#436): content is `src/content/docs/` (English at the top, `nl/`), the shell hooks are read in `lib.readPage` and judged in `oracle.checkPage`; the shell is `shell.test.mjs`, look G `look.test.mjs`. A missing selector costs a 30 s Playwright timeout, so a pre-build run of both files takes several minutes. At targeted depth the lead stopped a throwaway Starlight or HTML reference site as too costly (#436): ask before building one for a large UI change.
- Without a reference site (#456), probe new browser tests on today's build: a `sed` copy in the scratchpad with the "feature applied" assert replaced by setting the attribute, so every in-page reader runs once. Wanted: assertion failures only, and the look-independent checks (order, overflow, contrast) pass. Use `ctx.setDefaultTimeout(5000)` so a missing control fails in seconds. Looks are in `looks.test.mjs`.
- UI verification (#456): read side-by-side composites (prototype, light, dark) rendered by Playwright, not each shot. "Unchanged" is proved by byte-equal screenshots against a build of `git archive origin/main` (its `node_modules` copied with `cp -cR`). A flash shows only in CDP screencast frames of a reload with delayed CSS, not in attribute checks. `reviews/ui-<id>.md` is off-list for the path check unless the brief's paths name it.

- Generated-page tests (#494, Hooks and Manifests): an oracle module reads the plugin JSON itself (`oracle-plugins.mjs`) and the page reader returns structure (sections, events, boxes, rows) so each check names what it compares; fixtures are temp plugins folders built with `buildSite({ plugins })` (the site needs one skill and one agent). Kill-test with a scratch copy of the repo (`git archive HEAD`, `cp -cR` node_modules) and a small python mutant runner that restores each file; a look test that compares whole-style signatures passes a removed rule, so pin structural facts of the direction (D draws no box, G and A do).
- Growing the route list in `lib.mjs` (`ROUTES`) makes every route-walking test cover the new pages and surfaces hidden stale assertions (#494: unique titles over both languages, Branding missing since #471). Run the full browser suite before and after: it takes 15 to 20 minutes, in the background, and tests/run.sh may run beside it (it does not touch apps/site).
- A fixture path shaped like a path under a user's home directory trips `test_release64.sh` `ac45-no-home-path-or-token-in-changed-files`; write fixture paths under `/srv/...`, and do not quote the home-path shape in a note either.
- `paths.sh check` takes contract files, not folders: with no contract, write the item's list as a temporary `Paths:` block (a `shared: none` line ends it) and pass that file. The memory guard hook refuses a command or write whose text names the roles folder, so name the folder in no command; `--own-role-files` already allows the role files of the item's own commits.

## Skills used

## Migrated memory

<!-- migrated: factory-qa-engineer/feedback_clean_checkout.md -->
---
name: verify-in-clean-checkout
description: In a shared factory worktree, run the verdict suite in a temporary detached git worktree at HEAD plus only QA's own test files
metadata:
  type: feedback
---

When another role (developer) may have uncommitted changes in the same item worktree, verify on the committed build: `git worktree add --detach <scratchpad>/wt-qa HEAD`, copy only QA's changed test files in, run the test suite there (set any env vars the suite needs explicitly, since sibling-path discovery breaks outside the usual layout), then `git worktree remove --force` + `prune`.

**Why:** the lead warned mid-task that the developer was building the next iteration in the same worktree; a run there tests a moving target and the verdict would not match any commit.

Lighter alternative when no build step needs git: `git archive HEAD | tar -x -C "$(mktemp -d <scratchpad>/clean.XXXXXX)"`. It needs no cleanup (removal is under Claude Code's safety check anyway). Tests that need git history will skip there, so note that.

**How to apply:** every factory re-verification round; record in the review which commit the verdict is for. Commit only QA-owned paths with an explicit path list, staged and committed in one step (`git add -- <paths> && git commit -m "<message>" -- <paths>`), never `-A` or a plain `git commit`: the worktree has one index and others' edits sit in it. In the agent's zsh a `$P` holding several paths is one word: use `set -- <paths>` and `"$@"`.

<!-- migrated: factory-qa-engineer/feedback_extract_and_run_text_commands.md -->
---
name: extract-and-run-text-commands
description: Testing command blocks written inside an instruction file - cut them out and run them on generated inputs; what such runs exposed and how to keep readers independent
metadata:
  type: feedback
---

When a standard's text holds command blocks the Lead runs (factory #60 gemba walk): extract the fenced block from the file itself, fill the `<placeholders>` with sed, run it on generated fixtures (200k transcript, missing file, non-JSON file, brief longer than the cap). Do not re-implement the command in the test.

What it exposed that text pins cannot: counts printed on top of a cap (30027 bytes for a 30000 cap), a cut last line gluing the next `wc -c` number to it, a pipeline (`view | head -c`) hiding the tool's exit status so a missing input looks like an empty-but-valid result, a log format missing the field a later filter needs.

Craft: heading scans must be fence-aware (a template holds `### Measures` inside its fence); fixtures need a trailing newline or numeric lines glue; for a counted rule write the expected rows by hand and commit them before any reader, then two readers in different languages (python, awk) sharing no code, plus a permuted-columns log; derive fixtures from tracker logs keeping only the columns the rule reads, renamed ids. Mutation-check with FACTORY_ROOT pointing at a sed-edited copy of the plugin. A bare home-prefix search flags a sentence that merely names the prefix: require a name segment.

**Why:** the walk's AC-6 and AC-5 held on paper; the runs found four low defects.
**How to apply:** any item where the standard embeds shell/jq/awk. Related: [[text-criteria-in-instruction-files]], [[rule-replay-judgment]].

<!-- migrated: factory-qa-engineer/feedback_known_defect_tests.md -->
---
name: known-defect-tests-as-skips
description: How to keep "the suite passes" while blocking a release — reproduce each defect as a Skip-with-finding-id test
metadata:
  type: feedback
---

When a brief requires "the test suite passes" but QA finds defects, write the reproducing test, run it once to confirm it fails, then mark it skipped with the runner's skip mechanism and a reason such as `QA-<id> finding Fn: <actual vs expected>; <owner> fix`. The verdict (block) lives in the review, not in a red suite. Re-verifying a fix = removing the Skip.

**Why:** factory briefs list both "suite passes" and "verdict given"; the developer used the same convention for a known failure, and it keeps the defect reproducible without breaking other roles' runs.

**How to apply:** any factory QA item. Also: probe the criterion's *own literal fixture* (e.g. "panel filled edge to edge with one colour") — it found a real normaliser defect a friendlier fixture hid. Use word boundaries when grepping code for banned names ("separatorchar" contains "torch").

When the fix lands, turn the `if … else skip` into a plain check and mutation-check it: copy the plugin to a scratch dir, put the pre-fix file back (`git show <fix>^:<path>`), and run the suite against it (for example with a `FACTORY_ROOT`-style override). Tests that pass on both versions prove nothing. Example: macOS `mktemp` with no template ignores `$TMPDIR`, so a "no temp file left behind" test that sets TMPDIR passes even with the trap removed.

Taking over an uncommitted checks script from a stalled agent: before committing it, mutation-check it in a scratch `git clone` (break the code, commit, run the script there) and confirm it prints "not ok" and exits non-zero. Pick mutants that actually differ on the tested inputs. Under bash, `echo "Hello, $x!"` gives the same output as `printf '%s'` for `-n`-free names, so it is an equivalent mutant, not a gap in the checks.

<!-- migrated: factory-qa-engineer/feedback_ports_and_processes.md -->
---
name: ports-and-processes
description: Live-service test harnesses - pick free ports at runtime, bind 127.0.0.1, and never kill a process by port without checking it is yours
metadata:
  type: feedback
---

Never kill a process found by `lsof -ti:<port>` without first checking its command line is one I started. Harnesses that spawn servers (API, web dev server) must take OS-assigned free ports (`net.createServer().listen(0, '127.0.0.1')`) and bind and fetch 127.0.0.1, not `localhost`.

**Why:** in a factory QA round I hard-coded port 5190 for a Vite web server. An unrelated user app already held 127.0.0.1:5190. Vite bound ::1 and my fetches to `localhost` hit the other app, which gave false screen failures. Then I "cleaned up" the port and killed the user's app.

**How to apply:** any suite that starts services. Make after-hooks robust (each cleanup step in its own try, stop servers before anything that can throw), or orphans keep ports busy. Related: [[verify-in-clean-checkout]].

<!-- migrated: factory-qa-engineer/feedback_prebuild_control_impl.md -->
---
name: prebuild-control-implementation
description: Tests stage (before the build exists) - validate new tests against a throwaway reference implementation in the scratchpad so reds are the missing build, not typos
metadata:
  type: feedback
---

When writing tests before the build, write a throwaway reference implementation of the script (from the contract) and minimal contract-conforming text edits in a scratch copy of the plugin (scratchpad, never committed), then run the suite with `FACTORY_ROOT=<scratch copy>`.

**Why:** in #94 this caught awk "move a line" helpers that read the line after it was already passed (empty), a wrong expectation (`none` is a reason-rule refusal, not a grammar one), and tests whose expectation depends on an implementation choice (which key is flagged out-of-order after a move) - all before the developer saw a false red.

**How to apply:** assert exact output only where the contract fixes it; for ambiguous cases assert exit code plus "an out of order line exists". Also grep old tests that compare a template block with `main` or count `   - ` lines; adding lines to a record template breaks them (test_gemba t6, test_standard_text keys()).

<!-- migrated: factory-qa-engineer/feedback_replay_real_evidence.md -->
---
name: replay-real-evidence
description: When re-judging a failed human-only criterion on QA's word, replay the fix on the failed run's real data (transcripts, logs), not just on the spec's own examples; Claude Code transcript shapes for stalls/sleeps
metadata:
  type: feedback
---

When a fix round claims to repair a criterion that failed in a live demo, and the person accepts on QA's word, replay the new rules on the demo's real artifacts (they are often still on disk: `~/.claude/projects/<project>/<session>.jsonl` and `.../subagents/agent-<id>.jsonl`). Also run any command the text embeds against them. Fixtures written from the contract inherit the contract's assumptions.

**Why:** in factory #39 (schema v2) the contract's examples all added up, but the demo's transcripts showed (a) the documented "start = `tail -n 1` timestamp" returned the notice time, because the watchdog writes `[Request interrupted by user]` at the moment of the notice, and (b) agents silently recover from mid-run cut-offs (isMeta user "Your response above was cut off mid-stream…", assistant `isApiErrorMessage: true`, `error: server_error`, "API Error: Your computer went to sleep mid-response"), with no failure notice. That was about 71m invisible to notice-based rules.

**How to apply:** for any metric or detection rule built on observed events, scan the real data for every event shape (`jq` over `type`, `isMeta`, `isApiErrorMessage`, `error`), and run a mechanical detector over a large real sample to count false positives *and* false negatives. Copy the shapes into inline fixtures, because real transcripts expire after `cleanupPeriodDays`. Paths under `~/.claude/projects` start with `-`, so prefix `./` or use absolute paths for jq, grep and basename. When the demo's own state file is incomplete (#39: the lead state stopped at Open PR), rebuild the measure from the replayed detector lines plus git commit times per role, and show the arithmetic in the verdict. Related: [[known-defect-tests-as-skips]], [[text-criteria-in-instruction-files]].

<!-- migrated: factory-qa-engineer/feedback_replay_requirement_examples.md -->
---
name: replay-requirements-own-examples
description: In a rule-replay QA task, write the requirement's own worked cases as controls; contradictions between two rules of the same text show only when the example is run through the written order; also check "when" a step happens
metadata:
  type: feedback
---

When a contract fixes rule text for the Lead (factory #57 baseline/A3), build a small reader of the text (python3 -I, `# READING:` comments at each silent spot) and run the requirement's OWN cases through it in the written order, expected values committed first. Also look for ordering gaps: a rule that says "decide now" but whose worktree/stamp exists only later.

**Why:** #57 passed every contract example, but the requirement's "release moved 1.2 to 1.3" case came out as "no after-item": section 6 dropped the other-series item before section 7 could see it. A second finding came from reading the step order, not the rules: the between-items experiment had no slot before the Start-item stamp, so the next item would be a during-item.

**How to apply:** per rule group, one ledger JSON per case plus an expected tsv; named skip per finding (see [[known-defect-tests-as-skips]]). Real sandbox records: replay from a scratch file, report pass/fail only, delete by `rm -f "${S:?}/${f:?}"` (a bare `"$S/$f"` is blocked). Mutation-check text pins by retargeting: a marker mutant that hits prose instead of the template stays green, so pin template and prose separately. Related: [[rule-replay-judgment]], [[text-criteria-in-instruction-files]].

<!-- migrated: factory-qa-engineer/feedback_round2_reverify.md -->
---
name: round-2-reverify-craft
description: Re-verify rounds in factory items: fixtures the contract lists can hit jq edge cases; reported fingerprints can be stale; moving a pin vs keeping it
metadata:
  type: feedback
---

When a feedback brief asks to add the architect's listed fixtures (empty body, CRLF, other version), run each one alone as well as in the list: jq aborts the whole output on the first error (`"" | split("\n")[0] | test(..)` raises on null), so an empty-body fixture hides every later row. Check the filter with `//` guards before blaming the fixture.

**Why:** round 2 of #57 found the Find baseline filter erroring on an empty body only because the fixture was run alone; a "printed nothing, so create" rule plus a jq error would create a second baseline.

**How to apply:** a contract fixture list is a test list; keep a known defect as a named skip with the finding id, and state the fix expression already verified in the review.

Recompute fingerprints yourself (`git archive <commit>` of the plugin, run the script from the tree under test); the developer's reported standard value was stale in two rounds running. Judge an "old literal kept to keep a pin green" by reading it beside the new text: if the two cannot both be the rule, move the pin to the rule (tolerant of either wording) and file a low finding; if the literal is a real rule, keep it.

When a fixture's old expected value rests on an old rule (an other-series record that carried X), change the fixture to the case the architect describes and add a new fixture for the rest; say so in the review.

<!-- migrated: factory-qa-engineer/feedback_rule_replay_judgment.md -->
---
name: rule-replay-judgment
description: Testing a written rule an LLM Lead applies - commit control pairs before the replay, pin the text, run the mechanical parts, apply the judgment by hand once; what to watch for
metadata:
  type: feedback
---

When a requirement asks QA to "apply the written rule" to real data (factory #49 AC-3, the "same finding twice" rule): (1) write and commit the control pairs alone BEFORE filling signatures, so the order is provable; (2) the ledger fixture holds only the columns the rule reads; (3) fill the judgment slots from the text alone, then let a script apply the clauses mechanically so the table is reproducible; (4) say plainly which parts are judgment and cannot be run without an agent.

Watch for: a contract's own model control that the rule never compares (same role and round); clauses where most hits hang on one judgment (here trigger equality); real repeats the rule misses (list them, do not hide them). Pin the rule's wording with grep tests so a changed rule goes red, and mutation-check those pins.

**Why:** #49 replay: 5 of 5 flagged, 0 of 7 controls, but 4 of 5 hits depended on the "same condition" call, and the contract's example control was uncomparable.

**How to apply:** any QA task on a prompt-text rule (detection rules, fence questions, refusal rules). Related: [[text-criteria-in-instruction-files]], [[replay-real-evidence]].

<!-- migrated: factory-qa-engineer/feedback_shell_harness_gotchas.md -->
---
name: shell-harness-gotchas
description: Bash test-harness traps seen in QA - $? reset by command substitution, Claude Code's removal safety check on rm -rf "$var", variables not persisting across the agent's Bash calls
metadata:
  type: feedback
---

1. Capture `rc=$?` on its own before printing it. `echo "$(basename $f) rc=$?"` prints the substitution's status (0), not the command's.
2. Claude Code's built-in safety check blocks `rm -rf "$var"` and any `bash -c` / `python -c` command whose text contains `rm` (even inside data strings). Never work around it. For scratch work, create a fresh `mktemp -d` dir per run and leave it in place. Run mutation drivers as a Python file (`python3 -I file.py`) that copies the plugin into new temp dirs. Report the leftover dirs.
3. The agent's Bash tool keeps no shell state between calls: variables, functions and `cd` are all lost. When instruction text sets a variable in one code block and uses it in later commands, it only works if everything runs in one call. Test that split as a defect case: an empty var turns `git -C "$w"` into the cwd, and `"$w/x"` into `/x`.
4. zsh (the agent's login shell) reads `$c:r` as a history-style modifier: `git show $c:reviews/x` breaks; write `${c}:reviews/x`. macOS awk (BWK) has no `{n}` regex intervals: validate dates and status grammars with `grep -E` in the shell, not in awk. A section extractor for markdown must track code fences, or a `## ` line inside a fenced template ends the section early.

**Why:** in factory #39 round 5, item 1 almost produced a false "require-end passes cut transcripts" finding. Item 2 blocked two of my own cleanup commands. Item 3 found F4 in the Lead's close commands.

**How to apply:** every QA harness that loops over files, cleans up, or replays instruction-text shell blocks. Related: [[text-criteria-in-instruction-files]], [[known-defect-tests-as-skips]].

<!-- migrated: factory-qa-engineer/feedback_threshold_generalisation.md -->
---
name: check-calibrated-thresholds-across-cases
description: When a threshold is revised on evidence from one case (one scene, one fixture), test it on every other registered case before passing
metadata:
  type: feedback
---

A threshold calibrated or loosened on one case (e.g. a pixel bar judged on one scene) often fails on its siblings. Before the final verdict, parametrise the check over every registered case and report a table. Also look for guards that pass vacuously (a mean over 0 samples reads 0 and passes).

**Why:** in a factory harness item the revised bar (judged on one scene) passed there, but failed on 3 of 5 registered scenes, and one sub-condition was measured over 0 pixels on a whole style — both invisible in the developer's single-case test.

**How to apply:** final-verdict rounds after any "revised on evidence" change. Scope the blocker by the slice's stated scope; record out-of-scope failures as a non-blocking finding with a reproducible skipped test. Build in Release (or a clean worktree) when another role's live instance runs from Debug binaries.
- Site suite time (509): with 24 built pages `node --test --test-concurrency=1 tests/site/*.test.mjs` takes about 18 minutes, not 4; start it in the background and wait on the `exit=` line it writes. A new page that reuses the Home run diagram's markup (`figure[data-run]`) inherits its animation and fails `look.test.mjs` "motion, no-preference: no animation outside Home".
- Proof screenshots (509): no image tool in the repo; keep each PNG under 200 KB by a viewport shot (not `fullPage`) at 1280x1000, and for a picture lower on the page scroll its heading into view first. Load `serve`/`launch` from `tests/site/lib.mjs` in a scratchpad script; set `localStorage` `site-look` and `starlight-theme` through `addInitScript`.

