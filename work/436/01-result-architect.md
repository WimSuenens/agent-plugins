# Result: architect — 436
Status: done
Abnormality: 1 blocked-input — the brief asks for a Starlight documentation check but the architect has no documentation tool and its shell reads only the tracker and git — https://github.com/WimSuenens/agent-plugins/issues/440
Progress:
  Done: shell contract (51c760a), look G contract (c5ee131), changed expectations (ffb7e7e), ADR 0031 with 0022 superseded and glossary (c9ab4d8), superseded notes (3d078d5), final fix and this result
  Next: none
Summary:
- Three contracts and ADR 0031 are written; step 1 only; no factory release; site.yml unchanged.
- Starlight's own routing and sidebar suffice, on one condition: every page has Dutch.
- Starlight facts are assumptions A1 to A7 (unverified); developer checks them first.
- Dependencies: starlight 0.43.2, markdown-remark ^7.3.0 (peer), fontsource jetbrains-mono 5.3.1.
- Visible changes: no Reference link in the top bar; tree behind a menu on phones; "Needs" on Home waits for step 2.
- QA: many tests/site checks become untrue; the #225 guard in section.test.mjs must go.
Artifacts: contracts/436-starlight-shell.md, contracts/436-look-g.md, contracts/436-changed-expectations.md, docs/adr/0031-the-documentation-site-is-a-starlight-site-with-its-own-theme-and-switchable-looks.md, docs/adr/0022-the-documentation-site-has-an-editorial-wiki-look.md, CONTEXT.md, contracts/156-site-skeleton.md, contracts/188-page-tree.md, contracts/188-wiki-components.md, contracts/244-inline-names-check.md
Decisions:
- Hand-written pages go through Starlight's docs route, generated ones are custom pages / own route files rendering the shell (rejected: would contradict "routing used, not replaced") / days.
- Every page needs Dutch; `alsoListedIn` removed / Starlight's English fallback under /nl/ (today no page is affected) / hours.
- Content moves to src/content/docs with a checked `title`, plus `steps: true` / own content loader / hours.
- Sidebar: a page with children is a group that holds the page itself first / override that makes group labels links / hours.
- Top bar loses the Reference link, its landmark holds the brand / keep the link against the direction / minutes.
- Skip link targets Starlight's page title instead of main / override to keep #main / minutes.
- Path bar draws the breadcrumb with page titles / show the URL slug and hide the breadcrumb / hours.
- Without scripts the tree stays visible and the colours follow the system / menu and dark default only / hours.
- "Needs" on Home and all Home motion go to step 2 / in step 1 / minutes.
- Getting started: one paragraph split, two note titles from prototype G (Dutch drafted) / content untouched, direction line dropped / minutes.
- Code label follows the block's first character (`/` is a session) / a language tag per fence; reopen at the first block that is not a command / minutes.
- "Your turn" paragraph is only marked; G draws it as plain text / note box / minutes.
- Font from the fontsource package / font files committed by hand / minutes.
- Only visible icons are held to the direction's four drawings / remove Starlight's icons from the markup / hours.
Open questions:
- Map #431 notes say to name source, licence and size and wait for the owner's yes before any download, in a line about external skills. Does it cover the three npm packages? Sizes are not measured yet.
- G needs Starlight's frame, header and right column rearranged by overrides. I read this as customising, not "working against Starlight" (#436, looks line); step 3 will test that reading.
Missing: none
