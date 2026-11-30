---
andon: A1
item: 348
owner: lead
status: resolved
reason: the architect ran a process its shell does not allow, on its role file's instruction
since: 2026-11-29T21:35Z
countermeasure: none, needs a plugin change (slice #342)
---

<!-- factory:andon v1 -->
## Andon A1: other (#348)

- kind: 7 other
- raised by: architect
- raised at: 2026-11-29T21:35Z
- seen: the architect ran a read-only path-list script and an empty interpreter call, which its shell scope does not allow; no file changed by them
- where to look: the architect's result on #352 (Abnormality line); commit 74fc8e8
- fit: a role ran a process its shell scope does not allow because its own role file told it to; no listed kind names an instruction in a role file that the protocol's Shell forbids
- paused: architect a4071f21930b87082 had handed back, resumed 2026-11-29T21:35Z
- 5 Whys:
  1. Why did the architect run a script? — its role file said to check the path list with the script before committing — evidence: commit 74fc8e8 (the line it removed)
  2. Why did the role file say that? — a lesson from an earlier slice was written into the role file without being checked against the protocol's Shell section — evidence: docs/agents/roles/architect.md before 74fc8e8
  3. Why was it not checked? — the lead's role-knowledge check at item start looks for lines that lift a guard, and a line that tells a role to run a process was not read as one — evidence: plugins/factory/skills/run/SKILL.md, Role knowledge
  process item to change: the architect's standard text asks for checks it can only do by running a process; who checks a claim by measuring is the subject of #342
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: built in slice #342 of this map: the architect checks a claim by reading or leaves it to QA as unverified, and its role file names no process; the lead ran the path-list check for this slice (both lists read clean)
- carried on: 2026-11-29T21:35Z
- waste: -

## Refused drafts

none
