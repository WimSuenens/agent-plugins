# Result: architect — 347
Status: needs-decision
Abnormality: 7 other — a repo-wide stale-text search printed two lines of other roles' role files (the docs-writer's and the security reviewer's); the content was not used, later searches left the role-file folders out, and the countermeasure of #326 A2 had not reached the architect's role file (added now) — contracts/347-release.md §3, search terms
Progress:
  Done: brief #351 checked (author and marker match); result started (2531ae4); contracts 347-release-mode and 347-release (f89d0b5); CONTEXT.md worktree entry, question 02, role file (this commit)
  Next: on the answer to question 02: set ADR 0027 to `accepted` (with C, amend decision 2 first) and drop protocol.md, its fixture and pin rows 7 and 8 unless B
Summary:
- Two contracts: 347-release-mode (seams and behaviour) and 347-release (3.14.0, stale texts, 8 pin rows, whole-file guards).
- `factory-config.sh release` reads `release: per-run | per-item` (no line = per-run; anything else exit 5).
- `release-hook.sh` gates by mode: under per-run, check and prepare print one per-run line and skip the hook; new phase `cut`.
- `merge-train.sh cut <worktree> <run> <tickets> --approved <time>` cuts, opens, merges and tags the run's release in the settle worktree, after the person's yes.
- This repository's hook gains `cut`: per-item `## factory unreleased (#<id>)` entries become one `## factory <v> (#a, #b)` entry, one version, one tag.
- Run close: one added line 3a in run-close-run.md pointing to a new references/release.md (outside the split proof, the size cap and the walks); router unchanged.
- Interim releases go on a `- interim releases:` line; `run-state.sh interim-releases` is the seam slice #348 reads.
- This slice itself merges per item as 3.14.0 (the run is frozen on 3.13.0); per-run applies from the next run.
- Needs a decision: the integrator's fenced Shell line does not cover the run's release (question 02; leaning B).
Artifacts: contracts/347-release-mode.md, contracts/347-release.md, CONTEXT.md, docs/agents/roles/architect.md
Decisions:
- the mode gate sits in the plugin's release-hook.sh / rejected: in scripts/release.sh (a run frozen on an older plugin would then merge without a bump and never cut) / undo: move one check
- the run's release is a PR that merge-train.sh cut creates and merges after the person's yes / rejected: folding it into the settle PR (exists only with overrides), a direct push to main (no PR for the tag lookup, bypasses protection) / undo: script change
- the release uses the settle worktree, "the run close's worktree" / rejected: a new release/<run> kind (worktree.sh, post-text scan, protocol Your place, CONTEXT) / undo: add the kind
- a stopped run releases when it closes; a no at 9.0 or a run that closed no item leaves the release to the next close that has items / rejected: asking for the release on a no at 9.0 (editing 9.0 hits the full allowed-missing cap) / undo: one line
- the procedure is in a new references/release.md plus one added run-close-run.md line; the router is not changed / rejected: all text in run-close-run.md (about 1.7 KB of run-size slack) or a router line (Light walk) / undo: move the text
- per-item changelog notes under per-run are `## factory unreleased (#<id>)` entries, folded by the cut under `### #<id>` parts / rejected: one shared unreleased heading, prose made by the cut from ticket titles / undo: hook change, old entries untouched
- check-bump.sh, release-lib.sh and release-class.sh stay unchanged / rejected: a per-run line in release-class.sh (the history replay requires the same answers) / undo: add the line later
- the mode is read from the same factory.md as the hook's declaration, after the hook path checks / rejected: always the worktree's file / undo: one line
- board.sh finish writes `release: per-run` (the default) for an existing project / rejected: per-item for a project that declares a hook / undo: one line
Open questions:
- question work/347/02-question-architect.md (the fenced Shell line, F6; leaning B).
- The ownership table has no row for the root `scripts/`; the contract gives `scripts/release.sh` to the developer, as its earlier changes were made. Confirm, or name devops.
- Release class: minor, as the brief says. A project with a release hook and no `release:` line changes behaviour on update; a declared major is the alternative. Leaning minor: only this repository is known to declare a hook, and the entry gives the one-line opt-out.
- For slice #348, relayed by the lead: its A3 line reads `run-state.sh interim-releases` (contract 347-release-mode §7). An install from main between a per-run merge and the cut shows a new fingerprint under the old version, which baseline kind 6 flags; that is #348's area.
Decision card: none (the product-owner writes it from work/347/02-question-architect.md)
