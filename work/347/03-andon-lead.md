---
andon: A1
item: 347
owner: lead
status: resolved
reason: a broad search read lines of other roles' files
since: 2026-11-29T21:33Z
countermeasure: none, needs a plugin change (architect role file already carries the exclusion)
---

<!-- factory:andon v1 -->
## Andon A1: other (#347)

- kind: 7 other
- raised by: architect
- raised at: 2026-11-29T21:33Z
- seen: a repository-wide search for stale text returned two lines from the role files of two other roles; the architect did not use them and narrowed later searches
- where to look: the architect's result on #351 (Abnormality line); commit 93673d5
- fit: no listed kind covers a role reading another role's knowledge files by a broad search; it is the same event as A2 on #326
- paused: architect a970cbb1ae13cca7e had handed back, resumed 2026-11-29T21:33Z
- 5 Whys:
  1. Why did the search return other roles' files? — the release contract's stale-text search ran over the whole repository, role-file folders included — evidence: commit 93673d5
  2. Why did the search include them? — the architect's role file did not yet carry the exclusion that #326 A2 introduced — evidence: https://github.com/WimSuenens/agent-plugins/issues/326#issuecomment-7254983832
  3. Why had the exclusion not reached it? — the #326 countermeasure was written into one role's own file, and the protocol's Role knowledge section names no search exclusion for every role — evidence: plugins/factory/references/protocol.md, Role knowledge
  process item to change: the protocol's Role knowledge section does not tell every role to exclude other roles' files from a repository-wide search
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: Role knowledge names the exclusion of docs/agents/roles/ and docs/agents/skills/ (other roles' parts) for any repository-wide search; the architect's own role file already carries it (93673d5)
- carried on: 2026-11-29T21:33Z
- waste: -

## Refused drafts

none
