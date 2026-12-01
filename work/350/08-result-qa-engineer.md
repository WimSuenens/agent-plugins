# Result: qa-engineer — 350
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker qa-engineer 3); whole suite on a clean checkout of 91b8937 (f11ebdb plus this result); independent probes; verdict and proof (5e6233f); scans, paths check and merge-gate check
  Next: none
Summary:
- Verdict pass on f11ebdb (PR #409 head): 13 criteria (behaviours 1 to 6, under tests 1 to 3, faked, D1, D2, release), each with a run-log and a scenario-transcript item.
- Targeted test 196 passed (117 red before the build); whole suite ALL PASSED, 82 files, 22 named skips from earlier slices.
- Router growth measured +129 (ceiling 150); Light walk and run-size cap green; fingerprints recomputed equal to the changelog entry.
- Independent probes: plan-check.sh item with other band names, skip.sh refusing qa-engineer, ledger.sh add-task --task f07.
- CI steps: tool-version step and bash tests/run.sh run; site.yml not run (needs the network, no node_modules).
- Paths check clean; scans clean; merge-gate check reads 13 criteria and 2 proof items.
- Gate reasons left: always human (contract), CI pending, and no Proof section in the PR description (the lead's).
- Human-only: C3, C4 and C5 in a live light item; C12, the board's item option (setup step 8).
Artifacts: reviews/qa-350.md, reviews/qa-350-scenarios.md, work/350/08-result-qa-engineer.md
Decisions:
- Thirteen criteria from the contract's criteria map rather than the six behaviours alone, so the scope comments and the release carry their own pass / rejected folding them into C1 to C6 / minutes
- Proof kept in one file with two sections (reviews/qa-350-scenarios.md), as #349 did / rejected separate proof files per item / minutes
Open questions:
- For the lead: the PR description needs its Proof section before the gate; five contracts from before this slice have no reference entry (docs-writer's open question, F1, info).
