---
status: proposed
---

# The factory has a ux-designer role for items with a visual result

Decided by the person in a grilling session on 2026-12-27, under slice [#490](https://github.com/WimSuenens/agent-plugins/issues/490) of the map [#431](https://github.com/WimSuenens/agent-plugins/issues/431). Extends [0029](0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md) (roles are sized per item) and [0031](0031-the-documentation-site-is-a-starlight-site-with-its-own-theme-and-switchable-looks.md) (a counted direction).

Until now an item with a visual result got a demo: the developer built the screen and the qa-engineer wrote a critique of it. The screens that came out were functional and generic, because no role owned how a screen should look and no one compared the build with an approved screen.

## Decision

- **A new role, `ux-designer`, sits after the architect and before devops and the developer** in the role path. A flow-table row whose Adds say `designer` puts it there; the Visual result row says `demo, designer` where the design plugin is present, and `demo` where it is not.
- **It works in the project's own direction.** Without `design/direction.md` it stops with `Status: blocked` and the person is asked to run the design plugin's `direction` first. It never invents a direction.
- **Design task:** a code prototype in the project's stack, screenshots at phone and desktop width of every state (empty, error, real data), a self-critique and rework in at most 2 rounds, then a hand-over with `Prototype`, `Screenshots`, `States`, `Fixed`, `Free`, `Weak points` and `Not checked`. The person judges the screen from the screenshots and the prototype; the role never approves its own screen.
- **Second pass:** after the build the role compares screenshots of the build with the approved screen and writes `reviews/ui-<id>.md`. QA reads that file instead of writing its own critique; `blocker` and `major` deviations hold the merge, `minor` and `polish` do not.
- **The role uses the design plugin's `screen` and `ux-review` when the plugin is installed.** Without it the Visual result row stays a demo, so the factory depends on no design plugin and no framework.
- **A light item has no designer.** `plan-check.sh item` reads a role path that names `ux-designer` as a standard item, like the architect.
- **Detection is by the project.** The setup writes `designer` only when the project carries `plugins/design/skills` or enables `design@…` in its own `.claude/settings.json`; a person with a user-scope install adds the word by hand.

## Consequences

- The factory now has eight role agents besides the integrator. The scripts that list roles (`role-files.sh`, `plan-check.sh`, `flow-size.sh`, `skip.sh`, `guard-memory.sh`, `role-knowledge.sh`, `calibration.sh`, `overturns.sh`, `board.sh`) and the prose that counts them know the new name.
- **Not done here, each a two-way door:**
  - The hansei record keeps its per-role lines for the seven earlier roles (`feedback briefs …`, `spend …`). A ux-designer task is counted in the ledger and the stage walk, but has no line of its own until the record's next version. Trigger: the first run record that contains a ux-designer task.
  - A visual item that fires only the Visual result row is a light item (1 point) and runs without the designer. Whether the row should carry more points is read from the first real items. Trigger: a visual item that should have had a designer and was sized light.
  - The setup does not detect a user-scope install of the design plugin.
- **Amended 2026-12-27 (#500).** The role has the Skill tool. Its dependency is on the design plugin's `screen` and `ux-review` skills, never on a framework; without the plugin the Visual result row stays a demo.
- **Unverified** until a run uses the role on a real item: the hand-over is enough for the developer to build from; the second pass finds what the build lost; the two rounds are the right number. Slice #490 puts these under test with the Hooks and Manifests reference pages of the documentation site.

## Considered options

- **The qa-engineer keeps the visual work.** Rejected: QA is independent of the build by design and cannot also own how the screen should look.
- **The role after the developer, as a reviewer only.** Rejected: it finds faults, not blandness (#432); a prototype to react to comes before the build.
- **A rule in the developer's role file.** Rejected: the person asked for a role with its own result and its own place in the path.
