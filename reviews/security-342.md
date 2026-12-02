# Security review: 342

Verdict: pass

Scope: 20 changed paths against main (standard text in 4 files, plugin.json, changelog, README, reference page, role file, 2 contracts, 2 tests, QA reviews, work files). Text and one test change; no code path, script or dependency touched.

## Focus checks

1. Brief guard (architect.md, product-owner.md): pass. The read adds `--jq '.author.login, .body'` and keeps every guard: author login must equal the lead's login named in the spawn prompt, line 1 of `body` must be the own-role marker, the mismatch route (blocked result, abnormality 7) is unchanged. The login prints on line 1 of the output and the body from line 2, so the marker sits on output line 2. The text still says "line 1 of `body`" and "the brief starts at line 3", which are body-relative and consistent. A login cannot contain a newline, so a forged body cannot fake the login line. `gh --jq` is the built-in filter, not an interpreter process.
2. Shell scope (F6): pass. The Measurement paragraph and the Done bullet restrict the architect to reading (`git grep`, `git show`, `git cat-file -s`) and say it never runs a process to measure. Nothing widens the shell; the measuring moves to QA, whose shell already runs processes.
3. QA step 4: pass. It asks QA to measure figures with its own shell and to put them in its result; an unfit figure is a question to the lead. No new tool, path or external call.
4. New files: pass. A search of the added lines for home paths, token and key patterns found none. `git log -S` on `work/` for a home prefix found nothing, and `git grep` for the home prefix on HEAD found nothing. Work files are named `NN-<type>-<role>.md`.

## Other checks

- Changed paths against the contract list (`paths.sh check --own-role-files`): no `off-list:` line.
- Dependency audit: no manifest or lockfile changed; nothing to audit.
- Tests: the new acceptance test reads files with grep and awk only; no network, no deletion, no eval.

## Findings

None.
