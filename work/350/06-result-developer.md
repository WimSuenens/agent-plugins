# Result: developer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker developer 1); plan-check.sh item, ledger f<NN>, andon-detect header (bab7670); merge gate band pause (8e764ec); board Kind item, setup steps 7 and 8, asset row (c24f2b4); router items and step 8.1 (f3f5619); run-roles, protocol, hansei, four agent files (b832756); references/item-band.md (3077f7b); version 3.17.0 (756ae32); role file note (a3effd3); whole suite on the final head
  Next: none
Summary:
- Targeted test `bash tests/factory/test_item_band_350.sh`: 196 passed, 0 failed (117 red before the build).
- Router growth measured with `wc -c` against c40138a: 67,842 to 67,971 = +129 bytes (ceiling 150). Contract lines applied word for word; step 8.1 only narrows auto-merge.
- `plan-check.sh item` holds the one light-item rule; `merge-gate.sh` calls it and pauses a standard item, or a run without a readable plan, after blocked and always-human (both unchanged).
- New `references/item-band.md`: title, five `## ` parts and their key phrases. No `slice` except *Parallel slices*; names only `references/run-publish.md`.
- How to run: `bash tests/factory/test_item_band_350.sh`; whole suite `bash tests/run.sh`.
- Whole suite: everything passes except the expected reds, test_lean_rules `ac19-*` (two fingerprints) and test_slice6_text `version-is-the-newest-release`. Both belong to the docs-writer's changelog entry.
- No lint command in the repo, and shellcheck is not installed; `bash -n` passes on the five changed scripts.
- Stale-text search (`git grep` of section 3's terms over plugins/): T1 to T10 and T18 are done. Every other hit is in the contract's "confirmed, not changed" table, or is the gate's usage line, which the contract leaves alone.
Artifacts: plugins/factory/scripts/plan-check.sh, plugins/factory/scripts/merge-gate.sh, plugins/factory/scripts/ledger.sh, plugins/factory/scripts/andon-detect.sh, plugins/factory/scripts/board.sh, plugins/factory/skills/run/SKILL.md, plugins/factory/skills/setup-factory-skill/SKILL.md, plugins/factory/skills/setup-factory-skill/assets/factory.md, plugins/factory/references/item-band.md, plugins/factory/references/run-roles.md, plugins/factory/references/protocol.md, plugins/factory/references/hansei.md, plugins/factory/agents/developer.md, plugins/factory/agents/qa-engineer.md, plugins/factory/agents/security-reviewer.md, plugins/factory/agents/docs-writer.md, plugins/factory/.claude-plugin/plugin.json, docs/agents/roles/developer.md
Decisions:
- The gate's light-verdict check (`Scope: light`) keeps its own inline band reading / rejected rewiring it to `plan-check.sh item`, which the contract allows but which risks its byte-for-byte messages / minutes
- The `item read:` line is printed after every other info line, as the last line of an auto-merge / rejected placing it among the info lines / minutes
- `andon-detect.sh` header: the pinned phrase now ends `... per role-task sub-issue and per file task:`, and the `f<NN>` line form is on the next line / rejected a separate sentence, because the test wants both on one line / minutes
- item-band.md *Sizing an item* and *File tasks* are numbered steps, with the contract's wording kept / rejected one prose paragraph each / minutes
Open questions:
- For the docs-writer: the changelog entry `## factory 3.17.0 (#350)` with fingerprints recomputed last (`fingerprint.sh`) turns `ac19-*` and `version-is-the-newest-release` green. README T12 to T14 and reference.md T15 and T16 are also theirs.
- For the person after the release: add the `Kind` option `item` and the History filter on this repository's board (setup step 8); the board was not changed.
