# Role file: developer

Project rules, checks and knowledge for the developer role, kept under version control. Only the developer role reads this file and its skills folder, `docs/agents/skills/developer/`.
It may add rules, checks and knowledge. It never lifts a protocol guard, an ownership rule or a one-way-door rule; such a line has no effect and the lead reports it.

## Rules and checks

## Knowledge

- apps/site (Astro 7): when `outDir` lies outside the cwd, Astro writes its prerender temp files to `apps/site/.astro/`, so two builds at once clobber each other; run the site tests with `--test-concurrency=1`. Inline scripts need `is:inline`; `build.inlineStylesheets: "never"` keeps a real `.css` reference. Real `SKILL.md` frontmatter can be invalid YAML (unquoted `: ` in a description); the generator fails on it by contract.

- apps/site (Astro 7): the Markdown processor is Sätteri, also under Starlight. Content plugins are hast plugins in `satteri({ hastPlugins })` from `@astrojs/markdown-satteri`; a factory `({ fileURL }) => plugin` knows the file, and `visit` may return a replacement node. Keep `lib/pages.mjs` free of Astro imports so config and unit tests can load it. The acceptance tests scan `src/` for quoted `"reference/"` style strings, so comments must not hold one either.
- apps/site (Starlight 0.43, #436): the installed package is compiled under `dist/`; read `dist/components/*.astro` before overriding. Page-tree validation sits in `astro:config:setup` of an integration listed before `starlight()`. Unlayered custom CSS beats Starlight's layers, but not the scoped styles of `Page.astro` (`main`, `html` scroll padding): out-specify those. Declare the font package's `latin` CSS after `latin-ext`, or `ch` units resolve to 0.5em. An absolutely positioned pseudo-element makes the a11y check report contrast "could not be decided". A site copy that symlinks `node_modules` builds only when both paths share a parent folder (run those tests with `TMPDIR` inside the home folder).
- apps/site looks (#456): `base.css` is the shell plus look G; `look-d.css` / `look-a.css` nest everything under `:root[data-look=…]`, so their rules outrank base's media queries and phone rules: restate sizes, `display` and the transparent select text inside each look's own breakpoints, and give `.side-*` no `display` (it undoes the 72rem hiding). Base's `p + div` / `p + p` margins also hit band layouts. Starlight's `ThemeSelect` reads storage unguarded; the head script stubs a blocked storage. The a11y check of `npm run build` sees G only; D and A contrast lives in `tests/site/looks.test.mjs`. Astro inlines small component scripts into the HTML, so a selector string in a script shows up in tests that search a page's HTML (`data-steps`). `node --test tests/site/*.test.mjs` takes over 10 minutes: start it with `run_in_background` and wait for the notification (`read -t` is no sleep in this shell, it spins).

- apps/site generated reference pages (#494): a loader reads `process.env.PLUGINS_DIR` (default `../../plugins`), so a unit test builds the whole site against a fixture plugins folder with `PLUGINS_DIR=<tmp> SITE_OUT_DIR=<tmp> astro build` (about 1 s) and asserts on the HTML (`test/states.test.mjs`); that is how the growth, empty and minimal states are tested without shipping sample data. A page's body must stay byte-identical to the prototype's: normalise (drop the `data-toc` details, hrefs, `> <` whitespace) and compare the body of `design/screens/494/prototype/<lang>/*.html` with `dist`; a computed-style compare in playwright (prototype from `file://`, dist from a tiny http server under `/agent-plugins/`, `data-look` / `data-theme` set on `html`) proved the moved CSS identical in all looks. The look files nest under `:root[data-look="d"|"a"]`; base.css is look G and the shared rules. Adding a page to the tree breaks `test/pages.test.mjs` (the `componentKeys` list and the Reference items).

- apps/site content pipeline (#509): Astro caches rendered Markdown in `apps/site/.astro` and `node_modules/.astro`: after a change to a hast plugin, `rm -rf` both or the old HTML stays. Sätteri's highlighter runs before the site's own hast plugins and turns an unknown fence language into `plaintext` (with a Shiki warning): a fence the site draws itself (`loop`) needs `markdown.syntaxHighlight.excludeLangs` in `astro.config.mjs`, then `code.data.lang` holds the language. `apps/site/test` must run from `apps/site` (`npm test`); from the repo root four tests fail on relative paths. A page picture that reuses the run diagram (`figure[data-run]`, `[data-art]`) inherits all three looks; only the colour of its marks needs a line in `base.css` and `look-d.css` (look A's `you` is already the link colour). To see a look and phone width, serve `dist` under `/agent-plugins/` from a tiny node server and screenshot with playwright (`data-look` and `data-theme` set on `html`). Never start a build while `tests/site` runs: both write `apps/site/.astro`. The draw animation in `base.css` is scoped to `[data-page="home"]`: `look.test.mjs` demands animation `none` on every other page, and the loop picture is also `figure[data-run]`, so any new motion rule for that figure needs the same scope. The site has no table CSS (browser auto layout): `code` has `overflow-wrap: anywhere`, which makes a command column collapse and break mid-word; a table of commands needs `white-space: nowrap` on its first-column `code` (done for Design and Wayfinding at 40rem and up).

- factory plugin scripts (awk inside single quotes): an apostrophe in an awk comment ends the shell quote (`awk: syntax error`, then bash errors on the rest); a `fail()` function called from END needs `exit code`, a bare `exit` there returns 0; `awk -v x="$text"` turns `\n` in the text into a newline, so pass free text as `X="$text" awk '... ENVIRON["X"] ...'`; tests grep scripts for `(gh|curl|wget|nc|jq) ` outside comments, so never name an awk variable `nc`. Time arithmetic stays in awk (days-from-civil), never `date -d/-j`.
- factory standard text: `test_run_split.sh` checks every line of the router and the moved `references/run-*.md` against the 3.0.0 skill plus one QA allow-file per slice (`tests/factory/fixtures/split/*-added.txt`, `allowed-missing.txt`); any added or reworded line there fails it until QA adds the slice's file, so name it for QA at the start of the build. Text pins are `grep -F`: write the bare form (`run-state.sh add-session`) beside the quoted command. In `skills/run/SKILL.md` a `${CLAUDE_...}` in prose is substituted too, so never write one where the literal text is meant.
- Bash tool runs zsh: `P="a b"; git commit -- $P` passes one path; use an array `P=(a b)` for an explicit path list. `shellcheck` is not installed here and `tests/run.sh` does not call it; use `bash -n` on changed scripts and say so. Word-for-word contract lines: apply them with a python script of asserted `rep(old, new)` pairs, then `wc -c` the walk files against the contract's figures.
- factory release scripts (#347): a script that reads a setting through `factory-config.sh` from a git revision writes `git show <rev>:docs/agents/factory.md` to a `mktemp` file (the reader requires `-f`, so `<(...)` fails); drop the trap before `exec`. New plugin lines may not hold `plugin.json`, `CHANGELOG.md`, `factory-v`, `check-bump`, `release-class` or `plugins/factory` (`test_release_split.sh`); those names live only in `scripts/release.sh`. A key-phrase pin is case-sensitive: a phrase that opens a sentence needs a lowercase lead-in.
- factory check scripts (#348, `a3-check.sh`): to add refusals that must print after a key's own refusals in template order, collect them per key before the key loop and emit `K[i-1]`'s at the top of each iteration (every `continue` sits below it). To prove "every A3 that passed or was refused gives the same output", run `git show origin/main:<script>` from the scratchpad and the new script on every `grep -rl '<marker>' tests/` fixture and compare output plus exit code. A new optional key inserted into the key list can shift an upper-bound search (`ub`) of an existing order track: skip it there.
- factory `integrator.sh` (#349): the script reads the snapshot as `"$2"` to its last line, so a top-level `set -- $list` (to split a word list) silently breaks every later `jq ... "$2"`; split with `${S%% *}` / `${S#"$first"}` instead (inside a function `set --` is local and safe). The `no tickets key = today's plan byte for byte` proof is the old script from `git archive <base> plugins/factory/scripts` run beside the new one. bash 3.2 has indexed arrays and `$'\n'` appends: keep per-item state in parallel arrays (`L_ID[i]`, `L_F[i]`), no associative arrays, no temp files (`no-state-in-script`). In jq, `[...] | first // (fallback)` evaluates the fallback with `.` = the array, not the input: bind `. as $root` first and read `$root.slices` there. macOS `sed` has no `\b`: rename a variable with a python `replace` on the exact `$name` form.
- factory scripts that feed text to the tracker or to a command the lead writes: check every field against a closed grammar and, on failure, name the bad value by position on stderr, never echo it. `test_release64` ac45 scans every changed file (also `reviews/`, `work/`) for home-shaped paths, so write probe paths as `~/...` or `/x/...`.

- factory router rewording (#350): apply a contract's per-line old→new pairs with a python `rep(lineno, old, new)` that asserts `L[n-1].count(old)==1` on the contract's base line numbers (all edits are in-place, so numbers stay valid), then `wc -c` the router against `git show <base>:<router>` for the byte budget. A new reference's key phrases are `grep -F` over one `## ` section: a command written as `plan-check.sh" item` needs the bare `plan-check.sh item` beside it in the same section. `tests/run.sh` takes about 5 minutes here: start it with `run_in_background`. A fail-closed line parser (repeats, empty parts) is one awk pass with counts per field and `split()` on the value: `split("a,b,", p, ",")` keeps the empty last part that `$(... | tr)` drops. A script that hands a table to `plan-check.sh` (which passes it on to `flow-size.sh`) writes `git show origin/main:<file>` to a `mktemp` file with an EXIT trap; a process substitution is read once only.

## Skills used

## Migrated memory

<!-- migrated: factory-developer/factory-plugin-gotchas.md -->
---
name: factory-plugin-gotchas
description: Gotchas when editing the factory plugin text (check-bump reads commits, tests pin literal strings)
metadata:
  type: feedback
---

check-bump.sh compares committed state: commit plugin edits before running it, or it reports no bump.
tests/factory/test_standard_text.sh pins literal strings of plugin text (versions, "four" wait kinds, a grep for the repo flag in all plugin files): a standard change breaks QA-owned tests on purpose; list the failing names for QA, do not edit tests/.
**How to apply:** after plugin text edits run `bash tests/run.sh`, report each FAIL as QA's to update.

<!-- migrated: factory-developer/jq-bash-script-gotchas.md -->
---
name: jq-bash-script-gotchas
description: jq `E as $x | body` rebinds the input of body; bash scripts must not write temp files when a contract says stdout/stderr only
metadata:
  type: feedback
---

In jq, `[...] | sort_by(.t) as $ev | body` parses as `[...] | (sort_by(.t) as $ev | body)`, so body's `.` is the sorted array, not the original input. Wrap the source in parentheses: `( [...] | sort_by(.t) ) as $ev | body`. Symptom: the program yields no output and no error.

**Why:** hit building cut-offs.sh (#39): empty output for every transcript until parenthesised.

**How to apply:** any jq program that derives a helper from a side input (`--rawfile`, `--argjson`) before processing the slurped file. Also: to pass big text into jq without ARG_MAX issues use `--rawfile x <(printf ...)`; to capture a child's stdout and stderr without a temp file, `2>&1` and split by line shape.

<!-- migrated: factory-developer/mac-shell-editing-gotchas.md -->
---
name: mac-shell-editing-gotchas
description: macOS/zsh tool quirks when editing big text files and building throwaway fakes for shell scripts (python heredocs, sed -i, call counters)
metadata:
  type: feedback
---

- The Bash tool evals in zsh: a `python3 - <<'EOF'` heredoc holding triple quotes or odd quoting failed with `unmatched '`. Write the python to a file in the scratchpad (Write tool), then run `python3 -I file.py`. Use `rep(old, new)` helpers that `assert old in s` so a drifted anchor fails loudly.
- macOS `sed -i` needs a suffix argument (`sed -i.bak ... && rm file.bak`); a bare `sed -i 's/..'` treats the script as the backup suffix. For multi-line changes use the Edit tool or python.
- A fake `gh` that serves `<op>.<k>.out` by call count keeps `.count.<op>` files: delete them before every run (and after `cp -r` of a fixture dir), or the fixtures drift by one.
- Large contract/standard rewrites: slice by headings with python (`s.index("## N.")`), keep unchanged subsections byte for byte, and grep the result for the retired words afterwards.

**Why:** each cost a failed call or a silently shifted test run in the factory item 64 build.
**How to apply:** any task that edits long markdown standards or tests shell scripts against a fake CLI.

<!-- migrated: factory-developer/ts-test-runners-skip-typecheck.md -->
---
name: ts-test-runners-skip-typecheck
description: vitest (and other esbuild/strip-types runners) do not type-check; tsc --noEmit must run alongside tests
metadata:
  type: feedback
---

vitest strips types and runs: a type error shows up only as a failing (or silently passing) test. Always pair `vitest run` with `tsc --noEmit` in the repo's test/lint command.

**Why:** observed in the #8 stack prototype (2026-10-27): a region passed as brand was caught by tsc but vitest just reported 1 of 5 tests failing.

**How to apply:** when setting up or verifying a TS project, check that CI/test scripts include a typecheck step. Same holds for Python: pytest does not run mypy.
