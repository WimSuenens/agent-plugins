# Result: security-reviewer — 347
Status: done
Abnormality: none
Progress:
  Done: brief read (author and marker checked); every changed file reviewed; probes on scratch fixtures; dependency audit; changed-paths check; review written (reviews/security-347.md)
  Next: re-verify findings 1 and 2 after any rework
Summary:
- Verdict: pass. No critical or high finding; two medium, one low (reviews/security-347.md).
- The fenced Shell line and the Messages sentence match contract 347-release-mode 11.1 and 11.2 (ADR 0027 decision B) word for word. The release always needs the person's yes; F1 is unchanged.
- M1 merge-train.sh cut: merges every commit on settle/<run>, not only the hook's. A probe with one unreviewed commit was merged as the release. Fix: refuse when base..HEAD is not empty before the hook.
- M2 merge-train.sh cut, nothing to release: the shared clean-up deletes a remote settle/<run> the cut never pushed. Probe confirmed. Fix: remove only the worktree and the local branch (contract section 4 step 3).
- L1 release.sh cut: the check-bump text goes into the changelog safely (ENVIRON). No fix needed.
- Ticket, run and version inputs are validated. The mode reader and interim-releases reader refuse injection probes. The mktemp and trap are sound. Push has no force.
- Dependency audit: no manifest changed. Paths check: no off-list line. No home path or secret in work/ or the tree.
Artifacts: reviews/security-347.md, docs/agents/roles/security-reviewer.md
Decisions:
- M1 and M2 rated medium, not high: each needs the cut to run on a settle branch that is not fresh, which the documented flow (worktree.sh add after the settle merge) avoids / rejected: high (blocking) / cost to undo: change of severity in a rework round
Open questions:
- For the lead: route M1 and M2 to the architect (contract section 4 gains the empty-branch refusal and the local-only clean-up) and then to the developer?
Missing: none
