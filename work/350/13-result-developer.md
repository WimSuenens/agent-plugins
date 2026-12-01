# Result: developer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker developer 2); plan-check.sh item fail closed (3ed75dc); merge gate full check (e703042); agent sentences (6479de9); items.md (8427a6a); item-band.md (bfe1c8d); role file note (dbdd04b); whole suite on bfe1c8d plus the role file; post-text.sh scan of every changed file, exit 0
  Next: none
Summary:
- Targeted test `bash tests/factory/test_item_band_350.sh`: 318 passed, 0 failed (72 red before the build).
- `plan-check.sh item` is one awk pass: repeated band, bands or role path line, missing or empty value, any role part (empty included) not one of the eight exact names read standard; output quotes no plan text but a checked band.
- `merge-gate.sh`: for a plan `item` reads light, runs `plan-check.sh <plan> --table <tmp>` (no `--release`), tmp holding `origin/main`'s factory.md (working tree only without origin/main), EXIT trap; failure pauses with `the plan check did not pass (exit <rc>)`, output not echoed.
- Text: item-band.md (5.1 command, own login, 5.2 block, exact checks, T19 to T22 gone), four agent sentences, items.md section 12, both script headers.
- Whole suite (`bash tests/run.sh`): FAILURES only test_lean_rules ac19-* (two fingerprints, docs-writer's) and test_round2_64 r2-name-only-only-the-intended-forms (got 5: the five lines pin row 27 names, QA's to widen).
- Router: 67,842 to 67,971 bytes against c40138a, +129, unchanged this round.
- No lint in the repo and no shellcheck installed: `bash -n` passes on plan-check.sh and merge-gate.sh. Stale-text search: only hansei.md and run-route.md "newest plan comment" remain, both deferred by contract section 11.
- How to run: `bash tests/factory/test_item_band_350.sh`; whole suite `bash tests/run.sh` (about 5 minutes).
Artifacts: plugins/factory/scripts/plan-check.sh, plugins/factory/scripts/merge-gate.sh, plugins/factory/references/item-band.md, plugins/factory/references/items.md, plugins/factory/agents/developer.md, plugins/factory/agents/qa-engineer.md, plugins/factory/agents/security-reviewer.md, plugins/factory/agents/docs-writer.md, docs/agents/roles/developer.md
Decisions:
- When origin/main exists but holds no docs/agents/factory.md, the full check reads an empty table (pauses) / rejected falling back to the working tree's copy (the branch could declare its own table) / minutes
- The 5.1 command sits in an indented fence inside *Sizing an item* step 2 / rejected an unindented fence that breaks the numbered list / minutes
Open questions: none
