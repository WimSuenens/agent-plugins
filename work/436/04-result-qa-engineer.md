# Result: qa-engineer — 436
Status: done
Abnormality: none
Progress:
  Done: both reported test faults judged and fixed, screenshots (75c838c); site suite, tests/run.sh, path check, UI critique, verdict and role note (the commit of this file)
  Next: none
Summary:
- Verdict pass (reviews/qa-436.md), no blocking finding.
- Both reported faults were in the tests, not the build; fixed in tests/site/wiki.test.mjs and lib.mjs. The suite now takes about 8 minutes (measured beside tests/run.sh).
- Site suite 333 of 334 pass, 1 skipped (actionlint not installed); npm test 32 of 32; build with 0 accessibility violations; tests/run.sh ALL PASSED; no off-list path.
- Low: with browser storage blocked the theme control does nothing and logs page errors.
- UI critique (reviews/ui-436.md): looks like prototype G; 7 minor, no major. Largest: side columns scroll away on long pages, the prototype keeps them in view.
- Security's low contentHtml finding was not re-checked by me.
- Human-only: the feel against prototype G, and the new Dutch titles and panel.
Artifacts: reviews/qa-436.md, reviews/ui-436.md, reviews/qa-436-shots, tests/site/wiki.test.mjs, tests/site/lib.mjs, docs/agents/roles/qa-engineer.md
Decisions:
- Fixture copies get their own node_modules and are removed at process exit / copies inside the work tree or the home folder / minutes.
- AC-7 walks one round of Tab / counting only shown elements in advance / minutes.
- Side columns that scroll away are rated minor, since no contract or direction line asks for them / major, back to the developer / one rework round.
Open questions: none
Missing: none
