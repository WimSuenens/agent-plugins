---
andon: A2
item: 347
owner: lead
status: resolved
reason: the pin table missed a prefix-count check in test_gemba
since: 2026-11-29T22:07Z
countermeasure: none (the check is narrowed in this slice)
---

<!-- factory:andon v1 -->
## Andon A2: blocked-input (#347)

- kind: 1 blocked-input
- raised by: qa-engineer
- raised at: 2026-11-29T22:07Z
- seen: the release contract's pin table missed one existing test check that counts numbered walk lines in the run skill; the contract's new numbered line breaks it
- where to look: tests/factory/test_gemba.sh line 557; contract 347-release section 4
- fit: n/a
- paused: qa-engineer a80470f3cca01db4e had handed back, resumed 2026-11-29T22:07Z
- 5 Whys:
  1. Why did the pin table miss the check? — the stale-text and pin search keyed on the sentences the slice changes, and this check counts a line prefix, not a sentence — evidence: tests/factory/test_gemba.sh:557
  2. Why does a count of a prefix pin the slice? — the check pins the run skill's numbering by a whole-file count rather than by the line it guards — evidence: tests/factory/test_gemba.sh:557
  3. Why is that a recurring cost? — whole-file and prefix pins are among the pins the research on #343 found causing most andons — evidence: https://github.com/WimSuenens/agent-plugins/issues/343#issuecomment-7262745035
  process item to change: test checks that count prefixes across a whole file instead of naming the line they guard
- fence check: not run: no override proposed
- countermeasure: none
- supersedes: none
- standard change proposed: the check counts only the line it guards (done in this slice, as the lead's answer to the QA question); loosening the remaining prefix pins is deferred on the map
- carried on: 2026-11-29T22:07Z
- waste: -

## Refused drafts

none
