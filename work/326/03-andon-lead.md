---
andon: A2
item: 326
owner: architect
status: resolved
reason: repository-wide greps printed lines of other roles' role files
since: 2026-11-29T11:14Z
countermeasure: none: needs a plugin change
---
<!-- factory:andon v1 -->
## Andon A2: other (#326)

- kind: 7 other
- raised by: architect
- raised at: 2026-11-29T11:14Z
- seen: two repository-wide searches for commit examples and for the path-check line printed lines from three other roles' role files; their content was not used
- where to look: work/326/01-result-architect.md
- fit: no listed kind covers reading another role's role file; kind 3 is about commits
- paused: architect afafbb454b655fb15 had handed back, no resume needed
- 5 Whys:
  1. Why were other roles' role files read? — the brief and the architect's Done list ask for a repository-wide search for every text that states a changed rule — evidence: plugins/factory/agents/architect.md, Done, the grep item
  2. Why did the search reach role files? — the role-file folder is part of the repository and the search has no exclusion for it — evidence: docs/agents/roles/
  3. Why did no guard stop it? — the memory guard hook checks file reads, not the output of a shell search — evidence: plugins/factory/hooks/hooks.json:9
  process item to change: the search rule in the architect's Done list (and the protocol's Role knowledge) names excluding other roles' role files, with the lead routing hits there.
- fence check: not run: no override proposed
- countermeasure: none: needs a plugin change
- supersedes: none
- standard change proposed: the repository-wide search rule excludes the role-file folder and leaves role-file hits to the lead
- carried on: 2026-11-29T11:16Z
- waste: -
