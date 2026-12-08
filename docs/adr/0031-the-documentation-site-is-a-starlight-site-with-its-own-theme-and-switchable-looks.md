---
status: accepted
---

# The documentation site is a Starlight site with its own theme and switchable looks

Supersedes [0022](0022-the-documentation-site-has-an-editorial-wiki-look.md). Slice [#436](https://github.com/WimSuenens/agent-plugins/issues/436) under map [#431](https://github.com/WimSuenens/agent-plugins/issues/431). The person's choice is recorded in the resolution of the comparison ticket: https://github.com/WimSuenens/agent-plugins/issues/432#issuecomment-7438050577. The change from one structure to a layout per look is recorded in [`design/references/verdicts.md`](../../design/references/verdicts.md) (2026-12-06).

## Context

The site of 0022 is a hand-built Astro shell with one editorial look. A comparison of design approaches (#432) found three major faults in it (no primary action on Home, commands cut off on a phone with no way to copy them, navigation filling much of the first phone screen) and produced looks the person rated higher. The behaviour must survive: English at the root and Dutch at `/nl/` with a remembered choice, generated reference pages, navigation from one page tree, draft marking, the `/agent-plugins/` base path and the accessibility check in the build.

## Options considered

- Starlight with the site's own theme: chosen. It brings the shell a documentation site needs (sidebar, contents, theme, languages, phone menu) and stays on Astro. `(architect)` The person's verdict was "Starlight: yes; the labels above code blocks must be clearer"; no reason was given.
- Keep the own Astro shell and restyle it: rejected, the person gave no reason. The shell's phone menu, theme choice and layout would all be built and kept by this project. `(architect)`
- Starlight with its default theme: rejected, the person gave no reason. It would not give the chosen looks. `(architect)`
- One look instead of three: rejected, the person gave no reason. The person chose looks G (default), D and A; no reason per look is recorded. `(architect)`
- One shared structure for all looks: rejected, the person gave no reason. It would have cost D and A much of their character. `(architect)`
- Own markup per look: rejected. Three sites to maintain. `(architect)`

## Decision

1. The site stays on Astro and uses **Starlight**, with its own routing and sidebar. The page tree stays the one source and feeds the sidebar. Customisation goes through Starlight's options, custom CSS, component overrides and custom pages.
2. **One markup, a layout per look**, done in CSS: G "workbench" (default), D "one-way door", A "assembly sheet", each light and dark. [`design/direction.md`](../../design/direction.md) holds the figures. Step 1 of #436 ships G only; D and A come last and are what is cut if the slice grows too large.
3. Every page exists in English and Dutch. Starlight would otherwise serve an English page under `/nl/`, and avoiding that for single pages would mean replacing its routing.
4. Search stays off.

**Provisional** until a slice ships on it.

## Consequences

- The editorial look and the serif type go. The site loads a self-hosted font and client script (Starlight's, the copy button, the language choice), so the deferral of performance budgets fires: [#439](https://github.com/WimSuenens/agent-plugins/issues/439).
- A new dependency with its own release rhythm: layout overrides may need work at a Starlight upgrade.
- Content moves into Starlight's content collection and needs a title in each file, checked against the page tree.
- A page can no longer be published in English only. Trigger to reopen: the first page that must ship before its Dutch draft.
- The build's accessibility check sees the light theme only; the other themes and looks are covered by tests.
- Content carries no layout markup, so a later look stays a styling change.

## Way back

Leaving Starlight means rebuilding the shell (about two weeks, an estimate); content and the page tree survive. Supersede this ADR with the one that records the new direction.

## Non-functional targets served

Maintainability (less shell of our own, one markup, role-named colour tokens, layout-free content), accessibility (the unchanged check, contrast in both themes, reduced motion) and use on a phone. Speed is weaker until #439 sets budgets.
