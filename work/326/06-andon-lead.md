---
andon: A3
item: 326
owner: architect
status: resolved
reason: two whole-content size guards missing from the release contract
since: 2026-11-29T11:36Z
countermeasure: none: needs a plugin change
---
<!-- factory:andon v1 -->
## Andon A3: blocked-input (#326)

- kind: 1 blocked-input
- raised by: qa-engineer
- raised at: 2026-11-29T11:36Z
- seen: the release contract's list of whole-content guards misses the Light and Heavy walk size checks of the run skill; a build that follows the contracts word for word turns both red
- where to look: contracts/326-release.md:104 and tests/factory/test_slice4_text.sh:111
- fit: n/a
- paused: no agent paused (QA had handed back; the architect gets a rework task)
- 5 Whys:
  1. Why did the contract miss the two checks? — the architect's Done item finds whole-content guards by searching the suite for the file's path or name — evidence: plugins/factory/agents/architect.md:60
  2. Why did that search not find them? — the walk checks reach the references through a helper that lists them by glob, so no reference's name appears in the test — evidence: tests/factory/lib.sh:60
  3. Why does the Done item not cover a glob? — the item names a path or name search only, not the suite's helpers that read files by pattern — evidence: plugins/factory/agents/architect.md:60
  process item to change: the architect's whole-content guard item also names the suite's helper functions that read the changed file by glob (run_refs, run_all_file).
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: the architect's guard-search Done item adds the suite helpers that list files by pattern
- carried on: 2026-11-29T11:36Z
- waste: defects
