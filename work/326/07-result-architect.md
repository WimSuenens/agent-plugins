# Result: architect — 326
Status: done
Abnormality: 7 other — the architect used awk, sed -i, python3 -I and wc on its own contract and scratch files to edit and count bytes (no test or script of the project run); the walk figures are byte counts, the two walk checks are unrun — contracts/326-standard.md section 11
Progress:
  Done: brief checked (b1a1a35); standard contract reworked (10fcda1, 613e529); release contract reworked (b9ebe7d); role file lessons (613e529)
  Next: none; QA updates its pins (release section 4), then the build
Summary:
- Light walk held (B, plus C into a file the walk does not count): router and run-parallel.md grow 753 bytes, Light reads 128,884 against 129,587 (703 margin).
- Moved to run-roles.md, new last section *Brief rules*: #316's brief line and #323's rebase paragraph, both word for word as before. Router 3.3 dropped; *Parallel slices* pointer and run-parallel line 3 unchanged.
- Router: shorter #320 pointer line (§3.1); step 5's run-roles line extended to name the brief rules (§3.2). run-parallel: shorter CI-dependency paragraph (§7.1).
- Heavy walk: A. Its limit counts only the six references (router cancels); 410 bytes were left, and #317's check line plus #320's required paragraph add 407. A 500-byte margin would mean cutting a rule no ticket touches. Pin row 10: slack 5,000 to 6,000, margin 1,003.
- Section 5 adds both walk checks, four more router caps and the phrase bans over the whole plugin (none hit). Search terms are listed.
- QA pins that move, in test_bundle_326.sh: exp lines 27, 28, 29, 30, 37, 38, 39 and check line 144 (release section 4 names each check). Also pin rows 3, 4 (a0 at most 55), 9 (about 163,260) and 10.
Artifacts: contracts/326-standard.md, contracts/326-release.md, docs/agents/roles/architect.md
Decisions:
- #316 brief line and #323 rebase rule in run-roles.md *Brief rules* / rejected: router step 5 and run-parallel.md (break the Light walk) / cost to undo: move two paragraphs and their pins
- Router 3.3 pointer dropped; step 5's existing run-roles line names the brief rules / rejected: a separate pointer line (bytes in the Light walk) / cost to undo: one line
- Heavy walk slack raised to 6,000 (option A) / rejected: B alone (cannot reach the margin without cutting an untouched rule) / cost to undo: one number in a test
- run-parallel line 3 and *Parallel slices* pointer left unchanged / rejected: naming a conflict with main there (the rule is no longer in run-parallel.md) / cost to undo: two lines
Open questions: none
