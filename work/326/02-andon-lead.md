---
andon: A1
item: 326
owner: architect
status: resolved
reason: the architect ran two read-only processes outside its shell scope
since: 2026-11-29T11:14Z
countermeasure: none: needs a plugin change
---
<!-- factory:andon v1 -->
## Andon A1: other (#326)

- kind: 7 other
- raised by: architect
- raised at: 2026-11-29T11:14Z
- seen: the architect ran the run-split test and the CI-steps script, read-only, to measure pins; the shell scope for its role starts no process. No file changed.
- where to look: work/326/01-result-architect.md
- fit: no listed kind covers a role acting outside its shell scope without changing a path
- paused: architect afafbb454b655fb15 had handed back, no resume needed
- 5 Whys:
  1. Why did the architect run a process? — the architect's Done list asks that every claim about a fixture or case of the suite be checked against the suite — evidence: plugins/factory/agents/architect.md:61
  2. Why could that check not be done by reading? — the size and line caps in the run-split test are computed by the test, and the brief asked to verify each named pin against the suite — evidence: issue #327 body, Constraints
  3. Why does the standard allow both? — the protocol's Shell section gives the architect no process, while the Done item has no read-only route or hand-off to QA — evidence: plugins/factory/references/protocol.md:43
  process item to change: the architect's Done item on checking claims against the suite names how it is checked inside a shell that starts no process (by reading, or named unverified for QA to measure).
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: the architect's suite-check Done item says that a figure only a test run can give is named unverified and measured by QA
- carried on: 2026-11-29T11:16Z
- waste: -
