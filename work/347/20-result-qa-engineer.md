# Result: qa-engineer — 347
Status: done
Abnormality: none
Progress:
  Done: feedback read (author and marker checked); the criterion texts of reviews/qa-347.md rewritten with no colon before the verdict; P2 of reviews/qa-347-scenarios.md extended to 12 walks, linked from every criterion; merge-gate check run; role file
  Next: none
Summary:
- Finding 1: every criterion text is rephrased with no colon or pipe before `: pass`. The gate now reads 14 criteria, all `pass`.
- Finding 2: P2 is now 12 numbered walks. Each names its reader, the text, what the text makes the reader do, and the criteria it covers (C1 to C13). Every criterion links P1 and P2.
- Re-verify: `merge-gate.sh check 358 --qa pass --security pass --touches contracts --paths "<the 63 PR paths>" --qa-file reviews/qa-347.md --kind instruction-markdown` prints `gate 358: pause`. Its only reason is `always human: contract` (exit 10), and it reports `verdict read: 14 criteria, 2 proof items (run-log, scenario-transcript)`.
- The verdict is unchanged: pass on build 0b6f05b. No test or plugin file changed in this round.
- Observation on walk 3, not a finding: `release.md` gives the lead no line for an unknown `release:` value (exit 5). Both script paths fail closed, so the lead stops at the refusal.
Artifacts: reviews/qa-347.md, reviews/qa-347-scenarios.md, docs/agents/roles/qa-engineer.md
Decisions:
- P2 rewritten as 12 numbered walks, each citing the criteria it covers / rejected: one walk per criterion (several criteria share one reading) / cost to undo: one section
- Walk 3 states only what was measured (exit 5, both paths fail closed) and that `release.md` has no line for it / rejected: claiming a lead rule the text does not hold / cost to undo: one paragraph
Open questions: none
