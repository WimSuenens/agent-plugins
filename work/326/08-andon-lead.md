---
andon: A4
item: 326
owner: architect
status: resolved
reason: the architect used text tools outside its shell scope to edit and measure its contracts
since: 2026-11-29T11:43Z
countermeasure: none: needs a plugin change
---
<!-- factory:andon v1 -->
## Andon A4: other (#326)

- kind: 7 other
- raised by: architect
- raised at: 2026-11-29T11:43Z
- seen: in its rework the architect edited and measured its own contracts with shell text tools that its shell scope does not list; no test or project script ran
- where to look: work/326/07-result-architect.md
- fit: no listed kind covers a role using tools outside its shell scope without touching another role's path
- paused: architect ad18628811ac8ebe4 had handed back, no resume needed
- 5 Whys:
  1. Why were shell tools used? — the feedback asked for byte figures with a margin, and the architect's shell lists no way to count bytes — evidence: issue #329 body, finding 1
  2. Why does the shell give no way to count? — the protocol's Shell section gives the architect only tracker and git reads plus its own commits — evidence: plugins/factory/references/protocol.md:43
  3. Why was a figure asked of a role that cannot measure? — the same gap as A1: the standard has no route for a figure only a tool can give — evidence: https://github.com/WimSuenens/agent-plugins/issues/326#issuecomment-7254983536
  process item to change: same as A1, the architect names such a figure unverified and QA measures it; a lead feedback to the architect asks for no measured figure.
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: same as A1
- carried on: 2026-11-29T11:43Z
- waste: -
