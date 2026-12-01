# Result: architect — 350
Status: done
Abnormality: none
Progress:
  Done: brief read and checked (author WimSuenens, marker architect 3); 350-item-band round 3 (95bdf6f); 350-merge-gate round 3 (3f83310); ADR 0029, CONTEXT.md, 350-release section 4a (cbe057b); role file note and this result (next commit)
  Next: none
Summary: Round 3 contracts for SEC-1 to SEC-4 and the two code-review findings; the router does not change (+129 stands).
- SEC-1: the item's plan is the newest `## Plan` comment by the Lead's login, saved by an exact `gh api` command (item-band 5.1) to a mktemp file in the same Bash call as its reader; no match gives an empty file, which pauses. Fake-gh worked example with a forged light comment.
- SEC-2/3: `plan-check.sh item` fails closed (repeated band, bands or role path line; no role path; any part not one of the eight roles); the gate also runs the full plan check against origin/main's table for a plan `item` reads light. Gate rows M9 to M14.
- SEC-4: the agent sentence needs the exact subject, a commit that wrote only that file, and the `NN-brief-<role>.md` name; scratch-repo scenarios.
- Code review 4: every light item's brief file ends with a `## Paths` section (both routes), which stands in for contracts for skip.sh, the start gate and the diff check.
- Code review 5: items.md `join`/`merge-items` re-size before the next role; y's contracts make x standard; snapshot estimates by the Lead's login.
- Release 4a: stale texts T19 to T28, pin rows 22 to 26 (plan-light.md and every gate caller expecting exit 0), guards; byte figures unverified.
Artifacts: contracts/350-item-band.md, contracts/350-merge-gate.md, contracts/350-release.md, docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md, CONTEXT.md
Decisions:
- Plan reaches a reader: the Lead's login-filtered command into a same-call mktemp file / rejected gate fetches the plan itself, a committed plan file / an hour
- plan-check.sh item on a malformed plan: fail closed / rejected first-line reads with a three-name match / an hour
- Full-check order: after `item` reads light (same pause set, standard reasons keep their text) / rejected before `item` as the feedback worded it / an hour
- Full-check failure text: `the plan check did not pass (exit <rc>)` / rejected echoing its stdout (can quote plan text) / an hour
- Full check without `--release` / rejected `--release` (a crossed plan skips the table) / an hour
- Light item path list: a `## Paths` section in every brief file, both routes / rejected light items in the direct route only (not enforceable at the gate), a new work/ file type / an hour
- Estimates for a light item: the Lead's own only, items.md snapshot too / rejected any author / an hour
- Deferred with triggers: login filter on the run's plan and the record's plan files; re-sizing from the PR's paths; a never-down check / the next slice
Open questions: none
