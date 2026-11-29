# Result: architect — 347
Status: done
Abnormality: none
Progress:
  Done: brief #354 checked (author WimSuenens, marker `<!-- factory:task architect 2 -->` match); result started (e9c347f); ADR 0027 accepted with the decision-B section, glossary *Role task* (638331c); contracts for B (5613ea3); role file and this result (this commit)
  Next: none; on a question from the developer or QA about §11, answer it
Summary:
- ADR 0027: `status: accepted`; new section records the person's choice B (cites the card and the decision comment on #347); A and C rejected, reasons tagged `(architect)` because the person gave none of their own.
- 347-release-mode §11: 11.1 the integrator's fenced *Shell* line word for word; 11.2 one added *Messages* sentence: the integrator's release task (run close or interim) is a sub-issue of the run ticket, the one exception to never the map; 11.3 the `T-link` sentence in the tracker template and this repo's tracker doc.
- The A/B/C conditions are gone from both contracts; protocol.md, `protocol-shell.md` and pin rows 7 and 8 stay on the lists.
- New pin row 9: `protocol-minus-tests.md:47` (`ac8-protocol-minus-tests-section-is-baseline`) takes the *Messages* sentence.
- New stale rows: protocol *Messages*, the two `T-link` bullets (developer, docs-writer), `CONTEXT.md` *Role task* (done). Confirmed and kept: router lines 142 and 404 (404 is pinned word for word), integrator.md:36, README.md:113, ADR 0014.
- `scripts/release.sh` stays the developer's. Slice #348's files and pins are not added. New scenario S10 covers the protocol text.
- Unverified, for QA: everything only a run of the suite shows (§6 of 347-release); my shell ran no test.
Artifacts: docs/adr/0027-a-project-releases-once-per-run-by-default.md, CONTEXT.md, contracts/347-release-mode.md, contracts/347-release.md, docs/agents/roles/architect.md
Decisions:
- the *Messages* sentence goes after the paragraph's second sentence and also covers an interim release / rejected: only the run close (the interim release uses the same steps and task) / undo: one sentence
- the `T-link` bullet in the template and in docs/agents/issue-tracker.md names the run-ticket parent too / rejected: leave it (the lead's tracker operation would contradict *Messages*) / undo: one sentence in two files
- the router's *Role tasks* `parent` row stays unchanged / rejected: adding the exception there (pinned word for word by `test_run_split.sh`, and the brief puts it in *Messages*) / undo: a router edit plus its split fixture
- the glossary's *Role task* names the run-ticket exception / rejected: leave it to ADR 0027 / undo: one sentence
Open questions:
- Release class stays minor (from round 1): a project that declares a release hook and no `release:` line changes behaviour on update; the alternative is a declared major. Leaning minor.
Missing: none
