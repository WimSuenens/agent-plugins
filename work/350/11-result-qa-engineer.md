# Result: qa-engineer — 350
Status: done
Abnormality: 1 blocked-input — architect, contracts/350-release.md: section 4a's guard list misses test_round2_64.sh r2-name-only-only-the-intended-forms, which the section 7 sentence `git show --name-only --format=` turns red (5 hits) — tests/factory/test_round2_64.sh:80
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 4); round 3 tests and pin moves (29048be); header and role file notes (22d056e); reference build in the scratchpad, kill test, whole suite on the reference; paths check clean; scans clean; this result
  Next: none (the r2 guard waits for the lead's answer)
Summary:
- Targeted test `bash tests/factory/test_item_band_350.sh`: 318 checks; on the current build 72 red (the build is missing), on a scratch reference of the round 3 contracts 318 of 318 green.
- Red until the build: plan-check.sh item fails closed (SEC-2, 26 checks with the reviewer's five role paths plus `DevOps`, an empty middle part, repeated lines); M9, M10, M11, M13, M14 and two more gate cases (full check, no `--release`, output not echoed); item-band.md (5.1 command, own login, 5.2 block, exact checks, stale T19 to T22 texts); four agent sentences (pin 22); items.md section 12; plan-check.sh and merge-gate.sh headers.
- Green already: M1 to M8, M12 (empty plan), SEC-1's fake-gh run of the 5.1 command (forged light plan never read, empty file pauses), SEC-4 scratch-repo scenarios (`<k>` 1 against 12, the other file, two files), 5.2 path-list runs of paths.sh and skip.sh, CONTEXT *Path list*.
- Pins 24, 24a moved; plan-light.md is now the full light plan; new fixture factory-table.md. Gate calls that expect auto-merge in test_merge_gate, test_leftovers_214, test_protected_paths, test_slice3_table, test_slice5_gate run where a factory.md holds the flow table. With the old two-line fixture 17 of those checks go red on the reference.
- Kill test: 8 mutants (no full check, `--release`, echoed output, branch table, no repeat check, case-insensitive roles, no-role-path light, repeat order): all killed.
- Whole suite on the reference: FAILURES only in ac19-* (fingerprints, docs-writer's) and test_round2_64 r2-name-only-only-the-intended-forms (unlisted guard, Abnormality line).
- For the developer: split the role path inside awk or a loop; `tr ',' '\n'` inside `$( … )` drops an empty last part (`a, b,`), the trap the reference fell into.
Artifacts: tests/factory/test_item_band_350.sh, tests/factory/fixtures/items350/plan-light.md, tests/factory/fixtures/items350/factory-table.md, tests/factory/test_merge_gate.sh, tests/factory/test_leftovers_214.sh, tests/factory/test_protected_paths.sh, tests/factory/test_slice3_table.sh, tests/factory/test_slice5_gate.sh, docs/agents/roles/qa-engineer.md
Decisions:
- Gate calls that expect auto-merge run in a folder holding a flow-table fixture / rejected putting the table in $T, which changes no-kind and protected-path checks, and running in the repository, whose table recalibrates / minutes
- A fixed fixture table (this repository's flow table today) plus a separate check that the light plan passes on origin/main's table / rejected reading the live table in every gate test / minutes
- Path-list and SEC-4 checks replay the scripts and git commands; item-band.md prose checked only by the contract's key phrases and exact commands, not by "both routes" or "start gate" wording / rejected prose asserts (research #343) / minutes
Open questions:
- For the lead (architect): test_round2_64.sh:80 allows only the quotePath `git diff --name-only` form under plugins/. Either (A) add test_round2_64.sh to 350-release's paths and pin table and let QA allow `git show --name-only --format=`, or (B) the sentence changes to `git -c core.quotePath=false show --name-only --format= <commit>`, which the guard still refuses. Leaning A: the file is QA's, and a quoted name only fails the check closed.
