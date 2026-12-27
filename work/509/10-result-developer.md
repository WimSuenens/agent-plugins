# Result: developer — 509
Status: done
Abnormality: none
Progress:
  Done: all five findings reworded in English and Dutch; `npm test` in apps/site, `node --test tests/site/names.test.mjs` and `npm run build` green. Commit: see git log of item/509.
  Next: none
Summary:
- F1: factory page now says: a merge asks for your yes; only a small (light) slice merges without asking, and only when QA and security pass, the checks are green, the proof is attached and no one-way door is open (SKILL.md step 8.1, `auto-merge`).
- F2: "one thin slice at a time" became "in thin slices, and several slices can run side by side when they touch different files" (SKILL.md line 27).
- F3: toolkit page: Docker when installed, local Python when not, and a stop-and-ask when Docker is installed but not running (`run.sh`, exit 3 note).
- F4: wayfinding page: provisional until locked, locked by shipped code or by being irreversible by nature with the trade-off made on purpose (reversibility skill, *Locked and provisional*).
- F5: the two `plugin.json` files declare no dependency; the README says the overlay sits beside upstream and step 2 installs it. Wayfinding and Design now say a layer over its skills, which you install beside it (wayfinding keeps that its setup skill and wayfinder call skills of it: `/grilling`, `/domain-modeling`, `/to-tickets`). No dependency is claimed.
- Dutch wording written to say the same, in natural Dutch; the Dutch page keeps the term "security".
- Checks: `npm test` 66 of 66; `names.test.mjs` 26 of 26; build a11y 24 pages 0 violations, perf 0 over budget (heaviest 142 of 200 KB).
Artifacts: apps/site/src/content/docs/how-the-factory-works.md, apps/site/src/content/docs/nl/how-the-factory-works.md, apps/site/src/content/docs/wayfinding.md, apps/site/src/content/docs/nl/wayfinding.md, apps/site/src/content/docs/design.md, apps/site/src/content/docs/nl/design.md, apps/site/src/content/docs/toolkit-and-discover.md, apps/site/src/content/docs/nl/toolkit-and-discover.md, work/509/10-result-developer.md
Decisions:
- F2 worded as "when they touch different files" (path lists) in plain words / rejected: quoting "path lists" / cost to undo: one sentence per language.
- F4 as one sentence with the colon form "provisional until it is locked: either ... or ..." / rejected: two sentences / cost to undo: one sentence per language.
Open questions:
- Rows of `docs/agents/docs-claims.md` my rewording makes stale (docs-writer's, not edited): C38 (says "fall back to a local Python environment"; the page now adds that Docker installed but stopped makes the skill stop and ask); C26 (covers only how a decision starts provisional; the page now also states the second route to locked, by nature and on purpose: a row for it may be needed); C27 and C40 (say the wayfinding and design plugins build on or sit on mattpocock-skills; the pages now word it as a layer installed beside it, and C40 lists `plugin.json` dependencies, which wayfinding and design do not declare; only factory and branding do, so the C40 evidence list needs checking). C13 still matches the new factory sentence; C17 and C24 are unaffected.
Missing: none
