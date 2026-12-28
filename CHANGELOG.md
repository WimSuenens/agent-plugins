# Changelog

One entry per item, newest first. Entries are grouped by plugin. The factory is the only plugin with a version so far: its releases are tagged `factory-v<semver>`, and each tag points at the release commit on `main` (ADR 0012). Other plugins install from their current commit and have no entries here, except `branding`.

## factory 3.21.0 (#511, #512)

Release: `3.21.0`, a **minor** release cut by hand on the branch of #511 and #512, outside a run (standard work changed).

### #511

### #511

The developer checks what a document says against the file that owns it.

**What changes for the person who runs it:**

- **Claims are checked at the build.** When a change states in a document how something behaves, the developer reads each claim against the file that owns it and lists it, with that file, in the result under `Progress` as `Claims:`.

### #512

The verdict rule says which proof the merge gate asks for.

**What changes for the person who runs it:**

- **QA is told the gate's rule where it writes the verdict.** Every criterion, light or standard, links at least one proof item of the artefact's kind; other items may be linked beside it. The gate and the proof-kind table are unchanged.

**Tests.** `tests/factory/test_claims_proof_511_512.sh` (new).

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-28: standard `ba907c618ccbbd2682ebea0fd412521ee15c4bd86e00ed2479808206b2908fb5`, tooling `e50ec9ced0d73fb04320794ea8ee9f8541132f3f5f3c48ef562af41618a19551`.

## factory 3.20.1 (#506)

Release: `3.20.1`, a **patch** release cut by hand after the merge of #507, outside a run (factory files changed).

### #506

The merge gate says when a check never got a runner.

**What changes for the person who runs it:**

- **A check that is not green because GitHub assigned it no runner now says so.** The gate's reason reads "runner not assigned, so no test ran, for: <check>" and names the way out (re-run the check, or record a local full run for the PR head). The verdict does not change: such a check still blocks the merge, and the gate never turns it green or skips it. When the lookup fails, or the check failed for another reason, the reason reads as before.

**Tests.** `tests/factory/test_gate_runner_506.sh` (new, 14 checks).

**Unverified.** The wording of GitHub's message ("not acquired by Runner") is what the gate looks for; if GitHub changes it, the reason falls back to the old line.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-27: standard `26f84d9f6709e89e80477d6966309a929e8e322ffa90cbed4d48f9ea88353aa8`, tooling `e50ec9ced0d73fb04320794ea8ee9f8541132f3f5f3c48ef562af41618a19551`.

## factory 3.20.0 (#500, #501, #502, #503)

Release: `3.20.0`, a **minor** release cut by hand after the merge of #504, outside a run (standard work changed).

### #500

The ux-designer can call the skills its text names. Decided with the owner on 2026-12-27, after the first real item with the role (#494).

**What changes for the person who runs it:**

- **The `ux-designer` agent has the Skill tool.** Its standard text says once, in *The design plugin*, that it depends on the design plugin's `screen` and `ux-review` skills and on nothing else outside the factory. Without the plugin the lead still does not brief it.

**Tests.** `tests/factory/test_ux_fixes_500_503.sh` (new) pins the tool and the sentence.

**Unverified.** No run has called the skills through the tool yet.

### #501

The ux-designer owns its paths.

**What changes for the person who runs it:**

- **The ownership table gives `design/` (its hand-over and prototype folders; `design/direction.md` stays the person's) and `reviews/ui-*` to the ux-designer**, in this repository's table and in the table that setup writes for a new project.

**Tests.** `tests/factory/test_ux_fixes_500_503.sh` (new) checks that the ux-designer's commits there are not flagged and another role's are.

**Unverified.** Projects that set up the factory earlier keep their table until they add the two rows.

### #502

Where hand-over assets live.

**What changes for the person who runs it:**

- **The ux-designer keeps the scripts that build the prototype and take the screenshots in the repository; the built prototype and the screenshots go on the ticket or stay outside it.** The hand-over's `Screenshots` heading lists where each can be found.

**Tests.** `tests/factory/test_ux_fixes_500_503.sh` (new) pins the rule sentence.

**Unverified.** The lead has no step yet that posts the screenshots on the ticket by itself; it does so when it shows the screen to the person.

### #503

The label template no longer asks for an absolute path.

**What changes for the person who runs it:**

- **The `plugin root` line of the hansei label is written with a leading `~/`** in place of the home directory, as the protocol's path rule says. The lead state no longer trips the home-path check of the test run.

**Tests.** `tests/factory/test_ux_fixes_500_503.sh` (new) pins the line.

**Unverified.** The earlier check of the home-path scan is not part of this change.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-27: standard `26f84d9f6709e89e80477d6966309a929e8e322ffa90cbed4d48f9ea88353aa8`, tooling `f0a61d5bc072eb8c69c9eb159a0d8cfcb5f1e9df5346a78e900036f74de4db89`.

## factory 3.19.0 (#490)

Release: `3.19.0`, a **minor** release cut at the close of run #490 (standard work changed).

### #490

A UX designer role for items with a visual result, decided with the owner on 2026-12-27 (ADR 0033).

**What changes for the person who runs it:**

- **New role: `factory:ux-designer`.** For an item whose flow-table row says `designer`, it designs the screen as a code prototype in the project's stack before the build, with screenshots at phone and desktop width of every state, and hands it to the developer. After the build it compares the result with the approved screen; `blocker` and `major` deviations hold the merge.
- **It works inside `design/direction.md` and stops without one**, asking you to run the design plugin's `direction` skill first. It never approves its own screen: you judge it from the screenshots and the prototype.
- **`setup-factory-skill` writes `demo, designer` into the Visual result row** when the project carries or enables the design plugin; otherwise the row stays a demo. A light item never has a designer.
- **The scripts that list roles know `ux-designer`** (role path order, skip, the memory guard, role knowledge, board `Role` options, overturns, calibration).

**Tests.** `tests/factory/test_ux_designer_490.sh` (new).

**Unverified.** No run has used the role yet; slice #490 puts it under test with the Hooks and Manifests reference pages of the documentation site. The hansei record has no per-role line for it yet.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-27: standard `0d1f57b3222c3587523b026581beb16b6085371df4b5ed4f040347921d722d9f`, tooling `f0a61d5bc072eb8c69c9eb159a0d8cfcb5f1e9df5346a78e900036f74de4db89`.

## branding (#485 to #488)

Icons, decided in a grilling session on 2026-12-23: a library set as the base, 6 to 12 own brand icons, open licences only.

**What changes for the person who runs it:**

- **`identity` picks the icon set and measures it.** Offered sets have an open licence (MIT, ISC, Apache-2.0, CC0); one that asks for attribution comes only on request, as `licensed`. `icon-stroke.mjs` reads the set's real stroke width from a local package or, after saying so, from jsDelivr (only the set's name leaves the machine). A set at 2 px against a decision of 1.5 px is reported with both ways out; a set drawn with filled shapes has no stroke to measure, and the report says so. Measured on 2026-12-23: Lucide 2 px, Tabler 2 px, Heroicons outline 1.5 px, Phosphor and Material Symbols filled.
- **`brand.md` gets an optional list `icons`** (`set`, `source`, `licence`, `path`, `size`, `stroke`). The format stays 1. `brand.tokens.json` carries `icon.size` and `icon.stroke` (DTCG `dimension`) and names the sets.
- **New: `/branding:icons`.** Draws 6 to 12 icons only this brand has, in three style directions you choose from, then the rest in the chosen one. `check-icons.mjs` fails an icon that is not on the 24 px grid, has another stroke width than the decision, is filled, uses more than one colour or one outside the palette, mixes line caps or joins, holds text, a raster or CSS, or leaves the safe area of 2 to 22. `sprite.mjs` writes `icons.svg` and a proof sheet next to library icons. The set stays a concept until a designer has finished it.
- **The style guide and the presentation show the set.** The guide states size and stroke; library icons are copied inline by `icon-specimens.mjs` with the line "Icons: <set>, <licence>, <source>" and `assets/icons/LICENSE-<set>.txt`. `check-showcase.mjs` fails on a specimen without them, on a copied icon of a `licensed` set and on a set `brand.md` does not list.

**Tests.** `icons.test.mjs`, `check-icons.test.mjs`, `sprite.test.mjs` (new) and new cases in the showcase tests; `node --test tests/branding/*.test.mjs` passes. `check-icons.mjs` was run over all 2298 Lucide icons as a sanity check of the parser: 2194 pass, the rest are real exits from the safe area or intentional filled dots. The proof sheet and both examples were rendered at 1440 and 390 px.

**Unverified.** Nothing ran in a live Claude Code session, so whether `/branding:icons` draws icons that pass the checks on the first rounds is unknown. Path bounds use control points for curves (a hull that can overshoot a little). The licence text is the set's own LICENSE file as fetched; no lawyer has read this. Heroicons' outline and solid variants share one set: the measurement reports both.

## branding (#478 to #483)

Five fixes found while a real brand was made with the plugin, and one change to the feedback form the owner asked for. Decided with the owner on 2026-12-23.

**What changes for the person who runs it:**

- **`tokens` writes `branding/brand.tokens.json`** (was `tokens.json`), the file name the Design Tokens format recommends, with the vendor key `io.github.wimsuenens.branding` in `$extensions`. A font in `brand.md` may carry `fallback: serif | sans-serif | monospace | system-ui | cursive | fantasy`; its token is then an array, the family first, ready to become a font stack. The old `tokens.json` is not deleted: `tokens` names who still reads it and asks. Code that reads `branding/tokens.json` reads the new name after the next run of `/branding:tokens`.
- **`identity` measures the palette before it writes the Colour decisions.** `contrast.mjs --colours role=#hex …` prints the pair table for a palette that is only proposed.
- **Fonts are embedded by a script.** `embed-fonts.mjs` turns every open font with a file into an `@font-face` with base64 `woff2` (a `.ttf`, `.otf` or `.woff2`), without a Python install. It does not subset: a large font is reported as such.
- **Feedback in the presentation opens in one dialog (#483).** A click on any decision tag opens a dialog with that decision's form; "Previous" and "Next" step through all decisions (and wrap round); a click outside or Escape closes it, and nothing typed is lost. The downloaded file is unchanged. A presentation made earlier has the old layer: run `/branding:showcase presentation` again to get the dialog.
- **`check-showcase.mjs` fails on two layout faults:** a CSS rule that takes a `data-d` span as a direct child (the feedback layer wraps it in `div.brf-wrap`), and a logo `<svg>` without `viewBox` or a `<use>` without `width` and `height`. The reference says why; both examples now follow it.

**Tests.** `embed-fonts.test.mjs` (new; every table of a font comes back byte for byte out of the Brotli stream), `layer-browser.test.mjs` (new; the dialog driven in Chromium, skipped when Playwright is not installed) and new cases in the tokens, contrast and showcase tests; `node --test tests/branding/*.test.mjs` passes. The wrapper's output was loaded in headless Chrome: two variable fonts, both `loaded`.

**Unverified.** Nothing ran in a live Claude Code session. The dialog was not tried in Safari or Firefox. The woff2 uses the null transform for `glyf`: Chrome decodes it, Safari and Firefox were not tried, and no external woff2 validator ran. The DTCG file was not run through a token tool.

## branding (#476)

Readers of the presentation can answer in it. Decided in a grilling session on 2026-12-21.

**What changes for the person who runs it:**

- **Feedback in `presentation.html`.** A "Give feedback" button: per `draft` decision a proposed rewording (with restore), a comment, "agree" and "remove"; a comment per `approved` decision, per slide and in general. Kept in the browser, downloaded as a `.json` file and opened again from one.
- **New: `/branding:showcase feedback`.** It reads `branding/feedback/`, shows every reader's proposal next to the current text and, after your answer, writes the rewordings you take into `brand.md`. Everything else goes to `strategy` or `identity`. It approves nothing.
- **A presentation made earlier has no feedback layer.** Run `/branding:showcase presentation` again to get it.

**How.** The layer is a fixed script (`review-layer.js`), put in the file by `feedback.mjs add`; the model writes no storing or downloading code. `check-showcase.mjs` now fails on a presentation without it, or with one older than `brand.md`, and on a decision text outside its `data-d` span.

**Tests.** `tests/branding/feedback.test.mjs` (new) and a new case in `showcase.test.mjs`; `node --test tests/branding/*.test.mjs` passes. The example presentation with the layer was driven in headless Chromium: editing, restore, reload, download, opening a file, a proposal on a changed text, print styles and a 390 px screen.

**Unverified.** Nothing ran in a live Claude Code session: whether `showcase` marks up a presentation the checker accepts, and whether the `feedback` mode holds to its steps. The page was not opened in Safari or Firefox, or from a mail client.

## branding (#473)

Changes after the first round of use questions. Decided in a grilling session on 2026-12-21.

**What changes for the person who runs it:**

- **`setup-branding-skill` is now `tokens`.** It does the same three things. Run `/branding:tokens` where you ran the old name; nothing in a project needs to change.
- **New: `/branding:help`.** It explains the plugin, reads `branding/` and names the next step. It changes nothing.
- **`templates` asks what you want.** Types, formats and layouts come from a grilling interview: ten types in a catalogue plus "something else". Layouts are shown as Excalidraw mockups with a choice box and feedback boxes; what you type or move is read back. Nothing is built before you confirm, and the choices are kept in `branding/templates/templates.md`.
- **`strategy` and `identity` grill.** Each round asks everything that can be asked at that moment, with no maximum of four.
- **A dependency.** The plugin now installs `mattpocock-skills` with it.

**Tests.** `tests/branding/mockup.test.mjs` (new) and new cases in `plugin.test.mjs`; `node --test tests/branding/*.test.mjs` passes. A mockup was opened in the webview of the Excalidraw VS Code extension 3.9.3 in a headless browser: typing in the boxes and dragging a block came back through `mockup.mjs read`.

**Unverified.** Nothing ran in a live Claude Code session: whether the three interviews hold to grilling's rules, whether the type files steer the questions and the built files well, and whether `help` picks the right next step. The mockup was not opened in VS Code itself or on excalidraw.com, only in the extension's webview.

## branding (#471)

New plugin, no `version` (it installs from the current commit, like `design`). Seven skills: `strategy`, `identity`, `showcase`, `templates`, `review`, `principles` and `setup-branding-skill`. The decision is [ADR 0032](docs/adr/0032-brand-md-is-the-one-source-of-a-brand.md); the format is [contracts/471-brand-format.md](contracts/471-brand-format.md), shipped once as `plugins/branding/references/format.md`.

**What it gives the person who runs it:**

- **One source.** `branding/brand.md`: numbered decisions, each `draft` or `approved`; the file is `approved` only when every section has a decision and all are approved. A changed approved decision goes back to draft and is logged under `Changes`.
- **Interviews that bring an answer.** `strategy` and `identity` ask at most four questions a round, each with a recommended answer.
- **A presentation and a style guide.** `showcase` makes `branding/presentation.html` for the decision makers and, only from an approved brand, `branding/style-guide.html` for everyone who applies it. Both are one file with no external resource.
- **Templates and reviews.** `templates` makes slides, a document, a one-pager and social formats; `review` reports off-brand work as findings with the decision number.
- **Measured, not guessed.** `contrast.mjs` (WCAG), `check-logo.mjs`, `check-palette.mjs`, `check-showcase.mjs`, `brand.mjs` and `tokens.mjs` are deterministic and tested.
- **Design takes the brand as given.** `design:direction` and `design:design-system` read an approved `branding/brand.md` and never edit it.

**Tests.** `tests/branding/*.test.mjs` (`node --test tests/branding/*.test.mjs`) and the scenario cards in `tests/branding/scenarios.md`. `claude plugin validate plugins/branding` passes with two warnings: the missing `version` and the `domain` field, both intentional across this repo.

**No pilot.** No company was used as a pilot. The plugin is built completely and the owner tests it with a brand of their own.

**Unverified.** Nothing ran in a live Claude Code session. What only a session shows: whether the interviews keep to four questions with a recommendation each; whether `templates` reaches the brand's fidelity with `anthropic-skills:pptx`, `docx` and `pdf` (if not, we build our own generator, which is the deferral trigger); whether `review` cites the right decision for real work; whether the copy buttons of the style guide work in the owner's browser; and that the citations of `principles` were written from the literature as known and not re-read. The Dutch site page is a draft until `review.nl` is set to `reviewed`. The site built, its 34 tests, the accessibility check (0 violations) and the performance budget passed locally.

## factory 3.18.0 (#342)

Release: `3.18.0`, a **minor** release: standard text changed (`references/protocol.md`, the architect's, product-owner's and QA-engineer's agent files). No tooling changed, so the tooling fingerprint is the same as 3.17.0's. No migration: no record, ledger, marker or file layout changes. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

The contracts are [342-standard](contracts/342-standard.md) (who measures a figure, the architect's shell, and the brief's read with `--jq`) and [342-release](contracts/342-release.md) (the version, the changelog, the texts that state a changed rule, and the pins).

**What changed for the person who runs the factory:**

- **The architect checks a claim about the test suite by reading.** Its shell starts no process, so a figure only a run gives (a test's result, a byte budget for new text) is named unverified in the contract, and QA measures it before it builds tests on it.
- **A feedback to the architect asks for no measured figure.** The lead asks QA for it instead. In a light item, which has no architect, QA owns every measurement.
- **A sentence that quotes a shell command is searched over the tests** by the command and its flags, not only by the sentence.
- **The architect and the product-owner read their brief with `--jq`.** Their shell starts no interpreter, so the read prints the author's login on line 1 and the body from line 2.

**Tests.** `tests/factory/test_suite_claims_342.sh` (new) checks the new texts and the architect's Done list of 16 items. `tests/factory/test_bundle_326.sh` counts the same 16 items. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Old texts confirmed, not changed.** The protocol's *Shell* section and ADR 0010 state the shell, which is the premise of this release. `docs/agents/issue-tracker.md` names the base brief read, which stays true. The other five agents read their brief without `--jq`, because they have an interpreter. The entries of 1.x to 3.17.0 state history.

**Unverified.** Nothing ran in a live factory session. What only a live run shows: whether the architect and QA follow the new split, whether a light item's QA measures the figures its brief names, and whether the `--jq` read gives the same two lines for a body that starts with a blank line.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-01: standard `461bd8054c4266ef0c5721ae12bf3aa73f67f87ecbcb93fe072fc272d8f2aeb1`, tooling `09b037c78261a9a3c592843a700c56c335a515ac101a0f0dbd0c3dbd7f448547`.

## factory 3.17.0 (#350)

Release: `3.17.0`, a **minor** release: standard text changed (`skills/run/SKILL.md`, `references/run-roles.md`, `references/protocol.md`, `references/hansei.md`, the new `references/item-band.md` and the four agent files `developer.md`, `qa-engineer.md`, `security-reviewer.md` and `docs-writer.md`) and tooling changed (`scripts/merge-gate.sh`, `scripts/plan-check.sh`, `scripts/ledger.sh`, `scripts/andon-detect.sh` and `scripts/board.sh`, and the setup skill). Both fingerprints change. No migration: no record, ledger, marker or file layout changes (the hansei record stays at v6, the A3 at v4, the baseline marker at v1, the ledger at v1), and `factory-state` stays at 2. The board's `Kind` gains the option `item` for new boards only; an older board keeps working. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

The decision is [ADR 0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md), now accepted. The contracts are [350-item-band](contracts/350-item-band.md) (each item is sized, and a light item runs lean), [350-merge-gate](contracts/350-merge-gate.md) (a light item merges on the gate, a standard item waits for the person), [350-router-items](contracts/350-router-items.md) (the router's shared text speaks of items, and a direct run's card is an `item`) and [350-release](contracts/350-release.md) (the version, the changelog, the texts that state a changed rule, and the pins).

**What changed for the person who runs the factory:**

- **Each item is sized on its own.** The flow table sizes every item, not only the run, so a small ticket in a large run gets a light path. The item's band sets its roles and its test depth.
- **A light item runs lean.** It runs the developer and QA, with security and docs only for the areas they own. QA and the proof are never left out. A light item shows no role-task sub-issues on the board: its briefs and results are files in its work folder.
- **A light item merges on the gate.** When everything passes, it merges without your yes. A normal or heavy item now waits for your yes before it merges, even when the gate passes.
- **A light item keeps the short record.** Its ledger and hansei record stay per item, and its rework is counted from its feedback brief files.
- **The plan the gate reads is checked in full.** The gate reads only the newest plan comment that the Lead itself wrote, and for a light plan it also runs the full plan check against the table on main. A plan whose band or role path cannot be read with certainty (a repeated line, a missing role path, a role name that is not one of the eight roles) counts as standard, so its merge waits for you.
- **An item that gains tickets is sized again.** A join re-sizes the item upwards only, and a light item's brief ends with its path list, which QA checks the diff against.
- **A direct run's tickets show the kind `item`.** On an existing board, add the option `item` to the `Kind` field and to the History view's filter (setup step 8); until then they show `slice`.
- **The run skill's shared text speaks of items.** The map route and the machine names keep their words for now.

**Tests.** `tests/factory/test_item_band_350.sh` (new) checks the light-item rule on fixture plans, the procedure of `references/item-band.md`, the gate's outcomes for a light and a standard item, and the board's `item` kind. The pins of earlier tests that quote a moved sentence move with it, as contract 350-release section 4 lists. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Old texts confirmed, not changed.** The router's measurement profile still says that under `measurement: lite` the hansei record is the short form: a light item is a second way to it, stated in `references/item-band.md`. The map route's texts and the machine names (the snapshot's `slices` key, the start gate's flag and event, the flow table's "More than 3 expected slices" row) keep their wording, as ADR 0029 defers them. The entries of 1.x to 3.16.0 and the contracts of earlier slices state history.

**Unverified.** Nothing ran in a live factory session. What only a live run with light items shows: whether light items are as small as their band says, and how often a light item is sized up mid-way.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-12-01: standard `eeb7b3005cc69a98115089f911bea2a6a8d8c15cfb8fd51b18c389952d93d4b7`, tooling `09b037c78261a9a3c592843a700c56c335a515ac101a0f0dbd0c3dbd7f448547`.

## factory 3.16.0 (#349)

Release: `3.16.0`, a **minor** release: standard text changed (`skills/run/SKILL.md`, `references/run-route.md`, the new `references/items.md` and `agents/integrator.md`) and tooling changed (`scripts/integrator.sh`, `scripts/plan-check.sh` and `scripts/start-gate.sh`). Both fingerprints change. No migration: no record, ledger, marker or file layout changes (the hansei record stays at v6, the A3 at v4, the baseline marker at v1), and the integrator's board snapshot gains an optional `tickets` key: without it the plan is as before. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

The decision is [ADR 0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md), now accepted. The contracts are [349-bundling](contracts/349-bundling.md) (the integrator's plan bundles tickets into items), [349-direct-route](contracts/349-direct-route.md) (the direct route's texts speak of tickets and items) and [349-release](contracts/349-release.md) (the version, the changelog and the texts that state a changed rule).

**What changed for the person who runs the factory:**

- **Tickets are bundled into items by path overlap.** In a direct run you give tickets and their dependencies. The Lead estimates each ticket's paths, and the integrator bundles tickets whose paths overlap into one item (one branch, one pull request), runs items that do not overlap side by side, and orders them by their dependencies. The same board gives the same bundling.
- **A late overlap merges or waits.** When an architect's contract shows an overlap the estimate missed, the two items merge when neither has started building; otherwise the later one waits. A shared entry alone (the changelog, `CONTEXT.md`, the ADR number) does not bundle two tickets.
- **A malformed board is refused by name.** A snapshot whose `tickets` is present and not an array, or whose ticket is malformed (no id, a `started` that is not a time, a line break or control character, an estimate with a space or a `*`, `?` or `[`), stops the plan with exit 2 and one line that names the file and the ticket, never the value.
- **A direct run speaks of tickets and items.** Its texts and its plan say `expected items` and `first item leaves out`. The word slice stays for the map route, and for now in the run text both routes share (until ADR 0029's slice).
- **A wish against a repository rule is settled by the Lead.** The Lead keeps the rule and tells you in one line; it asks you only on a one-way door.

**Tests.** `tests/factory/test_items_349.sh` (new) checks the bundling on JSON fixtures (three tickets, two overlapping, and the same board twice gives the same plan), the late-overlap merge and wait, the direct route's texts, the plan's field names and the refusals of a bad snapshot. The pins of earlier tests that quote a moved sentence move with it, as contract 349-release section 4 lists. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Old texts confirmed, not changed.** The map route's texts and the machine names (the snapshot's `slices` key, the start gate's flag and event, the board's `slice` kind) keep their wording: a parser reads them, and ADR 0029's slice will change them. The run-parallel text on when a list is compared states the map route and still holds there. The entries of 1.x to 3.15.0 and the contracts of earlier slices state history.

**Unverified.** Nothing ran in a live factory session. What only a direct run with real tickets shows: whether the Lead's path estimates are close enough that late overlaps stay rare.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-11-30: standard `ed48b17591164727acc2106fd4ea959175183408b50f51a9e5acbdf8838cb70b`, tooling `0bdbc2fa15792a9364f63756c9d20f27f778471d967ba3fa79a312cee09cf8ec`.

## factory 3.15.0 (#348)

Release: `3.15.0`, a **minor** release: standard text changed (`references/baseline.md`, `references/a3.md` and `references/hansei.md`) and tooling changed (`scripts/a3-check.sh`). Both fingerprints change, so the baseline's series are regrouped at its next update. No migration: no record, ledger, marker or file layout changes (the hansei record stays at v6, the A3 at v4, the baseline marker at v1). Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

The decision is [ADR 0030](docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md). The contracts are [348-series](contracts/348-series.md) (the series rule), [348-a3](contracts/348-a3.md) (the plugin change as the experiment, the interim-release line and the check) and [348-release](contracts/348-release.md) (the version, the changelog and the texts that state a changed rule).

**What changed for the person who runs the factory:**

- **A series runs on across minor and patch releases.** A measurement series no longer ends at every minor release. A new series starts at a major release, or when you say so. Existing records are regrouped at the next baseline update: the minors already on your baseline within one major become one series, named after the lowest release of that major.
- **You start a new series by saying so.** The Lead records it in the run's A3 `answer` line, as `new series from <M.N>: <date>`. A start never moves a record already placed.
- **The baseline and the A3 name the release of every item.** The baseline lists every `standard` and every `tooling` value that a series holds. A v5 record's overturned count reads as not captured in a series that also holds v6 records.
- **A plugin change can be a run's experiment.** The A3 that proposes a plugin change names its measure. The first run on the release that carried the change compares the items before and after that release, within one series. A change of plugin text still writes no override.
- **The A3 counts each item's release, and can name the interim releases.** The `items counted` line names each item's release. An optional `interim releases` line copies each interim release the run recorded (its version, tickets and reason) and says how many runs of the series had one. `a3-check.sh` checks the plugin-change experiment's counted releases and that line.

**Tests.** `tests/factory/test_series_348.sh` (new) checks the series rule, the plugin-change experiment, the checks of `a3-check.sh` and the interim-releases line. The pins of earlier tests that quote a moved sentence move with it, as contract 348-release section 4 lists. `bash tests/run.sh` prints `ALL PASSED` for this release, with 21 named skips, each with its reason.

**Old texts confirmed, not changed.** The entries of 1.x to 3.14.0 state what those releases did, including their own "new minor starts a new series" sentences. The release runbook's per-release paragraphs and the contracts of earlier slices state history. The run skill, the run references and `docs/agents/factory.md` keep their wording: a run already reads `baseline.md` and `a3.md` at the steps where the new rules apply.

**Unverified.** Nothing ran in a live factory session. What only a live run shows: whether a Lead finds the release that carried a change in a project that only uses the plugin; whether the person ever asks for a new series; and the first interim release of a run that the `interim releases` line records (read here from a Factory run fixture).

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-11-30: standard `674e9867fcea869358e3fa51b56fd6cd6332a9430536a782b272b4acb03daeae`, tooling `6150485ac63c59793c6778938d1be5cd0f676f78df6a7199f536e2d2ab601e82`.

## factory 3.14.0 (#347)

Release: `3.14.0`, a **minor** release: standard text changed (`references/run-close-run.md`, the new `references/release.md`, `references/protocol.md` and `agents/integrator.md`) and tooling changed (`scripts/factory-config.sh`, `scripts/release-hook.sh`, `scripts/merge-train.sh`, `scripts/run-state.sh` and `scripts/board.sh`). Both fingerprints change, so the baseline starts a new `3.14` series. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

The release is cut once per run by default, not once per merged item. The decision is [ADR 0027](docs/adr/0027-a-project-releases-once-per-run-by-default.md). The contracts are [347-release-mode](contracts/347-release-mode.md) (the seams and the behaviour) and [347-release](contracts/347-release.md) (the version, the changelog and the texts that state a changed rule). This slice itself still releases per item, as 3.14.0.

**What changed for the person who runs the factory:**

- **One release per run, by default ([#347](https://github.com/WimSuenens/agent-plugins/issues/347)).** A project's `docs/agents/factory.md` takes `release: per-run` or `release: per-item`; no line means `per-run`. Under per-run an item merges without a version bump. At the run close the integrator cuts one release over everything the run merged: one version, one changelog entry naming every ticket the run closed, one tag.
- **You are asked before anything is cut.** At the run close the lead asks whether to release what the run merged. Silence, a timeout or a default is no answer, and a no cuts nothing.
- **A stopped run releases what merged.** A run stopped by its budget or by you goes through the close like any other. If you decline the close, nothing is released until the run is closed.
- **An interim release is recorded.** The lead may cut a release of what merged so far, for example an urgent fix, after your yes. It says so in one line and records it in the run ticket's Factory run section, in the `interim releases` line.
- **The release hook has a `cut` phase.** Under per-run the factory runs `check` and `prepare` at no merge, and `cut` at the run close. `scripts/release-hook.sh` describes what a project's hook implements for `cut`.
- **This repository releases per run from the next run on.** Its own release rules support the run-close release, and its `docs/agents/factory.md` sets `release: per-run`.

**Migration.** A project that declares a `release-hook:` and wants a release per merge, as before, adds `release: per-item` to its `docs/agents/factory.md`. Otherwise its hook needs a `cut` phase under `release: per-run`. A project without a release hook changes nothing: neither mode releases anything there.

**Tests.** `tests/factory/test_release_mode_347.sh` (new) checks the scenarios of contract 347-release-mode §13: the setting's grammar, the hook's gate by mode, the merge train's cut with its refusals and its recovery after a failed call, the changelog cut, the interim seam, the setup template with `board.sh finish`, and this repository's own section. The pins of earlier tests that quote a moved sentence move with it, as contract 347-release §4 lists. `bash tests/run.sh` prints `ALL PASSED` for this release, with 21 named skips, all of earlier slices and each with its reason.

**Old texts confirmed, not changed.** Step 6 of the run skill (*Open PR*) keeps its wording: under per-run the hook's check prints its per-run line and exits 0, which step 6 already handles. The item's release line in the close is true in both modes. The earlier entries and the contracts of earlier slices state history.

**Known limitations from the verdicts.** The QA verdict and the security review were given before the developer's rework. The rework fixed the two medium findings of the security review (a settle branch that already holds commits is refused before the cut; the nothing-to-release path no longer deletes a remote `settle/<run>`) and QA's low finding F1 (an empty ticket list is accepted and releases nothing). These fixes are fixed, not re-reviewed. Open and accepted: the security review's low finding, that the classification text in the cut's changelog line is not stripped of control characters.

**Unverified.** Nothing ran in a live factory session. What only a real run shows: whether the lead asks the release question at the close; whether a run-close release pull request merges on a protected `main` (the merge train creates and merges it in one go); and the first real cut of this repository.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-11-29: standard `a996aae568098c588f75dee2c650d2da87fa41e65a9355394bb354b782063687`, tooling `62a565df6eafe19ba6a752ec22039bd4b2c7a2b75888940b0b436aabfe157b45`.

## factory 3.13.0 (#326)

Release: `3.13.0`, a **minor** release: standard text changed (`skills/run/SKILL.md`, `references/protocol.md`, `references/run-parallel.md`, `references/run-roles.md`, `references/hansei.md`, and the agent files `architect.md`, `qa-engineer.md`, `security-reviewer.md` and `integrator.md`) and tooling changed (`scripts/ci-steps.sh`, `scripts/integrator.sh`, `scripts/merge-train.sh`). Both fingerprints change, so the baseline starts a new `3.13` series. No migration: no record, ledger, marker or override changes. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

Eleven improvements in one slice, one bullet each below. The contracts are [326-standard](contracts/326-standard.md) (the seams and the behaviour) and [326-release](contracts/326-release.md) (the version, the changelog, the pins that move).

**What changed for the person who runs the factory:**

- **The architect checks that a contract agrees with itself ([#313](https://github.com/WimSuenens/agent-plugins/issues/313)).** Before hand-back, a name or rule that two sections of one contract both state is checked for contradiction.
- **The architect traces a new package to every lockfile it changes ([#314](https://github.com/WimSuenens/agent-plugins/issues/314)).** A contract that adds a package to a project names each referencing project whose generated lockfile changes, and the ownership table must allow that lockfile.
- **Roles sharing a worktree commit with an explicit path list ([#322](https://github.com/WimSuenens/agent-plugins/issues/322)).** When another role may work in the same worktree, a role commits with `git add -- <paths> && git commit -m "…" -- <paths>`, never a plain commit of whatever is staged.
- **A script saved in a role's skills folder is linted before hand-back ([#315](https://github.com/WimSuenens/agent-plugins/issues/315)).** The repository's own lint for the script's file type runs first; with no lint for that type, nothing more is needed.
- **A brief that starts a long-running process names its stop command ([#316](https://github.com/WimSuenens/agent-plugins/issues/316)).** A role checks that it may run the stop command before it starts the process. When it may not, it does not start the process and says so in its result.
- **The path check ignores the proof files beside a verdict ([#317](https://github.com/WimSuenens/agent-plugins/issues/317)).** QA's and the security reviewer's own proof files, `reviews/qa-<id>-…` and `reviews/security-<id>-…`, no longer count as off-list. The prefix ignores apply from the first item that runs on 3.13.0; an item that runs on 3.12.0 keeps its proof inside its verdict file.
- **The gemba view keeps a shell call's whole input ([#318](https://github.com/WimSuenens/agent-plugins/issues/318)).** The walk reads the whole input of a `Bash` call; other calls are still cut at 300 characters. The option taken is the whole input of a shell call, not a second, bounded-grep read mode. The walk's 30,000-character cap is unchanged.
- **`ci-steps.sh` prints each step's working directory ([#319](https://github.com/WimSuenens/agent-plugins/issues/319)).** A step prints as `[working-directory: <dir>] <command>` when the workflow gives one. A brief that names a test command takes it, with its directory, from that output; a step with no directory runs from the repository root.
- **The start gate asks about CI dependencies ([#320](https://github.com/WimSuenens/agent-plugins/issues/320)).** At slice start the lead asks whether the slice's CI proof needs a fix from a slice in flight. When it does, the slice gets `depends_on` in the board snapshot, and the integrator merges it only after that slice; until then it is paused with the reason `waits for <id> (dependency not done)`.
- **The architect names the fields stamped per call in an equality check ([#321](https://github.com/WimSuenens/agent-plugins/issues/321)).** An equality check between two calls names the response fields stamped per call (times, generated ids, counters) and either leaves them out of the comparison or pins them; a check with none says so.
- **An item branch that conflicts with main is rebased, never merged ([#323](https://github.com/WimSuenens/agent-plugins/issues/323)).** The rebase rule sits in the run skill's brief rules. The merge train prints a failed step's error output on stderr, under a header that names the call; its exit codes are unchanged, and a home path in that output shows as `~`. Success output is unchanged.

**Tests.** `tests/factory/test_bundle_326.sh` (new) checks each change above, the eleven ticket numbers named once here, and the rules of this entry. New cases in `test_bundle_a_ci_steps.sh`, `test_integrator.sh`, `test_merge_train.sh` and `test_gemba.sh` cover the three scripts and the gemba view. The pins of earlier tests that quote a changed sentence move with it. `bash tests/run.sh` prints `ALL PASSED` for this release, with the named skips of earlier slices, each with its reason.

**Old texts confirmed, not changed.** The protocol's *Shell* section keeps naming `git add` and `git commit` as the commands two roles may run (fence F6, unchanged). The lead's override commit during an andon, the earlier entries, and the contracts of earlier slices that name the old check line or the old gemba cut stay as written: each states history, or a rule that still holds.

**Unverified.** Nothing ran in a live factory session. What only a real run shows: whether a lead asks the CI-dependency question at slice start; whether a role that may not stop a process leaves it unstarted; whether roles commit with an explicit path list; whether a conflicting item branch is rebased and not merged. Known limitations from the final verdicts: `shellcheck` is not installed on the reviewing machine and was not run; the home-path rewrite in `merge-train.sh` garbles a path whose prefix equals `HOME` with no slash after it (it hides a path, never leaks one); the security review's low finding on a printed working directory that is absolute or holds `..` is open and accepted, out of this slice's tickets.

Fingerprints for this release, from `plugins/factory/scripts/fingerprint.sh plugins/factory` on 2026-11-29: standard `69913d30ede25a0b277116f7d33c55677b0728ecc1a78ba0c3c2fd61be4a7fd7`, tooling `93b778c6e052adcddeb71e896787a886b10372960dd979db854ab6428555541e`.

## factory 3.12.0 (#309)

Release: `3.12.0`, a **minor** release: standard text changed (`references/protocol.md`, `references/hansei.md`, `references/baseline.md`, `skills/run/SKILL.md`) and tooling changed (`post-text.sh` changed; `overturns.sh` is new). Both fingerprints change, so the baseline starts a new `3.12` series. No migration: earlier hansei records keep their meaning and are never recomputed. A 3.11.x session that reads a v6 record skips it as an unknown version; settle an item under the release that posted its record.

Closes [#309](https://github.com/WimSuenens/agent-plugins/issues/309) and [#310](https://github.com/WimSuenens/agent-plugins/issues/310), two lessons of the 3.9.1 run. Built as one slice because both change the protocol's templates.

**What changed for the person who runs the factory:**

- **An overturn is counted only when a rework task names it (#309).** The feedback template gains a mandatory line, `Overturns: none` or `Overturns: <role> — <decision>`, one line per overturned decision. Hansei measure 3 counts those lines over every rework task of the slice, whatever the task's `Source`; a lead-routed rework task that overturns nothing adds 0. In 3.9.1 the old rule (every `Source: lead` task) read 3 while no decision was overturned. The new script `overturns.sh` does the count and refuses a body without the line, so a missing line is never read as 0.
- **Hansei records are v6 (#309).** The change of meaning bumps the record from v5 to v6. Key, order and grammar are unchanged; v5 records keep their old meaning, the baseline reads v3 to v6, and `a3-events.sh` raises the `overturned` event for a v6 record as before.
- **The `Artifacts:` line has a stated grammar, checked at render (#310).** The result template now says: one line of repository paths separated by `, `, or `none`. `post-text.sh render` refuses any other form with exit 3 and names each bad entry (a note, a parenthesis, a sentence, an absolute or `..` path, a URL, a list continued on a second line), so the lead sends the draft back while the role is still in its task, not after the merge approval. The check runs after the secret scan, and every entry it accepts is read by `close-item.sh` as the same path.

**Tests.** `tests/factory/test_overturns_artifacts_309.sh` (new) covers both issues: the 3.9.1 case (three `Source: lead` tasks with `Overturns: none` read 0), two lines adding 2, a missing line refused, `a3-events.sh` on a v6 record, the baseline reading v6 and skipping v7, and `render` on a valid list, `none`, a prose clause and a parenthetical note, with the valid drafts' output compared byte for byte to 3.11.0's. Pins on the v5 marker and the old measure-3 sentence move to v6 and the new sentence; the fence fixtures `protocol-doors.md` and `protocol-minus-tests.md` follow the protocol. Drafts in `test_role_tasks.sh` that carried bulk text under `Artifacts:` now carry it under `Progress:`. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Old texts confirmed, not changed.** Contracts, requirements, reviews, the release runbook and ADR 0008 that name `hansei v5` or a `Source: lead` overturn record earlier slices and stay as written; an overturn is still routed with `Source: lead`, it is only no longer counted by it.

**Unverified.** Nothing ran in a live factory session. Whether roles write a one-line `Artifacts:` first time, and whether the lead writes the `Overturns:` line on every rework task, shows only at the next run.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-28: standard `e8b86c6f16b132519547929078ada00c6514b4508e72ca3795f20763a9c002da`, tooling `f8489dd2a304a9272c353f7755442be417467b7385b19c99127a6787291ec6cf`.

## factory 3.11.0 (#306)

Release: `3.11.0`, a **minor** release: standard text changed (the Output section and the Done list of `agents/architect.md`). The `standard` fingerprint changes, so the baseline starts a new `3.11` series; tooling is unchanged. No migration.

Closes [#306](https://github.com/WimSuenens/agent-plugins/issues/306), [#307](https://github.com/WimSuenens/agent-plugins/issues/307), [#308](https://github.com/WimSuenens/agent-plugins/issues/308), the three lessons of the 3.9.1 run on the architect's contract. Built as one slice because all three change the same list.

**What changed for the person who runs the factory:**

- **Claims about the whole suite are checked.** A contract claim about every fixture, file or case of the test suite is run against the suite before the architect hands back, or the contract names it unverified so QA tests it first (#306).
- **The pin table comes from the stale-text table.** Each sentence the architect lists as stale text is also searched over the test suite, and every hit becomes a row of the pin table, so the two tables cannot drift apart (#307).
- **Whole-content guards are named up front.** For every file of standard work the slice changes, the release contract lists the tests that guard the file's whole content (allow-files, size caps, line caps) beside its pin table. The architect finds them by searching the test suite for the file's path or name, not for a sentence (#308).
- **The release contract is defined.** The architect's Output section now says what a release contract holds: the version and release class, the stale-text table (the list of stale texts) and the pin table, one pin row per test check that pins a changed sentence.

**Tests.** `tests/factory/test_architect_done_306.sh` (new) pins the three rules in the architect's Done list and the definitions in its Output section. The release pin of `test_slice6_text.sh` moves to `3.11.0`; no text pin moved, because the earlier pins of the search item are substrings of the extended item. No allow-file or cap guards `agents/architect.md` beyond the release-step scan of `test_release_split.sh`, whose allowed hit is unchanged. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Unverified.** Nothing ran in a live factory session. Whether the three rules prevent a second architect round shows only at the next release contract.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-28: standard `f07e18759e303d904d0674076b4d188c237b6a87ce71b4bda7dea30f33726cd6`, tooling `0ea7c2e5079fc7d2a42b5442ce45da8512d11162695360b0143ace84536a806a`.

## factory 3.10.0 (#286)

Release: `3.10.0`, a **minor** release: standard text changed (`skills/run/SKILL.md` and the references `a3.md`, `baseline.md`, `hansei.md`, `run-close-run.md`, `run-overrides.md` and `run-route.md`) and tooling changed (`a3-check.sh` and `run-state.sh` changed; `run-timing.sh` is new). Both fingerprints change, so the baseline starts a new `3.10` series. No migration: A3 v1 to v3 comments, earlier records and the baseline marker `v1` stay valid. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

Closes [#286](https://github.com/WimSuenens/agent-plugins/issues/286). Refs [#278](https://github.com/WimSuenens/agent-plugins/issues/278) (the map). Contracts: [286-run-timing](contracts/286-run-timing.md), [286-a3-v4-and-runs](contracts/286-a3-v4-and-runs.md), [286-release](contracts/286-release.md).

**What changed for the person who runs the factory:**

- **Run timing is always on.** Every run writes `started:` however it is entered. The Factory run section gains a `lead sessions` line (the Claude Code sessions that ran the lead) and a `### Run waits` table for the waits that no item owns: the person's questions and approvals, usage limits, stalls and interruptions. No line of `docs/agents/factory.md` turns this off (ADR 0024).
- **The run's timing is computed by a script.** `scripts/run-timing.sh` has two subcommands. `gaps` finds the limit, stall and interruption stretches outside every item's in-flight window, for the run-close scan. `line` prints the A3's `run timing` line from the run body and the item ledgers: raw run time, adjusted run time, and the time blocked by the person, limits, stalls and interruptions. The Lead pastes its output and computes no figure by hand (ADR 0025).
- **`run-state.sh` has three additions.** `add-session` records a session id on the `lead sessions` line, `add-run-wait` appends a row to the Run waits table, and `lead-sessions` reads the line back. `start` writes the new section shape.
- **The A3 is v4.** A new A3 posts `<!-- factory:a3 v4 -->`: the v3 lines plus four run lines, `run timing`, `discipline`, `run compared` and `guardrails`. `discipline` reads `off` in this release, because the obeya-discipline line is not read yet. `a3-check.sh` accepts v4, still reads v1 to v3 as before, and skips and names any other version (ADR 0026).
- **The baseline has a Runs section.** The Factory baseline gains a Runs section per series, read from the `run timing` and `guardrails` lines of the A3s of counted runs. A run that the person stopped is named there and left out of the medians. The baseline marker stays `<!-- factory:baseline v1 -->` (ADR 0026).

**Tests.** `tests/factory/test_run_timing_286.sh`, `test_run_state_286.sh`, `test_a3_v4_286.sh`, `test_baseline_runs_286.sh` and `test_run_text_286.sh` (new; their fixtures sit under `tests/factory/fixtures/runs286/`) check the figures against known answers, the refusals of the new script arguments, and the A3 v4 lines. The pins of earlier tests that named v1 to v3 move to v4. `bash tests/run.sh` prints `ALL PASSED` for this release.

**Unverified.** Nothing ran in a live factory session; the checks are offline and on a sandbox scenario. What only real use shows:

- the before-reading (AC-C6): the first run started on 3.10.0 must post a v4 A3 with `discipline: off` and `run compared: none (no run with discipline off in series 3.10)`, and the baseline's series 3.10 must list that run in its Runs section;
- whether `${CLAUDE_SESSION_ID}` is substituted in a real Claude Code session (it was unset in the test environment). If the router's `Session:` line shows no id, the step-0 fallback fills it; check the `lead sessions` line at the first run;
- that a real Lead asks no question and sets no line to get the timing (AC-A1, AC-B4);
- that the first run close keeps the live Factory baseline's sections and figures (AC-C5).

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-28: standard `0c646b0dd548a2099fbbd37563e23d9befab95293c38ca249f82a3d9c6d8a1d3`, tooling `0ea7c2e5079fc7d2a42b5442ce45da8512d11162695360b0143ace84536a806a`.

## factory 3.9.1 (#276)

Release: `3.9.1`, a **patch** release: one script changed (`post-text.sh`, the scan that `stage-publish.sh`, `post-file.sh`, `intake.sh` and `improvement.sh` use). Standard text is unchanged, so the `standard` fingerprint is too; `tooling` changes. No migration.

Closes [#276](https://github.com/WimSuenens/agent-plugins/issues/276).

**What changed for the person who runs the factory:**

- **CI stack traces no longer block a push.** The home-path rule no longer flags the home folder of the GitHub-hosted runner account (`runner`, on Linux and macOS runners), so a proof log copied from a GitHub Actions run passes the scan. Every other account is still refused, as is a name that only starts with `runner`, and so is the host's own home folder, even when the factory itself runs on a runner. The exempt account is fixed in the factory; a project cannot extend it.
- **The scan reads bytes, whatever the locale.** A line with bytes that are not UTF-8 no longer hides its home path or secret (under a UTF-8 locale the scan used to report it clean), and a file with a NUL byte now gets its hits reported with line and kind instead of one garbled line.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-27: standard `fdd9ae1468220ce3e3c8c21e828dbe7ea5fe1bb8304f1fb98f94966ecc97aac3`, tooling `947a13659bc8b183327486e15c9f62bbed8d372a47d3a17e8c4f0c3885bc2b59`.

## factory 3.9.0 (slice 7 of #207, closes the plan of #187)

Release: `3.9.0`, a **minor** release: standard text changed (`hansei.md`, `a3.md`, `run-improve.md`, `run-close-item.md`, `agents/qa-engineer.md`) and tooling changed (`calibration.sh` and `escaped-defect.sh` are new; `a3-check.sh` learned one optional line). The `standard` fingerprint changes, so a new series starts and the 3.8 figures are indicative, not the "before" of an experiment (`references/baseline.md`, section 6).

Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207), [#187](https://github.com/WimSuenens/agent-plugins/issues/187).

**What changed for the person who runs the factory:**

- **Calibration.** `calibration.sh` reads the hansei records of the last 5 slices and prints the median of (actual minus estimated points) per band, the misses and false alarms per table row, the share of slices with findings per role and band, and at most one proposed row change, only when 3 slices agree. It never proposes a change to the floor's row or to a `settled` row without a stated reason, and it never writes the table: the lead decides and records the change in the hansei. A row turns `settled` after 5 slices without a miss or a false alarm (the number is provisional).
- **Experiments per row or band.** A calibration experiment is measured over the next 3 slices of its band against the baseline's reading of the same band. The run A3 reports it in an optional `calibration experiments` line (`a3-check.sh` checks it) and marks it not clean when the `standard` fingerprint changed.
- **Escaped defects.** A defect found after a QA pass becomes a regression test at the level where it escaped and a calibration signal for the trigger that should have caught it. `escaped-defect.sh <issue>` prints the signal line for the hansei's new `### Escaped defects` section and the row it counts against, or `no trigger fired: row missing`.
Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-24: standard `fdd9ae1468220ce3e3c8c21e828dbe7ea5fe1bb8304f1fb98f94966ecc97aac3`, tooling `78715c04b25f30763e65fbe4e5f76b0138a89620d43672efa2dd8c096cd60e3a`.

## factory 3.8.0 (slice 6 of #207)

Release: `3.8.0`, a **minor** release: standard text changed (`hansei.md`, `baseline.md`, `run-route.md`, `run-close-item.md`, `agents/integrator.md`, one pointer in the run skill's step 0) and tooling changed (`hansei-plan.sh` is new; `plan-check.sh` and `integrator.sh` learned new modes). The `standard` fingerprint changes, and so does `tooling`. No migration. The fence F1 to F7 and its fixtures are untouched. The run skill stays under its 70,000-byte cap.

Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207), [#187](https://github.com/WimSuenens/agent-plugins/issues/187).

**What changed for the person who runs the factory:**

- **The hansei record carries the plan.** A trailing `### Plan` section holds estimated points, fired triggers, band, route, role path, test depth, the actual triggers and actual points (re-added from the project's table by `hansei-plan.sh fields`, never by hand) and whether the release crossed. An item run without a plan reads `no plan` and is not failed. `hansei-plan.sh check` refuses a record that lacks a field. The record stays v5.
- **The baseline has a section per band** (Light, Normal, Heavy) beside the series per minor, and the carry-over rule: a new minor starts a new series; the older series stays the reference only while the `standard` fingerprint is unchanged, otherwise its figures show as *indicative* and are never the "before" reading of an experiment (`hansei-plan.sh carry`).
- **One question after a release change.** When a run resumes and the plan was written under another release, the lead asks once: finish under the original plan (the default) or re-size under the new table. `plan-check.sh release` prints `same` or `release-crossed`; a plan from an older release (a 3.4.0 plan with `role path: standard`, for example) is reported as `release-crossed`, not as an error. The hansei of a crossed slice is marked `release crossed` and kept outside the baseline sections.
- **The integrator measures per band.** `integrator.sh plan` prints `measure band` lines (lead time, agent working time, waiting time, role-task count and rework per band). The lead time includes waits on usage limits and is not usable alone; it still only advises and does not choose the route.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-24: standard `499c91e8dec3b416812a402b00964fb6a870797582a58063fdf498016f83552e`, tooling `3a6d4bd2d7d1eeaa99cbc4153849040218c77855e1b871b36a4e8c3faf48f0ef`.

## factory 3.7.0 (bundle B of #207)

Release: `3.7.0`, a **minor** release: standard text changed (the architect and QA role files and the Done list of every role file, `run-roles.md`, the protocol's *Role knowledge*, one pointer line in the run skill's step 5). The `standard` fingerprint changes; tooling is unchanged. No migration. The fence F1 to F7 and its fixtures are untouched (only the unpinned *Role knowledge* of the protocol changes). The run skill stays under its 70,000-byte cap.

Closes [#249](https://github.com/WimSuenens/agent-plugins/issues/249), [#251](https://github.com/WimSuenens/agent-plugins/issues/251), [#241](https://github.com/WimSuenens/agent-plugins/issues/241), [#242](https://github.com/WimSuenens/agent-plugins/issues/242). Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **Conformance before the build.** QA's Tests stage checks each response shape and status a test reads against the contract's schema (a static read; no schema, no line). The architect's contract states explicitly that each public operation needs no authentication.
- **A fresh agent for each new slice.** A role's first task in a new slice gets a fresh agent; an agent is resumed only for a rework in the same slice and only below 200,000 tokens of peak context (provisional; revisit after the next two runs). Project knowledge lives in the repository and the role files.
- **The stale-text search** covers a changed figure in digit and word form and statements that name only part of what the change now covers; the contract lists its search terms.
- **The Summary limit** (at most 10 lines, bullets included) is a counted line in `run-roles.md` with a one-line pointer in each role file's Done list.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-24: standard `9e471d06d9e7453fc37d3312a6a1f3c03b0fa4ce74e55a38363b8cf643555753`, tooling `d7f68666596dec7fe9a4c17666d84a70c0ac1daa6af62c646effe42076d6e7f9`.

## factory 3.6.0 (bundle A of #207)

Release: `3.6.0`, a **minor** release: standard text and scripts changed (new `role-files.sh`, `ledger.sh` and `ci-steps.sh`; `paths.sh`, `andon-detect.sh`, `post-text.sh`, `stage-publish.sh` and `close-item.sh`; the protocol's *Role knowledge*, the QA, security and product-owner role files, `hansei.md`, `run-roles.md`, `run-close-item.md`, `run-parallel.md`). The `standard` fingerprint changes. No migration. The run skill (the router) is unchanged; the fence F1 to F7 and its fixtures are untouched.

Closes [#250](https://github.com/WimSuenens/agent-plugins/issues/250), [#252](https://github.com/WimSuenens/agent-plugins/issues/252), [#253](https://github.com/WimSuenens/agent-plugins/issues/253), [#243](https://github.com/WimSuenens/agent-plugins/issues/243), [#254](https://github.com/WimSuenens/agent-plugins/issues/254). Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **A role's own knowledge files no longer flag.** `paths.sh check --own-role-files` allows a role's own role file and skills folder for the commits that role makes (one definition, `role-files.sh`, also used by the andon detector); a symlink, another role's file and a mixed commit's other files still flag. The overlap check ignores role-knowledge entries. The guard hook is unchanged.
- **The home-path scan matches the host's home only**: the guest root account's folder in a provisioning script passes; the host's own home shapes and the literal `$HOME` are still refused. A refused push says to fix the line, not to use a plain `git push`, and to file an issue for a false positive.
- **`ledger.sh` edits the ledger body safely**: add a task, wait or touch, or set a wait's end, by table heading and column header; keeps a `.bak`; refuses an edit that makes any table lose a row.
- **The requirement survives the close**: `close-item.sh` lists the files the item folder holds and refuses while an artifact a result names outside the folder is not committed at its destination. The product owner's text names the requirements folder as the requirement's home.
- **The QA brief names the offline CI steps**: `ci-steps.sh` prints the pull-request workflow's `run:` steps; QA runs those that need no secret and no network and reports each, and a hand back without them is incomplete.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-24: standard `00e4478fca79ccdbcafd647f610920829cf92d19d2e2d012e749a81a83a67e62`, tooling `d7f68666596dec7fe9a4c17666d84a70c0ac1daa6af62c646effe42076d6e7f9`.

## factory 3.5.0 (#207 slice 5)

Release: `3.5.0`, a **minor** release: standard text and scripts changed (`flow-size.sh`, `plan-check.sh`, `skip.sh`, `merge-gate.sh`, a new `proof-kind.sh`, a new reference `run-roles.md`, the QA role file, pointer lines in the run skill). The `standard` fingerprint changes, the `tooling` fingerprint changes too. No migration: a plan written under 3.4.0 with `role path: standard` is rewritten with the real values the next time the lead writes the plan.

Closes [#173](https://github.com/WimSuenens/agent-plugins/issues/173). Refs [#187](https://github.com/WimSuenens/agent-plugins/issues/187), [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **The plan sets the role path and the test depth.** `flow-size.sh` prints `role path:` and `test depth:` from the project's own flow table (the fired rows' Adds text, the table's starting depth). `plan-check.sh` refuses a plan that holds less (scaling down happens only at the next slice) and a plan that drops the floor. `skip.sh --plan` agrees with the plan: a role off the path is a recorded skip, a role on it is refused.
- **The floor is enforced in the scripts**, not only in the table's words: developer, QA and the runtime proof are always on the path; a protected area keeps the security review and a depth of at least `targeted`, and still pauses for the person's merge approval, even if the project's table has lost those words.
- **Test depth is a dial** for QA: `proof-only`, `targeted`, `full` (only after an escalation or an escaped defect).
- **A light QA verdict** for the lightest band: an independent, binding pass or block per criterion with one check each, the path check and the existing suite; no new tests, no edge sweep. It is never accepted for a protected area or a higher band.
- **Proof per artefact kind**: screenshot (web app), run log (command-line tool or library), scenario transcript plus the Human-only list (instruction markdown), render or link-check log (docs). `proof-kind.sh` resolves the kind from the plan or the table.
- **The merge gate reads the QA verdict file** (`--qa-file`, required): it blocks, naming the criterion, when a criterion has no proof item or one of the wrong kind, and prints what it read.
- **UI self-review before a decision card or the demo** for a slice with a visual result: the app is started, the main pages are driven, screenshots at phone and desktop width are captured, QA writes a critique with severities and what was not checked, and clear faults go back as rework first. The design plugin's `ux-review` is an optional second opinion.
- **Unchanged.** The Heavy-band ask rule, the fence F1 to F7 and its fixtures.

**Tests.** `test_slice5_path.sh`, `test_slice5_gate.sh`, `test_slice5_text.sh` (all written before the scripts and text they test); the gate tests of earlier slices pass a verdict file.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-23: standard `9645e289e538da9487afb57f0885ad7b22774bd41ed656487f1eab087a0a13a6`, tooling `f3f333df93c20c2b88657b23b4aed879590bb19386d51a79a197965e1fef9cd1`.

## factory 3.4.0 (#231)

Release: `3.4.0`, a **minor** release: standard text and scripts changed (new `stage-publish.sh` and `post-file.sh`, `stage-report.sh`, a new reference `run-publish.md` and one pointer line in the run skill). The `standard` fingerprint changes, the `tooling` fingerprint changes too. No migration.

Closes [#231](https://github.com/WimSuenens/agent-plugins/issues/231). Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **The item branch is pushed after each stage** (`stage-publish.sh push`, upstream on the first push). The item's files therefore appear on the project's remote, public or not, earlier than before (before: at the pull request). The files a push would publish are scanned first (home path or secret: nothing is pushed). A failed or refused push is reported in the stage summary and never blocks the item.
- **Permalinks in the closing comment.** `stage-publish.sh append` lists the files a stage's commits produced as `blob/<sha>/<path>` links before the comment's details. A sha permalink does not depend on the branch, so it still resolves after `work/` is removed and the branch is deleted.
- **The requirement, the contracts and the QA and security verdicts are readable on the role-task ticket** while the item runs: `post-file.sh <ticket> <file>` scans the file (home path or secret: nothing is posted), cuts it into numbered comments below the 65,536-character limit, marks them `<!-- factory:artifact v1 -->` with the file name, and replaces its own comments on a re-run. The lead runs it; a role never does. The list is fixed.
- **One line per stage on the slice ticket**: `stage-report.sh --task <n>` starts the summary with `role task: #<n>`.
- **Unchanged.** `work/` is still removed before the merge; the protocol's rules about `work/` paths, the fence F1 to F7 and its fixtures are untouched.

**Tests.** `test_work_content_231.sh` (new, written before the scripts); `test_run_split.sh` shape rules cover the new reference.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-15: standard `221bc3266dac263e67ecd01898bcc7db9fd7a07ecf17b87fc597607b96f8b2fc`, tooling `6a0a4b9d0e422fede6e87cb8d6e170f5947e8952cba554dbb21153b82efa86f1`.

## factory 3.3.0 (#230)

Release: `3.3.0`, a **minor** release: standard text and scripts changed (`flow-size.sh`, `run-state.sh`, `a3-events.sh`, `intake.sh`, a new `stage-report.sh`, the run skill and two references). The `standard` fingerprint changes, the `tooling` fingerprint changes too. No migration.

Closes [#230](https://github.com/WimSuenens/agent-plugins/issues/230). Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207) and [#187](https://github.com/WimSuenens/agent-plugins/issues/187) (decisions 2, 3, 9). Decision 2 is unchanged: a Heavy band still asks the person as before.

**What changed for the person who runs the factory:**

- **Sizing derives protected paths.** `scripts/flow-size.sh --paths <expected paths>` fires `Protected area touched` itself through `protected-areas.sh` (the project's `protected-paths:` line included) and prints which paths fired it. The expected paths include the contract files the architect stage will write; the lead still names the other rows. No `--paths`: the output is as before. An empty list is refused.
- **A new run replaces the old run's state.** `scripts/run-state.sh start` replaces the Factory run section of a closed run (its A3 is posted) with a new one: `started:` now, `closed in this run: none`, step 0, no stale `in flight`, a pointer to the previous A3. An open run's section is left alone. `run-state.sh status` says which. `a3-events.sh --run-body` and `intake.sh filed-since --run-body` read the new `started:` and refuse a closed run's section.
- **The stage-boundary report comes from a script.** `scripts/stage-report.sh` prints the new-issues line, a line when `docs/direction.md` was created since the last boundary, and the waits so far; the lead pastes it unchanged. The router no longer describes those lines in prose.
- **Fence.** F1 to F7 and the fence fixtures are untouched.

**Tests.** `test_lead_gaps_230.sh` (new, written before the scripts); `test_run_split.sh` and `test_slice2_loop.sh` pins follow the moved text.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `afd9ef0fbcfd9fbcfc99c7d4f0667a14e02ffb16bcb0167f259b9b60e5da6668`, tooling `2dc2f1c9a739abfbbb13804093ff7f8c8483a2354ed991e98a822e33f72fb58c`.

## factory 3.2.0 (#207, slice 4)

Release: `3.2.0`, a **minor** release: standard text and scripts changed (the run skill, a new reference `run-route.md`, the start gate and the close of an item). The lead now sizes the destination, writes a plan on the ticket and takes the lightest route; the `standard` fingerprint changes, the `tooling` fingerprint changes too. No migration: a project keeps its flow table.

Closes [#159](https://github.com/WimSuenens/agent-plugins/issues/159) and [#160](https://github.com/WimSuenens/agent-plugins/issues/160). Refs [#187](https://github.com/WimSuenens/agent-plugins/issues/187) (decisions 1, 2, 3, 9, 11, 15, 16) and [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **Sizing and the plan on the ticket.** After the destination is confirmed the lead names the rows of the project's flow table that fire and runs `scripts/flow-size.sh` (sum of points, band, the steps each row adds, the route). It writes the plan on the destination ticket (a slice: on the slice ticket) and runs it without waiting. The person is asked only on an open one-way door or in the Heavy band. `scripts/plan-check.sh` refuses an incomplete or inconsistent plan; role path and test depth read `standard` and are not variable yet. Before the first slice is built the stage summary names what it deliberately leaves out of an approved ADR.
- **The direct route.** With no fired row that adds a map there is no map and no frontier round: each open one-way door goes to the person as a decision card, the ADRs land in one PR, slices are cut from the destination's Done when in the order `scripts/start-gate.sh` prints. When work reveals a one-way door, a failed assumption or a missed unknown the lead stops, charts a map and says so in one line.
- **Run identity.** In the direct route the destination ticket holds the Factory run section. `scripts/run-state.sh` reads it from either body; `intake.sh filed-since --run-body` and `a3-events.sh --run-body` take it.
- **Beachhead (#159).** The plan decides it. The person is asked only when a candidate puts a one-way door under test or the candidates differ on something only the person can weigh; the candidates, the choice and the reason go on the slice ticket. `plugins/wayfinding` is not changed.
- **#160.** The start gate calls the integrator at "slice ready" and "PR opened" (`start-gate.sh`), and closing a slice runs `scripts/under-test.sh`, which flags every Under test line that is not confirmed.
- **Fence.** F1 to F7 and the fence fixtures are untouched.
- **`baseline.md`.** A new minor starts a new series (section 6): `3.2` starts with no items and `3.1` becomes history, indicative only, because the `standard` fingerprint changed.

**Tests.** `test_slice4_size.sh`, `test_slice4_run.sh`, `test_slice4_text.sh` (new; the walkthrough numbers are printed by the last one); `test_run_split.sh` pins the lines slice 4 added to the moved text; the cap on router plus references is 137,000 (real figure 136,218), the router cap stays 70,000.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `a4fb106c3f5fd33188ac98a0d01a8721eeaa78d44b57b349cfb011bfee2b3705`, tooling `fc7fc5ef893bf9cab088a411dfc63b63af63405d0747e0154233ffcd8eff7fad`.

## factory 3.1.0 (#207, split before slice 4)

Release: `3.1.0`, a **minor** release: standard text changed (the run skill became a router and nine reference files). No behaviour changed: every rule moved word for word. The `standard` fingerprint changes because the text moved; the `tooling` fingerprint does not. No migration.

Refs [#207](https://github.com/WimSuenens/agent-plugins/issues/207) (decision D1: split the run skill before slice 4) and [#187](https://github.com/WimSuenens/agent-plugins/issues/187). Cause: `skills/run/SKILL.md` was 115,665 bytes, and slice 4 adds text to steps 1 to 4.

**What changed for the person who runs the factory:**

- **`skills/run/SKILL.md` is a router (62 KB, was 115 KB; each reference says that `${CLAUDE_PLUGIN_ROOT}` is not substituted there).** It keeps the frontmatter, the preamble, steps 0 to 7 whole, step 8 up to the merge question (8.1), *The run cycle*, *The integrator*, *The board*, *Needs you*, *Role tasks*, *Scan before posting*, *Role knowledge* and *Context*. Every other section keeps its heading with one line that says when to read its reference and what it covers.
- **Nine files `references/run-*.md`, grouped by when they are read:** `run-andon-detect.md` (at every result and stage end), `run-andon.md` (when a detection hits), `run-overrides.md` (overrides, run identity, run start, settle round), `run-close-item.md` (8.2 to 8.11), `run-close-run.md` (step 9), `run-intake.md` (maintenance cycle, idea intake), `run-improve.md` (improvement loop, skill graduation), `run-parallel.md`, `run-interruptions.md`. A name in italics (*Andon*, *Settle round*) is a heading of the router or of the reference its line names.
- **The fence stays where `protocol.md` says:** F1 (step 8.1 and the sentence on production actions at the end of step 6), F2 (step 7) and F3 (step 6) are unchanged in the router; `protocol.md` and the fence fixtures are untouched.
- **`baseline.md`:** a new minor starts a new series. The `3.0` series becomes history and its readings indicative; `3.1` starts with no items.

**Tests.** `tests/factory/test_run_split.sh` (new) holds the proofs: no old line lost (against `tests/factory/fixtures/split/run-skill-3.0.0.md`), pointers resolve, five scenarios read through, size. `lib.sh` gains `run_all_file`, `run_section`, `run_section_file`, `run_step8` and `run_andon`; the other tests read the skill through them.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `7de75cf87823de8fb674b353c69b8d83a41de224f1533059db8fca6290948a17`, tooling `3efd1b41b14caf78dd68f26fd1490eacd0d2748d1da41e63b27c2c2d2b3b66f4`.

## factory 3.0.0 (#207, slice 3)

Release: major (a project without its flow table can no longer run: `factory-config.sh state` now refuses it)

Release: `3.0.0`, a **major** release: the `state` check requires the project's flow table, so a project that ran on 2.x has to run `setup-factory-skill` once more before `/factory:run` starts (ADR [0023](docs/adr/0023-a-project-needs-its-flow-table-to-run.md)). The setup skill, the setup and gate scripts, the run skill (one line) and `baseline.md` changed. Both fingerprints change.

Issue [#179](https://github.com/WimSuenens/agent-plugins/issues/179), refs [#187](https://github.com/WimSuenens/agent-plugins/issues/187); slice 3 of [#207](https://github.com/WimSuenens/agent-plugins/issues/207).

**What changed for the person who runs the factory:**

- **Setup scans the project and writes the flow table.** `setup-table.sh scan` reads the project (type, test command, whether a workflow runs it on pull requests, protected-area candidates, deploy or pipeline config, contracts, visual output); the setup skill shows the table (the eight triggers with points and what each adds, the bands Light 0 to 2, Normal 3 to 6, Heavy 7 or more, the starting test depth of the project type, a reason per row, every row `provisional`, the floor) and asks one question. On a yes, `setup-table.sh write` appends the sections `## Flow table` and `## CI` to `docs/agents/factory.md` and changes no other line; a second run changes nothing.
- **`state` requires the table.** A project without it exits 6 and prints `factory.md has no flow table: run setup-factory-skill`; exits 3, 4 and 5 keep their meaning. `factory-config.sh table` prints the section.
- **The `ci:` line and the merge gate.** Setup writes `ci: <how>` or `ci: none (<reason>)`. The gate prints `checks read: ...` in every case. With `ci: none` and no check it accepts a recorded local run on the PR head (a `## Local run` section: sha, command, last line, time) and prints `ci: none (local run on <sha>)`; with neither a check nor the declaration it blocks and the message names both ways out. A failing check still blocks. The line is read from `origin/main`, so a branch cannot declare it for itself. The offer to have devops write a test workflow is dropped.
- **`baseline.md`:** a new major starts a new series, as a new minor does (pinned by a replay).

**After the upgrade, a project that ran on 2.x** sees `/factory:run` stop with `run setup-factory-skill`. Running setup scans the project, shows the table and the `ci:` line once, and appends them on a yes. Nothing else in `docs/agents/factory.md` changes.

**Tests.** `tests/factory/test_slice3_table.sh` (new), with the record of the grill session in `tests/factory/fixtures/slice3/` for the provenance tags of the ADR. Four existing tests follow the new behaviour: `state` on a file without the table now exits 6 (`test_board_script.sh`, `test_parallel.sh`, `test_run_cycle.sh`), and they use `flow_table_text` from `lib.sh` where `state` has to pass.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `f54e5652247bbeab1ca20aecf56e200460b3547d3a9cab8137f5c0e2e8afb7f9`, tooling `3efd1b41b14caf78dd68f26fd1490eacd0d2748d1da41e63b27c2c2d2b3b66f4`.

## factory 2.18.0 (#207, slice 2)

Release: `2.18.0`, a **minor** release: standard text changed (the A3, the andon list, the product owner and architect files, the run skill) and the intake, A3 and detection scripts changed. Both fingerprints change. No migration: an A3 posted before this release stays a valid v1 or v2.

Issues [#164](https://github.com/WimSuenens/agent-plugins/issues/164), [#166](https://github.com/WimSuenens/agent-plugins/issues/166), [#167](https://github.com/WimSuenens/agent-plugins/issues/167) and [#211](https://github.com/WimSuenens/agent-plugins/issues/211), refs [#158](https://github.com/WimSuenens/agent-plugins/issues/158); slice 2 of [#207](https://github.com/WimSuenens/agent-plugins/issues/207), the improvement loop. Cause: the first site run filed ten issues about the factory and the A3 listed none of its events.

**What changed for the person who runs the factory:**

- **The A3 lists what happened.** A3 marker `v3` adds `events`, `issues filed during the run` and `not detectable from records`; `scripts/a3-events.sh` builds them from the ledgers, hansei records, item comments and `intake.sh filed-since`, and the lead adds only the cause of each event. `a3-check.sh` refuses a v3 A3 without them. Rework rounds, `needs-decision` rows, overturned decisions and waits are read from the structure of the records; refusals, withdrawn skips, corrections and person stops by a keyword in free text; the line `not detectable from records` names what no record holds.
- **A phantom event is a `false alarm (<reason>)`.** `a3-check.sh` accepts that cause and refuses a bare `false alarm`; the count per run is a calibration signal.
- **Andon kind 1 is blocked or defective input.** A defect in an input that another role or an earlier stage produced, and a `needs-decision` question about it, now open an andon of kind 1. The list of kinds is not shortened and has no kind 8.
- **New issues at each stage boundary.** `intake.sh filed-since <start> [<end>] [--state open|all] [--line]` counts issues filed since the run start that carry the project's own triage label (read from `docs/agents/triage-labels.md`) or the `factory:improvement` marker; nothing is ingested. Provisional: revisit after two runs, or when a report says nothing new more than once.
- **`docs/direction.md`.** The product owner creates it once the destination is settled and updates it only when the Destination changes; a line the factory did not write is not overwritten.
- **ADR reasons are tagged** `(owner)` or `(architect)` in the architect's ADR template. The approval of a frontier PR is unchanged.
- **Kind 3** prints no tie line when the committing role is one of the tied owners, and the run skill describes the `ambiguous owner` line.

**Tests.** `tests/factory/test_slice2_loop.sh` (new), one block per item, with the real records of the first site run under `tests/factory/fixtures/a3events/`; `test_a3_check.sh` and `test_andon_owner_match.sh` follow the new behaviour.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `e8ae39e6865e2ba67d150cd5be58b154b7ae37895472d9ff8e8bb1c60ecb03a4`, tooling `0b341aaf86562ca056c0deb11d9619b2c50c897441dc4a1470e6102a28b5089e`.

## factory 2.17.0 (#214)

Release: `2.17.0`, a **minor** release: standard text changed (the gemba commits fallback in `references/hansei.md`) and the posting, gate and detection scripts changed. Both fingerprints change. No migration.

Issue [#214](https://github.com/WimSuenens/agent-plugins/issues/214), part of [#207](https://github.com/WimSuenens/agent-plugins/issues/207). The six review leftovers of slice 1 and of #211.

**What changed for the person who runs the factory:**

- **Protected paths are read from main first.** `protected-paths:` comes from `docs/agents/factory.md` at `origin/main`, relative to the repository top level; the working tree's own line counts only where main has none. A slice can no longer drop the line that judges it.
- **A path with a space keeps its components.** `--paths` of `skip.sh` and `merge-gate.sh` is one path per line; a one-line list from an older caller is tested whole and still split on whitespace as before.
- **`post-text.sh render` checks first, scans second.** A draft without Status or Summary exits 3 even with a scan hit; scan lines go to stderr. The exit codes are unchanged.
- **The gemba commits fallback reads author time** (`%aI`), as section 2 already did.
- **A symlink is not a role's own file.** Under `docs/agents/skills/<role>/` and as `docs/agents/roles/<role>.md`, a symlink is judged like any other path by kind 3.
- **Wildcard rows with the same text before `*` tie-break on total literal characters** (`docs/*.md` beats `docs/*`); a tie still equal stays reported. The owner of every path of this repository is unchanged.

**Tests.** `tests/factory/test_leftovers_214.sh` (new), one block per item, each red first. `test_gemba.sh` follows the new wording (`%aI`, author time).

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `d92accfd1302950c207263de0a90b93c0e4fb9a8ddb858fb808d19c3cf3829fb`, tooling `e090a7cb6874cbadc4b6802dcb55efe3a28a4387e85df1feda786c3ae8c736c0`.

## factory 2.16.0 (#210)

Release: `2.16.0`, a **minor** release: standard text and tooling changed. Both fingerprints change. No migration: a project with no `release-hook:` line runs no release step, and this repository declares its own.

Issue [#210](https://github.com/WimSuenens/agent-plugins/issues/210), part of [#207](https://github.com/WimSuenens/agent-plugins/issues/207). Cause: the plugin that projects install carried the release machinery of the repository that develops it (the bump check, the bump, changelog and tag steps of the merge train, the tag step of the tracker doc), dormant elsewhere only because the path `plugins/factory/` does not exist there.

**What changed for the person who runs the factory:**

- **The merge train is purely mechanical.** `merge-train.sh` rebases, numbers an ADR, merges and cleans up. Its `bump` step is now `release`, and it runs a project's release hook only when `docs/agents/factory.md` declares one (`release-hook: <script>`); `scripts/release-hook.sh` is the one dispatcher (phases `check`, `resolve`, `prepare`, `tag`). No line: no release step, nothing printed. The line is read from `origin/main` first, so a branch cannot drop the line that judges it.
- **Where the release tooling went.** At the repository root, `scripts/`: `release.sh` (the hook), `check-bump.sh` (moved, same answers), `release-class.sh` and the new `release-lib.sh`, which holds the one classification both read. This repository declares `release-hook: scripts/release.sh` and keeps its release rules in `docs/agents/factory.md`. The tag scheme `factory-v<semver>`, the fingerprint label, andon kind 6 and the hansei `release` field are unchanged.
- **Wording.** *Open PR*, *Merge PR*, the integrator and the tracker doc call the hook only when declared; the docs-writer's changelog entry is the project's own; the baseline and hansei rule for a skipped release step is worded generically and excludes the same runs. The setup skill's `factory.md` template documents the optional `release-hook:` line.

**Tests.** `tests/factory/test_release_split.sh` (new): a grep over `plugins/factory/` with an allow list, the dispatcher, the moved check against the old one on 14 merges of this repository's history, the architect's shell scope and the baseline exclusions unchanged. `test_merge_train.sh` gains a train without a hook.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `4040451deb2b2b42da0985d29ba383642c941209cb097de76b0e8b36578d2d6b`, tooling `cef3d96fe6d649511005bc09a5b615b51d0044d86827ac26287f513bc8d8ebc9`.

## factory 2.15.1 (#211)

Release: `2.15.1`, a **patch** release: `andon-detect.sh owner` matches a table token literally and picks the most specific row. The standard fingerprint is unchanged; the tooling fingerprint moves. No migration.

Issue [#211](https://github.com/WimSuenens/agent-plugins/issues/211). Cause: `owner_of()` escaped only `.` and `*` when it turned a wildcard token into a regular expression, and it ranked matches by the length of the token text, so a long wildcard could outweigh a shorter exact path or directory.

**What changed for the person who runs the factory:**

- **Every regex character is literal in a token except `*`** (`+ ? [ ] ( ) { } ^ $ \` as well as `.`). A token such as `docs/(old)/*.md` matches the path it names.
- **The most specific row owns the path:** an exact path, then a directory prefix (the longer prefix wins), then a wildcard (more literal characters before its first `*` wins).
- **A tie between different owners is reported**, not decided by row order: `ambiguous owner: <path> <ownerA> <ownerB>`. `andon-detect.sh kind3` prints it as `role-outside-role: <sha7> <role> changed <path> (ambiguous owner: <ownerA> <ownerB>)`. The output is unchanged where there is no tie; on this repository's table no path changes owner.

**Tests.** `tests/factory/test_andon_owner_match.sh` (new): one case per metacharacter, specificity over length, the tie report and its kind 3 line.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `ed57d88db1f39d70e42e5a48c12e07967db0dc393731df34ba4fbb5b4abb310e`, tooling `07548e213ec02a8592e0d249462eaef385b211235833db7e7498fecf151cbcec`.

## factory 2.15.0 (#207)

Release: `2.15.0`, a **minor** release: standard text and tooling changed (slice 1 of the revision plan [#207](https://github.com/WimSuenens/agent-plugins/issues/207)). Both fingerprints change. No migration; a project without a `protected-paths:` line behaves as before, apart from the items below.

Issues [#162](https://github.com/WimSuenens/agent-plugins/issues/162), [#192](https://github.com/WimSuenens/agent-plugins/issues/192), [#193](https://github.com/WimSuenens/agent-plugins/issues/193), [#194](https://github.com/WimSuenens/agent-plugins/issues/194), [#195](https://github.com/WimSuenens/agent-plugins/issues/195), [#196](https://github.com/WimSuenens/agent-plugins/issues/196). Cause: scripts and wording that disagreed with each other in the first real run (a skip the gate then refused, a release class the bump check then refused, a worktree built on an unpushed commit, briefs the scanner refused, hansei figures a rebase or a parallel item had distorted).

**What changed for the person who runs the factory:**

- **One definition of a protected change (#192).** The skip check and the merge gate test the same path list: `skip.sh` adds the slice's own contract files and takes `--paths` (the PR's changed paths). The patterns in `protected-areas.sh` test one path component at a time and first take out the words that only look like a protected one, so `author`, `secretary` and `immigration` are no longer protected (a name like `authService` or `userauth` still is). A project adds its own with one line in `docs/agents/factory.md`: `protected-paths: <glob>, <glob>` (area `project`).
- **The release class is asked before the contract (#195), in this repository only.** The dry-run is dev-repo tooling, `scripts/release-class.sh` at the repository root, with the rule in this repository's `docs/agents/factory.md`; nothing about it is in the shipped plugin, which a project that only uses the factory installs. Whether the bump check itself should leave the plugin is a separate issue.
- **`worktree.sh add` starts from `origin/main` (#162).** It fetches first; a failed fetch exits 5 with one line and creates nothing. When local `main` differs, one line names it; local-only commits are never touched or included. The new branch has no upstream. A repository without an `origin` remote, or an unreachable one, can no longer add a worktree.
- **Briefs carry no absolute home path (#196):** `~/...` in prose, `"$HOME/..."` in a quoted shell command, `.claude/worktrees/<id>` for worktrees.
- **The hansei cross-check reads the author date (#193)**, which a rebase keeps.
- **Parallel items read `not captured (items ran in parallel)` (#194, option b)** for flow efficiency and the lead's token lines. No new wait kind.
- **Slice-0 leftover:** `post-text.sh render` scans the draft itself, so the closing-comment path no longer carries its own scan step. The other inline reminders stay: no other script posts or scans.
- **Andon kind 3** no longer flags a role writing its own `docs/agents/roles/<role>.md` or `docs/agents/skills/<role>/` (items #156 and #188 were flagged for exactly that). It narrows what the lead's detector flags, not what a role may raise.

**Tests.** `tests/factory/test_protected_paths.sh`, `test_slice1_text.sh`, `test_post_text_scan.sh` and `test_release_class.sh` (new, the last for the repository-level dry-run); additions to `test_worktree_folder.sh` (its repositories now have an origin), `test_andon_kind3_kind4.sh` and `test_andon_detect.sh` (the real commits of #156 and #188 now give no flag).

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `ed57d88db1f39d70e42e5a48c12e07967db0dc393731df34ba4fbb5b4abb310e`, tooling `afebe7fd43211aec06e93f47d5ac6406f3ef65350501f6e2a324236b989843b8`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.14.0 (#207)

Release: `2.14.0`, a **minor** release: standard text and tooling changed (slice 0 of the revision plan [#207](https://github.com/WimSuenens/agent-plugins/issues/207)). Both fingerprints change. No migration.

Issue [#207](https://github.com/WimSuenens/agent-plugins/issues/207), slice 0. Cause: `skills/run/SKILL.md` had grown to 115 KB, with mechanical procedure written out in prose, text that existed twice, and two references to sections that do not exist. The slices after it (#187 and the other revision slices) all edit that file. This release slims it **without changing behaviour**.

**What changed for the person who runs the factory:**

- **Nothing you see changes.** Every andon, close and gate does what it did.
- **The andon kinds 3 and 4 are computed by a script.** `scripts/andon-detect.sh` (`kind3`, `kind4`) holds the ownership-table match and the slow-stage median that the skill used to spell out; the skill keeps one short pointer each, and rule 5.6 stays in the skill.
- **The close of an item is one script.** `scripts/close-item.sh <id>` holds the guard and the two commits of step 8.6; the skill and `references/hansei.md` no longer carry two copies of the commands.
- **Duplicated text is gone**: the run cycle's and *Parallel slices*' copies of "slices start whenever they can", the second copy of the cut-off role rule in *Interruptions*, and the board-field rules of step 8.4a, which stay in `references/hansei.md`, section 7.
- **Two dangling references are fixed**, in the fenced section (a minimal reference fix, no meaning change): F1 pointed at *Production actions* and F5 at *Memory* in `references/protocol.md`, neither of which exists. F1 now names the sentence on production actions at the end of step 6, F5 names *Role knowledge*. Step 8.1 of the skill gets the same F1 fix.
- **Two guards the prose lacked, in the scripts.** `close-item.sh` stops, with nothing removed, when `git diff --cached` itself fails (the prose only tested for exit 1, so an error would have deleted an uncommitted lead state); `andon-detect.sh kind3` exits 2 when `git log` fails instead of printing nothing. These only change what happens on an error.
- **Not changed**: the inline "scan it first" reminders stay. `post-text.sh`, `board.sh` and `obeya.sh` do not run the scan themselves, so those posting paths still depend on the reminder.

**Tests.** `tests/factory/test_andon_detect.sh` (new: the script on the ledgers of closed items #156 and #168 with their real sub-issue times, kept under `tests/factory/fixtures/ledgers/`, and on the real commits of PR 176, 182 and 202). `test_andon_kind3_kind4.sh` runs its unchanged cases against the script; the close cases of `test_standard_text.sh` run against `close-item.sh`; text pins of moved rules now point at the script or at `references/hansei.md`. The fence comparison in `test_role_tasks.sh` allows exactly the two reference fixes.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-14: standard `68063c67d91024790db10b747f756f12678e51f3b139f9cf955a1aa1a6b3787c`, tooling `475978d9119e9bf9fa0c750783ffadacd35f638cd633a12720316352e14a7056`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.13.0 (#168)

Release: `2.13.0`, a **minor** release: standard work changed (slice [#168](https://github.com/WimSuenens/agent-plugins/issues/168), [contract 168](contracts/168-skill-frontmatter.md)). The standard fingerprint changes; the tooling fingerprint does not. No migration.

Issue [#168](https://github.com/WimSuenens/agent-plugins/issues/168). Cause: the `description` of the `obeya` and `run` skills held an unquoted `: `, which a strict YAML parser reads as a second key and rejects. The build of [#156](https://github.com/WimSuenens/agent-plugins/issues/156) found it.

**What changed for the person who runs the factory:**

- **Nothing you see changes.** Both skill descriptions read the same as before; only their YAML syntax changed, each value is now wrapped in double quotes. No description text changed.
- **Every skill parses strictly.** All 18 `SKILL.md` files now read with a strict YAML parser, so the reference generator ([#149](https://github.com/WimSuenens/agent-plugins/issues/149)) can read every skill.

**Tests.** `tests/factory/test_skill_frontmatter.sh` (new: parses every skill's frontmatter with a strict YAML parser and compares the two fixed descriptions with their text before the change). The version pins move to 2.13.0.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-12: standard `c5c1c349e18545a0f4c3b9443759c0e14da71db96fe654be689ca6e7eb60954e`, tooling `bb3846aba3d5a84eb0993c5888e697b0e1ac16b241822902dba7b7426327eaaf`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.12.2 (#143)

Release: `2.12.2`, a **patch** release: `/factory:setup` now asks whether to enable the Obeya. The standard fingerprint is unchanged; the tooling fingerprint moves. No migration.

Issue [#143](https://github.com/WimSuenens/agent-plugins/issues/143). Cause: `setup-factory-skill` never mentioned the Obeya, and a repo already at `factory-state: 2` was reported `already migrated`, so it never got the `## Obeya` section or learned that the opt-in exists.

**What changed for the person who runs the factory:**

- **Setup asks.** New step 8d asks "Enable the Obeya?" (yes or no, default no) and writes `obeya: on` or `obeya: off`. No answer, no write.
- **Existing repos are asked too**, including `already migrated` ones. A repo that already has an `obeya:` line keeps it, and a re-run changes nothing.
- **The `/factory:obeya` refusal** now also points to `/factory:setup`.
- New script `scripts/obeya-optin.sh` (`status`, `set <on|off> [--replace]`) does the write.

**Tests.** `tests/factory/test_obeya_optin.sh` (new repo, existing repo without the section, idempotent re-run, refusal text, skill text). The version pins move to 2.12.2.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-12: standard `14cb8e842c591bfd3cea6c914b228ef4280389b4f0a8d31d787910e535152f1a`, tooling `bb3846aba3d5a84eb0993c5888e697b0e1ac16b241822902dba7b7426327eaaf`.

## factory 2.12.1 (#141)

Release: `2.12.1`, a **patch** release: `role-knowledge.sh migrate` no longer copies other projects' notes into the repo. The standard fingerprint is unchanged; the tooling fingerprint moves. No migration.

Issue [#141](https://github.com/WimSuenens/agent-plugins/issues/141). Cause: `migrate` copied every note in the user-scope role memory, which every project on the machine shares, and wrote them before the person saw them.

**What changed for the person who runs the factory:**

- **`migrate` lists first.** With no flags it prints `candidate <dir>/<file> (<first line>)` for each note and writes nothing.
- **You pick the notes.** `migrate --select <dir>/<file>[,...]` copies only those; `--all` copies every note, for when all of them belong to this project.
- **`--remove-source` removes only what was migrated**, never an unselected note.
- **`setup-factory-skill` step 8c** shows the list and asks which notes belong to this project (default none).

**Tests.** `tests/factory/test_role_knowledge.sh` (script seam: default copies nothing, `--select` copies only the chosen note, `--remove-source` keeps unselected notes). The version pins move to 2.12.1.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-12: standard `14cb8e842c591bfd3cea6c914b228ef4280389b4f0a8d31d787910e535152f1a`, tooling `4a5ea7f2675d610a99d9a94597c828ce8b6e003408f1f9a8cff362854166e39b`.

## factory 2.12.0 (#129)

Release: `2.12.0`, a **minor** release: standard work changed (spec [#121](https://github.com/WimSuenens/agent-plugins/issues/121), slice [#129](https://github.com/WimSuenens/agent-plugins/issues/129), [contract 129](contracts/129-obeya-direction.md)). No migration; a project without the file sees "No direction yet" in the Obeya.

**What changed for the person who runs the factory:**

- **A direction document.** `docs/direction.md` holds the project's goal, its current heading and a dated history of what changed the direction. It is owned by the product-owner (new ownership-table row, also in the setup template).
- **Intake keeps it current.** When triage gives an idea the outcome *direction*, the product-owner updates the document in the same item (`current`, and one History line naming the idea). The standard text in `/factory:run` and the product-owner role say so.
- **The Obeya shows it.** Goal, heading, history, source path and provenance chip; a copy that differs in an in-flight worktree is shown as in flight; a malformed file is a parse-failure card; a missing one is an empty state, not an error. The Obeya never writes the file. The `direction` schema gained `history`.

**Tests.** `apps/obeya/test/direction.test.mjs` (API seam and render smoke). The version pins move to 2.12.0.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-12: standard `14cb8e842c591bfd3cea6c914b228ef4280389b4f0a8d31d787910e535152f1a`, tooling `adefc78d4c7b1c2b83c864d9a23239e7ba24ec34a58cd3dc3446b511c7f2c39a`. Any later change under `plugins/factory/` in this release is a forgotten bump.

**Code-review fixes on spec #121 (before release).** The Obeya image is `0.1.1` (package and compose pin together) and ships `gh`; `obeya.sh` passes the tracker owner and project number from `docs/agents/factory.md` to the container and names the compose project per project folder (`obeya-<hash>`), so stop and "already running" only see that project's container. The Obeya reads a decision card named `NN-decision-<slug>.md` (the producers' name) as well as `NN-decision-card-<role>.md`; a stale worktree copy no longer counts as in flight; an invalid `OBEYA_PROJECTS` or a duplicate id is a visible error. No standard text changed. The tooling fingerprint above is recomputed for the `obeya.sh` change.

## factory 2.11.0 (#130)

Release: `2.11.0`, a **minor** release: standard work changed (spec [#121](https://github.com/WimSuenens/agent-plugins/issues/121), slice [#130](https://github.com/WimSuenens/agent-plugins/issues/130), contract [130-obeya-pending-and-andon](contracts/130-obeya-pending-and-andon.md)). A project that does not opt in to the Obeya is untouched.

**What changed for the person who runs the factory:**

- **Decision cards and andon files carry a front matter block.** The product-owner's card (`work/<id>/NN-decision-card-<role>.md`) starts with `door`, `asked`, `since` and `options`; the lead's andon draft (`NN-andon-lead.md`) starts with `andon`, `item`, `owner`, `status`, `reason`, `since` (and `countermeasure` once resolved). The block is not posted to the tracker. Text: `references/decision-card.md`, `skills/run/SKILL.md` (Andon, step 2).
- **The Obeya shows what waits for you.** Pending decisions, including cards that exist only in an in-flight worktree, with door type, waiting time, options and provenance; open andon prominently with item and owner, resolved andon with the countermeasure; and a "needs you" slot that lists pending decisions and board items on `Waiting on you` together, newest wait last. A card or andon file that lacks or fails its front matter is a visible parse-failure card.

**Tests.** `apps/obeya/test/pending.test.mjs` (API seam with a fixture project and a worktree, plus a render smoke test). The version pins move to 2.11.0.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-12: standard `0917434d64d2699b6f05a4a861ea1ce988b2d470fe59de84151d20e861f561e0`, tooling `2f9312d4b81b1562df2af15eb0b6e507d930865b75cf13defd6eef07642fada4`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.10.0 (#125)

Release: `2.10.0`, a **minor** release: the plugin shell of the Obeya (spec [#121](https://github.com/WimSuenens/agent-plugins/issues/121), slice [#125](https://github.com/WimSuenens/agent-plugins/issues/125)). A project that does not opt in is untouched.

**What changed for the person who runs the factory:**

- **`/factory:obeya`.** With `obeya: on` in `docs/agents/factory.md` (the setup template carries `obeya: off` in a `## Obeya` section), the command starts the Obeya in a container and prints `http://127.0.0.1:4777`; a second call stops it. Without the key it refuses in one line. Script: `scripts/obeya.sh`; compose file: `obeya/compose.yml`, pinned to the published app version.
- **Read-only, loopback, no secret on disk.** The project is mounted read-only at its own absolute path, the port is published on `127.0.0.1` only, and the token travels through the environment: a read-only token from the untracked `~/.config/obeya/env` (documented path), or `--login-token` for your own `gh auth token` with a printed warning.
- **One-line failures** for opt-in missing, Docker missing, no token, port in use and image not pullable.
- **Release check.** `bash plugins/factory/scripts/obeya.sh check-pin` fails when the pinned image tag is not in the registry; it is step 5 of the runbook's release checks.

**Tests.** `tests/factory/test_obeya_plugin.sh` covers all of the above with a stub `docker` (`tests/factory/stub-docker`) and a stub `gh`. The version pins move to 2.10.0.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `2dfb9cd715b771e99ef16e2e51d65822726cac077a59dcc23720977d032cc0ad`, tooling `2f9312d4b81b1562df2af15eb0b6e507d930865b75cf13defd6eef07642fada4`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.9.0 (#114 to #119)

Release: `2.9.0`, a **minor** release: six slices of the continuous factory (map [#108](https://github.com/WimSuenens/agent-plugins/issues/108)). The standard text and the tooling change, so both fingerprints change. No `factory-state` change. Restart Claude Code sessions after updating.

Issues [#114](https://github.com/WimSuenens/agent-plugins/issues/114) to [#119](https://github.com/WimSuenens/agent-plugins/issues/119). Contracts [116-improvement-loop](contracts/116-improvement-loop.md) and [119-skill-graduation](contracts/119-skill-graduation.md).

**What changed for the person who runs the factory:**

- **Auto-merge on runtime proof (#114).** The factory runs the application, attaches proof to the PR, and `scripts/merge-gate.sh` merges without you when QA and security pass, CI is green and the proof is there. Contracts, authentication, secrets, data migrations and one-way doors always pause for you, with a plain-language validation script. A security review the lead legitimately skipped counts as `skipped`; QA and the proof are never skipped.
- **Role knowledge in the project (#115).** Each role keeps a role file and a skills folder under `docs/agents/`, under version control; an isolation hook keeps a role out of the others'. Setup migrates old user-scope memory, scanning it first and leaving flagged files behind.
- **Autonomous maintenance cycle (#117).** A maintenance cycle runs only on a concrete signal, files backlog candidates within a per-cycle budget, and never executes a one-way door.
- **Lite measurement and role skipping (#118).** The lead may skip a role for a trivial slice outside the protected areas (`scripts/skip.sh`); the integrator counts skips and compares rework.
- **Improvement loop (#116).** Every finding is classified. A project-local improvement is kept permanently through the role files with a trace row; a factory-fundamental one is drafted as a sanitised proposal and filed only after your approval.
- **Skill graduation (#119).** A project skill used in at least two items or projects can be proposed for a domain plugin, never published, and filed only after your approval.

**Decisions.** ADR [0017](docs/adr/0017-a-run-is-a-cycle-over-a-standing-backlog.md) and [0018](docs/adr/0018-the-factory-merges-its-own-pr-on-runtime-proof.md) are amended; ADR [0004](docs/adr/0004-role-memory-uses-user-scope.md) (role knowledge lives in the project) and [0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md) (local improvements are permanent, overrides still expire) are revised.

**Tests.** New tests cover each script and its text; the version pins move to 2.9.0, and the fences of the run skill are checked as balanced.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `2dfb9cd715b771e99ef16e2e51d65822726cac077a59dcc23720977d032cc0ad`, tooling `5672ca590c7bf5f4134359fadeb2d94c011fa44fdb40701faf4b905e1e346c6c`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.8.0 (#113)

Release: `2.8.0`, a **minor** release: the integrator now does the mechanical merge of approved slices (the merge train). The standard text changes, so the fingerprints change. No `factory-state` change. Restart Claude Code sessions after updating.

Issue [#113](https://github.com/WimSuenens/agent-plugins/issues/113), map [#108](https://github.com/WimSuenens/agent-plugins/issues/108). Contract [113-merge-train](contracts/113-merge-train.md).

**What changed for the person who runs the factory:**

- **The integrator merges.** After you approve *merge and clean up?*, the lead gives the integrator the approved slices in the plan's order. For each one, `scripts/merge-train.sh run` rebases on the slice before it, applies the version bump and the changelog line after the rebase, gives a new ADR the next free number when main already uses its own, re-runs the bump check, merges the PR, tags the release, and removes the item's branch and worktree. Parallel slices that share the version or the ADR numbers stop colliding.
- **A clash is resolved or reported, never dropped.** A clash in the version or the changelog is resolved and the line says so; a clash anywhere else, or a missing changelog entry, stops the slice with a message.
- **A failed merge keeps the worktree.** The train stops there, nothing after it runs, and the lead tells you.
- **You still decide.** The integrator never merges a slice the lead did not mark approved, and the lead still sets the card `Done`.

**Tests.** `test_merge_train.sh` covers the script (train order, bump and changelog after the rebase, ADR numbers, failure paths) and the text that says who owns the steps; the version pins move to 2.8.0.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `a97923379320d2f3685648cc9cc34fbd3b029cb6fc0fc335081566d601cc01dd`, tooling `cc109f583e396ab3861aba72bc26c6d95533092e34afc4bacb1c7a64e35e6f0d`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.7.1 (#112)

Release: `2.7.1`, a **patch** release: the integrator runs on `sonnet` instead of `haiku`. The standard text changes, so the fingerprints change; no `factory-state` change. Restart Claude Code sessions after updating.

Issue [#112](https://github.com/WimSuenens/agent-plugins/issues/112). Contract [112-integrator](contracts/112-integrator.md).

**What changed for the person who runs the factory:**

- **The integrator's model is `sonnet`.** Its agent file says `model: sonnet`, and the default-model table in `setup-factory-skill` lists it with the developer and devops. The integrator makes the dispatch decisions the lead acts on, so it gets the stronger model. `docs-writer` stays on `haiku`.
- **A project's `## Role models` table** can still override it, as for any role.

**Tests.** `test_integrator.sh` checks the model line; the version pins move to 2.7.1, and the release-delta check in `test_fingerprint.sh` moves its test version to 2.7.2.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `a84cc041001c5d330a836a4466df346656e10dc96d77f172ceeb3329b158f7a5`, tooling `0b4b0e5b78d5d2fab527cc25c0dee0664bde0be2b4c5619a12887bf4b417b0bd`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.7.0 (#112)

Release: `2.7.0`, a **minor** release: a new role, the integrator, computes the dispatch plan at each run event. Standard text changes, so the baseline resets. No `factory-state` change. Restart Claude Code sessions after updating: a session keeps the text it read when it started.

Issue [#112](https://github.com/WimSuenens/agent-plugins/issues/112), map [#108](https://github.com/WimSuenens/agent-plugins/issues/108). Contract [112-integrator](contracts/112-integrator.md).

**What changed for the person who runs the factory:**

- **Integrator role.** `factory:integrator` reads the board afresh at each event (intake processed, slice ready, PR opened, merge done, map changed) and returns a plan: which slices start, in which order, which merges come first, and which pause, each with a reason. It keeps no state and writes nothing to the tracker; the lead spawns the roles the plan names.
- **New script `scripts/integrator.sh plan <board.json>`.** It reads a board snapshot and prints the plan and the flow measures (waiting time, lead time, batch size, slices in flight). A value the board does not hold is `not captured`.
- **Priority is unchanged.** The integrator orders slices only within the priority the lead and the person set, and advises a different order when a dependency requires it.

**Not in this release.** The integrator is not yet a value of the board's `Role` field: adding it is left to the next board setup. Its ownership row is in this repo's `docs/agents/factory.md` and in the setup template.

**Tests.** New `tests/factory/test_integrator.sh` (scripts seam and standard-text seam). The version pins, the protocol baseline and the shell-section check now allow the integrator's one shell line.

**Unverified.** Nothing ran in a live factory session; the events are written as text, and the lead's calls to the integrator have not been exercised on a real board.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `e850a6fb09b5f8f1b5243fba24a7525b272706f215e5a6a41907cafc56119bb9`, tooling `0b4b0e5b78d5d2fab527cc25c0dee0664bde0be2b4c5619a12887bf4b417b0bd`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.6.0 (#111)

Release: `2.6.0`, a **minor** release: a run becomes one cycle over a standing backlog, and the slice maximum is gone. Standard text changes, so the baseline resets. No `factory-state` change. Restart Claude Code sessions after updating: a session keeps the text it read when it started.

Issue [#111](https://github.com/WimSuenens/agent-plugins/issues/111), map [#108](https://github.com/WimSuenens/agent-plugins/issues/108). [ADR 0017](docs/adr/0017-a-run-is-a-cycle-over-a-standing-backlog.md) revises [0007](docs/adr/0007-factory-owns-destination-and-slicing.md) and [0016](docs/adr/0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md); the glossary terms **Run** and **Parallel limit** are revised (**Run budget** replaces the latter).

**What changed for the person who runs the factory:**

- **A run is a cycle.** It starts with intake and restarts every mechanism (intake, maintenance, improvement, slice building). It ends when the backlog is empty, the budget is reached, or you stop it, and closes with the A3 and baseline as before.
- **A map is long-lived.** It is not dissolved when the backlog empties; the map card goes to `Backlog` and waits for new ideas.
- **No slice maximum.** `parallel-limit` is no longer read. Slices whose path lists do not overlap run side by side with no count limit; overlapping ones wait as `Ready`. A leftover `parallel-limit` line is ignored with a note from `factory-config.sh state`, and setup removes its `## Parallel slices` section.
- **Optional run budget.** `run-budget: <N> tokens` or `<N> hours` in the new `## Run budget` section of `docs/agents/factory.md` (`none` by default). Reaching it starts nothing new; work in flight finishes the step in hand and stays resumable with `/factory:run #<slice>`.
- **`factory-config.sh`** loses `limit` and gains `budget` and `reached <spent>`.

**Tests.** New `tests/factory/test_run_cycle.sh` (scripts seam: budget reading, reaching it, no-limit overlap; standard-text seam: end conditions, map persistence, budget). `test_parallel.sh`, `test_board_script.sh`, `test_board_status.sh`, `test_baseline_a3.sh`, `test_round2_64.sh` and the version pins are updated.

**Unverified.** Nothing ran in a live factory session. Parallel running with no count limit has not been tried on a real project, and the budget is measured by the lead from token and time records, which no script sums for a whole run. This repo's `docs/agents/factory.md` was edited by hand, not by setup.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `cfa85de8fca263c8380b0a71a92b68546e51c53c4d6f199448c9e86f0546595b`, tooling `953bfb2f7e009ee9b44b3a2a9c4103fbe9ce1c44e678d726a6d61115ac25e8c5`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.5.0 (#110)

Release: `2.5.0`, a **minor** release: the factory takes ideas in at any time and triages each one to an outcome with a reason. Standard text changes, so the baseline resets. No `factory-state` change. Restart Claude Code sessions after updating: a session keeps the text it read when it started.

Issue [#110](https://github.com/WimSuenens/agent-plugins/issues/110), map [#108](https://github.com/WimSuenens/agent-plugins/issues/108). Contract [110-idea-intake](contracts/110-idea-intake.md). [ADR 0015](docs/adr/0015-factory-status-has-six-values-plus-kind-and-role.md) is revised: `Kind` gains `idea`.

**What changed for the person who runs the factory:**

- **File an idea any time.** `/factory:idea <title> -- <details>` files a tracker issue with the label `idea`; so does a plain tracker issue with that label, with no factory installed.
- **Inbox folder.** Files dropped in `.claude/factory-inbox/` (gitignored) become one `idea` issue each at the next run start, and are then removed. A second pass over the same folder creates nothing new. A file the issue body cannot carry (binary, over 60000 bytes, a symlink) or that the secret scan refuses stays in the folder and is reported; nothing is deleted that did not reach the tracker. Setup step 8b asks before it creates the folder and its ignore rule; anything but a clear yes creates nothing.
- **Triage with an outcome and a reason.** At run start the lead reads the upstream triage skill by hand and gives each untriaged idea one of five outcomes, **direction**, **slice candidate**, **research ticket**, **parked** or **rejected**, as a comment with the reason. An idea that touches a one-way door comes to you as a decision card; the lead does not decide it. Ideas not triaged are picked up at the next run start.
- **New script `scripts/intake.sh`**: `dir`, `init`, `file`, `drop`, `untriaged`, `triage`. New skill `idea`.
- **Kind vocabulary.** `Kind` is now map, slice, role task, frontier ticket, idea. A new board is created with it; a board made earlier needs the `idea` option added by hand (setup step 7), and until then ideas are triaged from the tracker and stay off the board. The glossary has **Idea** and **Inbox**.

**Tests.** New `tests/factory/test_idea_intake.sh` with a small stateful `tests/factory/stub-gh/gh`: the scripts seam (every command, removal, idempotence, retry after a failed create, kept files, forged markers, every outcome) and the standard-text seam (outcomes, one-way-door rule, run start, vocabulary, setup, glossary). The `Kind` pins in `test_board_status.sh` and `test_board_script.sh` and the version pins move to 2.5.0.

**Unverified.** Nothing ran in a live factory session or against real GitHub: `intake.sh` was tested against a stub `gh`, so label creation, `--label idea` on `issue create` and the `comments` field of `issue list --json` are as the stub assumes. Adding the `idea` option to an existing board by hand was not tried. This repo's own board does not have the option yet.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `82649bf15f7f1319bf0e0bf1727ca5a8043ddca190e0640a430b335141f48ed9`, tooling `c55b62b6454659b3208f2a58747eff0e2e8f26bb397c5c702aea7b0c4685800a`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.4.0 (#109)

Release: `2.4.0`, a **minor** release: factory worktrees move into the project's own agent folder, `.claude/worktrees`, instead of beside the repository at `../wt`. Standard text changes, so the baseline resets. No `factory-state` change, and a project with worktrees at the old location keeps working: setup offers to move them, or the item is finished where it is. Restart Claude Code sessions after updating: a session keeps the text it read when it started.

Issue [#109](https://github.com/WimSuenens/agent-plugins/issues/109), map [#108](https://github.com/WimSuenens/agent-plugins/issues/108). Contract [109-worktree-folder](contracts/109-worktree-folder.md). [ADR 0002](docs/adr/0002-one-branch-and-worktree-per-item.md) is revised on location only.

**What changed for the person who runs the factory:**

- **Worktrees stay inside the project.** An item worktree is `.claude/worktrees/<id>` on `item/<id>`; a frontier round's is `.claude/worktrees/frontier-<map>`, a settle round's `.claude/worktrees/settle-<map>`. Nothing is created outside the project, so no extra permission is asked for.
- **New script `scripts/worktree.sh`.** `add item|frontier|settle <n>` creates the worktree and prints its path; it refuses (exit 3) while the folder is not ignored. `ignore` adds `/.claude/worktrees/` to `.gitignore` and changes nothing the second time. `legacy` lists worktrees at the old `../wt/<name>` (exit 10 when there are any).
- **Setup.** Step 8 of `setup-factory-skill` runs `ignore`, makes the repo's test, lint and search commands exclude the folder, writes the new `## Worktrees` text, and offers **move or finish** for each worktree `legacy` lists. A move is `git worktree move` and needs a yes.
- **Clean-up guard.** Besides the empty path, the close now refuses when the item's worktree is the main checkout (`close: worktree is the main checkout`).
- **Text.** The run skill, the protocol's path rule (`.claude/worktrees/<id>`), the `## Worktrees` section of `docs/agents/factory.md` and its template, the glossary (**Worktree folder**) and ADR 0002 name the new location. This repo ignores the folder in `.gitignore`.

**Tests.** New `tests/factory/test_worktree_folder.sh` covers the script seam (every command, exit codes, `ignore` twice, `legacy`) and the standard-text seam (the location in each text, no `../wt/` left in the standard, the guard run at the new location and against the main checkout). The version pins move from 2.3.1 to 2.4.0 and the path-rule pin in `test_standard_text.sh` reads the new wording.

**Unverified.** Nothing ran in a live factory session, including `git worktree move` on a real project with a running item, and whether Claude Code's own `.claude/worktrees` use collides with the factory's names. The install and update path was not run.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-11: standard `207df0e9bb4e4788f91fd254ce7ed2b065a50bdb2eb4720ad2f7ae827d06430d`, tooling `cdbfb1d814cbac51c23312b791fc722596d674aeea4b439974aed256e9da2ed0`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.3.1 (#106)

Release: `2.3.1`, a **patch** release: `scripts/post-text.sh` and `scripts/board.sh` read a relative file named like `name=value` as a file. No rule, text or output changes, and no project has to migrate. Restart Claude Code sessions after updating: a session keeps the script it read when it started.

Issue [#106](https://github.com/WimSuenens/agent-plugins/issues/106). Before this, awk read such a name as a variable assignment, so the script read nothing, or waited on stdin. Each script now has one helper, `awk_operand`, that returns a relative path as `./<path>` and leaves an absolute path and `-` unchanged. It guards every awk file operand: in `post-text.sh` the draft of `render` and the input of `elide` and `split`; in `board.sh` the file of `table_get`, the `factory.md` and tracker doc reads of `finish`, and the scratch copy of the tracker doc. `-v` values are not file operands and are untouched. Exit codes and output are as before. This is the fix `a3-check.sh` got in 2.3.0, and it closes the known limitation of the 2.3.0 entry.

**Tests.** New `tests/factory/test_awk_operand_guard.sh` runs each path twice, with a plain name and with a file literally named `x=1`, and compares exit code and output. It failed on 10 checks before the fix and passes after. The version pins move from 2.3.0 to 2.3.1 and the fingerprint pin in `tests/factory/test_lean_rules.sh` reads this entry.

**Unverified.** Nothing ran in a live factory session. `post-text.sh` is the scan gate; its `scan` command is unchanged, and the security review of the branch is in the pull request.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-10: standard `99f1c24c685fc0cfd5fb9b9134596ed2b031bfe2b4f7b40844beb9d389be1930`, tooling `bdb54576a6e0a6e88fd2910d59c7cf874a9132937b42ac9c0d6d7e23d255f992`. The standard fingerprint is the same as for 2.3.0: scripts are in the tooling fingerprint. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.3.0 (#94)

Release: `2.3.0`, lean extensions to the A3 and the hansei record. This is a **minor** release: it adds lines and one script and removes no rule, so no project has to migrate. A3 v1 comments, hansei v3 to v5 records, and 2.2.0 ledgers and overrides stay valid. New runs post an **A3 v2** (`<!-- factory:a3 v2 -->`). Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started.

Slice [#94](https://github.com/WimSuenens/agent-plugins/issues/94), map [#93](https://github.com/WimSuenens/agent-plugins/issues/93). Requirement [94-lean-extensions](docs/requirements/94-lean-extensions.md). Contracts [94-a3-v2](contracts/94-a3-v2.md), [94-hansei-lean](contracts/94-hansei-lean.md) and [94-release](contracts/94-release.md); the contract index is [docs/factory/reference.md](docs/factory/reference.md). No ADR: each change is text that a later edit reverts.

**What changed for the person who runs the factory:**

- **#87 waste tags.** An optional `waste:` tag, one of the eight TIMWOODS names (transport, inventory, motion, waiting, overproduction, over-processing, defects, skills), on an andon comment (a last line), on a ledger Waits row (in `What`) and Tasks row (in `Notes`), and on a `## Findings` row (a sixth column). The A3's `waste` line counts the tagged entries per type and says how many were untagged. The tagging guide is in `references/hansei.md`, section 1. Untagged stays valid everywhere.
- **#88 flow efficiency and the per-stage view.** Two sub-lines under measure 1 of the hansei record, derived at close from the ledger's Tasks and Waits tables: `flow efficiency` (agent working time as a whole percent of total lead time) and `per stage` (working and waiting minutes for each stage). The record stays at v5. Nothing is stored, and the baseline and the A3 measure table do not read the sub-lines.
- **#89 the target.** An experiment may state an optional `target:` line, written with the override and never edited. The A3's `target` line reads `reached`, `not reached` or `none (<reason>)`, and the settle question shows the target beside before and after.
- **#90 the targeted walk.** One walk per run, at the stage or role the problem points at, before the A3's chain is written. The A3's `gemba (targeted)` line holds its result, and the chain cites it. A difference is evidence for the chain; it raises no andon.
- **The A3 check.** `scripts/a3-check.sh` checks an A3 before it is posted. It applies the lines of v2 or v1 and names any line that is missing, blank, out of order or outside its grammar. A reader that meets a version it does not know skips the comment and says so.

**Tests.** The pinned 2.2.0 version rows move to 2.3.0. New offline checks cover AC-1 to AC-17: the `a3-check.sh` fixtures in `tests/factory/test_a3_check.sh`, replays of the count, minute and percent rules, and text pins in `tests/factory/test_lean_rules.sh`. The three checks that waited for this entry, the runbook note and the docs (AC-17 and AC-19) pass now. `bash tests/run.sh` prints `ALL PASSED`.

**Known limitations at release.**

- Security's low finding 1 (the file operand of `a3-check.sh` passed to awk) is fixed in this release. The fix came after security's pass and security has not re-reviewed it.
- The same awk file-operand pattern is in `scripts/post-text.sh` and `scripts/board.sh`, unchanged here because no slice path lists them. It needs a follow-up issue.
- `a3-check.sh` is a format gate, not a secret scan. The *Scan before posting* step stays the gate.
- A 2.2.0 install reads a v2 A3 as a version it does not know: it skips the comment and says so. That is the 2.2.0 text; no install was run to see it.

**Unverified.** Nothing ran in a live factory session. What only real use shows: whether the waste tags are applied consistently by the lead across a real run, whether the targeted walk finds anything, and whether the waste Pareto changes which improvement the person picks. The install and update path was not run, because the machine stays on its frozen install.

Fingerprints for this release, from `scripts/fingerprint.sh` on 2026-11-10: standard `99f1c24c685fc0cfd5fb9b9134596ed2b031bfe2b4f7b40844beb9d389be1930`, tooling `d1147172c1056068edc50a8a7b44bc45d16215e98229d585c83309aba48ac070`. Any later change under `plugins/factory/` in this release is a forgotten bump.

## factory 2.2.0 (triage batch: #86 #84 #85 #71 #70 #69 #68 #59 #43 #41)

Release: `2.2.0`, fixes and small rules from the open-issue triage. This is a **minor** release (it changes the run skill and agent files). No migration is needed. Restart Claude Code sessions after updating.

- **#86** The path check of QA, security and the lead ignores the item's own review and requirement files.
- **#84** *Add to board*: "Content already exists" means "already on the board"; look the card up, do not retry.
- **#85** README: `/factory:run` is user-typed only (`disable-model-invocation`); a session that cannot type it reads `SKILL.md` from the plugin root.
- **#71** Kind 6(b): the FREEZE token is the install's last path segment, a sha or a semver; a line with no token reads `not captured`.
- **#70** The gemba walk builds its view from the sampled row's time window when a transcript is shared by several rows.
- **#69** `board.sh` creates a view first and sets its filter with a second call (`B-vupdate`); a refused update tells the person to set the filter by hand. The update call was checked only against the fake `gh`, not a live Project.
- **#68** Developer and architect Done lists, and the lead's rework feedback, require a search for every other statement of a changed rule.
- **#59** The test command is an input for QA and docs-writer, on its own line in the brief; the lead supplies QA's "how to run" when there is no developer stage.
- **#43** Documentation runs before the Acceptance demo when a Human-only criterion names a document the docs-writer delivers.
- **#41** Step 4 has a rule for a destination with no one-way doors: cut one slice to the Done-when; never dissolve before a first slice ships.

**Tests.** Three slice-73 checks that required byte-equal baseline lines were relaxed to prefix checks (the lines were extended on purpose). New offline checks for #71, #70 and #69. `rel-*` and `ac44-check-bump-exit-0` rows of slice 73 and 64 describe the 2.0.0 to 2.1.0 delta and were already failing on `main`.

**Unverified.** Nothing ran in a live factory session. #87, #88, #89 and #90 (lean additions to the A3 and hansei) are not part of this release.

## factory 2.1.0 (#73)

Release: `2.1.0`, test ownership and the TDD loop. This is a **minor** release: it adds rules to the factory's instructions and removes none. No project has to migrate. `factory-state` stays at 2, and `/factory:run` runs as before. Restart Claude Code sessions after updating: a session keeps the factory skill text it read when it started, so a session opened before the update runs the old text.

Slice [#73](https://github.com/WimSuenens/agent-plugins/issues/73), map [#72](https://github.com/WimSuenens/agent-plugins/issues/72). Requirement [73-test-ownership-and-tdd-loop](docs/requirements/73-test-ownership-and-tdd-loop.md). Decision: [#42, "Agreed direction"](https://github.com/WimSuenens/agent-plugins/issues/42). No ADR was needed: each change is text that a later edit reverts. Contracts: [73-ownership-and-tdd-loop](contracts/73-ownership-and-tdd-loop.md), [73-optional-code-review](contracts/73-optional-code-review.md) and [73-release](contracts/73-release.md). The contract index is [docs/factory/reference.md](docs/factory/reference.md).

**What changed for the person who runs the factory:**

- **Who owns the tests.** `tests/` is QA's. The developer never creates, edits or deletes a file there. A developer who meets a test or a contract it doubts writes a question to the lead, names the test, and keeps building. It does not change the test.
- **The TDD loop.** The architect's contracts define the expected behaviour. QA writes the next targeted test before that behaviour is built, and the test fails for the expected reason. The developer runs the targeted test until it is green. When a test or a contract is unclear, the lead sends the test to QA and the contract to the architect. QA still gives the independent pass or block verdict, and the security review stays mandatory.
- **Test scope.** Executable behaviour and important safety invariants are automated. Whether an agent follows an instruction is checked with realistic scenarios and human review. Exact prose is asserted only where a machine-readable format or a safety rule needs it.
- **Optional code review.** After the contracts and before the build, the lead decides whether to run a code review. Three risk triggers decide it: shared protocols or approval and state rules, broad changes across two or more plugins, and significant refactors. The decision is one line in the lead state. A slice with no trigger is not reviewed. The review never replaces QA or the security review, and its findings do not block a merge on their own. The lead also checks every slice's diff for unexpected breadth or scope creep.
- **The developer's Done list.** The developer is done only when the applicable tests have run and exit 0: the targeted test when the Tests stage ran, and the repo's own test and lint commands. The developer does not write the acceptance suite.
- **A new ledger stage, `Tests`.** QA's test preparation is its own role task, in its own stage, before Build.

**The gates are not weakened.** The QA and security gates stand as before. The fenced section *Never overridable locally* of the protocol is unchanged. The optional code review adds a check; it removes none.

**Files.** The standard text changed: the protocol (a new `## Tests` section, outside the fenced section), the run skill, `references/hansei.md` (the stage list), the developer, QA and architect agent files, the setup skill and its `factory.md` template. No script and no hook changed, and no other agent changed.

**Pilot.** This release's first use is the pilot named on #42. It compares test-to-green time and QA and developer rework rounds with #64, built on 1.3.0. The lead records the pilot's numbers in the hansei record; this entry does not state them.

**No acceptance demo gated this slice.** Offline checks, scenario cards and reviews cover the text. What they cannot show is listed under *Unverified* below.

### Unverified

Nothing in this release ran in a live factory session. The following is unverified:

1. **The new text in a live session.** The Tests stage and the code-review decision are text the lead follows. No live lead has yet followed them.
2. **The three risk triggers.** A real lead has not yet judged a slice with them. A script or checklist for the triggers is deferred until a pilot run shows the lead misjudges one.
3. **The loop itself.** The first run that uses the loop is this item's own pilot. Its outcome is not known when this entry is written.
4. **The Human-only scenarios.** QA played the scenario cards once, as one reader, reading only the named files. A second reader, the lead or a person, has not yet played them.
5. **A path-check command (QA finding F1, medium, open).** The changed-paths command in the QA agent file does not ignore the item's own review files, so it lists them as off-list. The acceptance suite ignores them; the command's wording does not yet. The architect owns the wording.
6. **The release check needs its base commit (security, informational).** The release test reads the baseline commit `4086c9c`. Where that commit is missing, the test skips itself, and a shallow clone passes without a check.

## factory 2.0.0 (#64)

Release: `2.0.0`, the board as run state. **This is a major release.** The project's GitHub Project board now holds the status of every card, each role's work on an item is a sub-issue of its slice, and several slices can run at the same time. A project on 1.x must run `/factory:setup-factory-skill` (its migration step) before `/factory:run` accepts it. The migration shows the status mapping and the item count and waits for a yes; `/factory:run` never applies it, and `/factory:run` refuses a project that has not migrated. Undoing ADR 0014 or ADR 0015 after this release is a 3.0.0 release.

Slice [#64](https://github.com/WimSuenens/agent-plugins/issues/64), map [#50](https://github.com/WimSuenens/agent-plugins/issues/50). Requirement [64-board-as-run-state](docs/requirements/64-board-as-run-state.md). Decisions: [ADR 0014](docs/adr/0014-each-role-task-is-a-sub-issue-with-its-brief-as-body-and-its-result-as-closing-comment.md), [ADR 0015](docs/adr/0015-factory-status-has-six-values-plus-kind-and-role.md) and [ADR 0016](docs/adr/0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md); no new ADR. Contracts: [64-release](contracts/64-release.md), [64-board-status](contracts/64-board-status.md), [64-role-tasks](contracts/64-role-tasks.md), [64-ledger-and-fields](contracts/64-ledger-and-fields.md), [64-gh-calls](contracts/64-gh-calls.md), [64-board-script](contracts/64-board-script.md) and [64-parallel-slices](contracts/64-parallel-slices.md). The contract index is [docs/factory/reference.md](docs/factory/reference.md); the steps and checks are in [docs/factory/release-runbook.md](docs/factory/release-runbook.md), section *Release 2.0.0*.

wayfinding (unversioned): this release changes two wayfinding files, `plugins/wayfinding/skills/wayfinder/SKILL.md` (a *Slices in flight* step in the resurvey) and `plugins/wayfinding/skills/beachhead/SKILL.md` (one line). The wayfinding plugin keeps no `version`: ADR 0012 versions the factory only.

**No acceptance demo gated this slice.** What offline checks cannot show is listed under *Unverified* below. Real use settles that list: each finding goes to this repo as a feedback issue (the *Factory feedback* template, label `plugin:factory`).

**This item ran on the 1.3.0 mechanism.** It ran on the frozen install, factory 1.3.0, so its briefs and feedback were files, its lead state held a stage log, and it had no sub-issues and no migration. **No new-series baseline was written for 2.0.0**: the `2.0` series starts with the next run.

**Installs are frozen.** Merging and tagging 2.0.0 changes nothing on a machine that holds the frozen install, which stays on factory 1.3.0 until the freeze ends. The tag `factory-v2.0.0` is made by hand on the merge commit, as for 1.1.0 to 1.3.0. Once a machine updates (`claude plugin marketplace update wimsuenens`), this release reaches the projects on it.

**Restart your Claude Code sessions after updating.** A session keeps the factory skill text it read when it started. A session that started before the update runs the old text and does not read the board.

### Added

- **The board as status.** The project's board holds the status of every card: the map, each child ticket, each role task and each frontier ticket. `Factory status` has six values: `Backlog`, `Ready`, `Running`, `Waiting on you`, `Blocked` and `Done`. Two single-select fields are added: `Kind` (`map`, `slice`, `role task`, `frontier ticket`) and `Role` (set only on a role task). Five text fields hold the numbers: `Tokens`, `Minutes`, `Hours`, `Rework rounds` and `Person touches`.
- **Two views.** `Needs you` lists the cards that wait on the person. `History` lists the closed slices and role tasks, newest first. The filter tokens are `factory-status:"Waiting on you"` and `is:closed kind:slice,"role task"`. The script cannot create either view with its filter, so in 2.0.0 both are built by hand from the instructions it prints (see *Unverified*, item 2).
- **A waiting card says what to do.** Before a card goes to `Waiting on you`, the lead posts a needs-you comment: its cause, the ask, the options, and what happens after the answer.
- **Role tasks as sub-issues.** Each spawn of a role on an item is one sub-issue of its slice. The brief is its body and the result is its closing comment; a result longer than one comment is split into parts. Findings go back to a role as a new rework sub-issue, and earlier role tasks stay closed and unedited.
- **The ledger.** The lead's working record of an item is one comment on the slice ticket, holding the Tasks, Waits and Person's touches tables. It replaces the tables the 1.x lead state held.
- **Parallel slices.** Slices run at the same time, up to `parallel-limit` (default `2`), when their path lists do not overlap. Each contract names its paths in a `Paths:` block; a slice's list is the union of its contracts' blocks. A path that overlaps another slice's list or its `shared:` entry keeps the slice waiting.
- **The `factory-state` line.** Line 1 of `docs/agents/factory.md` reads `factory-state: 2`. `/factory:run` refuses a project without it.
- **Four scripts.** `board.sh` (setup, the three-phase migration, the views, `finish`), `paths.sh` (path lists and the overlap rule), `factory-config.sh` (the `factory-state` and `parallel-limit` lines) and `post-text.sh` (the scan of text before it is posted, and the rendering, elision and splitting of long comments).
- **The migration.** `/factory:setup-factory-skill` migrates a 1.x project. It writes a snapshot of every item and field value under the machine's state folder, outside the repository, before any change. It then adds the new options, re-sets the items, and drops the old options only when no item holds one.

### Changed

- **Status moves to the board.** The lead state no longer holds a status. The 1.x values `Designed`, `In progress`, `In review` and `Ready to deploy` are replaced by the six values above. The migration maps Designed to Ready, In progress and In review to Running, and Ready to deploy to Waiting on you; Backlog, Ready and Done are unchanged. **In progress and In review both become Running, so the old distinction survives only in the snapshot.**
- **Removed from the standard.** The `## Stage log`, `## Waits` and `## Person's touches` sections of the lead state (their data is in the ledger and the sub-issues); the lead state's `Status:` line; the brief and feedback files `NN-brief-<role>.md` and `NN-feedback-<role>.md`; and the one-item-at-a-time rule, which the limit replaces.
- **The hansei record stays at schema v5.** Its header key `stage-log cross-check` keeps its 1.x name and checks the Tasks table of the ledger. The seven measures keep their keys, order and grammar; their sources now read the ledger and the sub-issues. A frontier round has no ledger, so its role tasks read `not captured (frontier round keeps no ledger)` in `Tokens` and `Minutes`.
- **Readers re-pointed.** Every reader of a 1.x table now reads the ledger or the sub-issues. The gemba sample counts the ledger's Tasks table in place of the stage log; the walk, its line, the baseline and the A3 keep their 1.3.0 grammar.
- **Files.** Standard work under `plugins/factory/`: `skills/run/SKILL.md`, `references/protocol.md`, `references/hansei.md`, the seven `agents/*.md` and the setup skill. Tooling: the four scripts above. `plugins/factory/.claude-plugin/plugin.json` is at `2.0.0`.
- **Bump.** `scripts/check-bump.sh` is unchanged. It passes `1.3.0 -> 2.0.0` (`pass: minor bump needed, 1.3.0 -> 2.0.0`). The script's word "minor" is a floor; the major level is the architect's decision, because no path pattern can tell a breaking change.
- **Wayfinding.** The run text says that where an installed older wayfinding text describes slices running one at a time, the run's rule governs.

### Unverified

Offline checks, replays and reviews cover the text of this release. **In a live session, none was exercised.** On a live Project nothing was written. The migration was tried once on a scratch Project on 2026-11-08, on the real GitHub API; the scratch Project was deleted afterwards, and the outcome is under item 2 and in the runbook. The following is named here as unverified:

1. **Limits and result size under real load.** The usage-limit gate (`N = 1` after a limit is hit), the cut of a long result, and the limits the tracker sets.
2. **Anything needing a live Project.** Found in the scratch try: `createProjectV2View` takes no `filter` on create. So the single create call always fails, and `board.sh apply` always ends with exit 10 and prints the hand-build instructions for both views (`Needs you`: table layout, filter `factory-status:"Waiting on you"`; `History`: table layout, filter `is:closed kind:slice,"role task"`). The fallback works. A create-then-update path (`updateProjectV2View` with the filter) was checked by hand and the filter reads back; it is a candidate for a later release and is **not** in 2.0.0. Still unproven: that the views filter correctly in the UI with the `factory-status:` token (only the stored text was read back), and the fields shown and their order. A real restore from the snapshot is not rehearsed.
3. **Whether the board alone lets the person tell what to do next.** The needs-you comment and its card, in the first real run.
4. **Parallel running.** Path lists, the off-list catch, merge conflicts and the resurvey pause.
5. **Hansei numbers across a real run**, including `Tokens` per role task and the frontier-round fields that read `not captured`.
6. **Migrating a project other than agent-plugins.**
7. **A live role following the brief check.** The role-side check of a brief's author and marker, and of the path list, is an instruction to the role: its text is pinned and its logic replayed on fixtures.
8. **jq 1.6 and mawk.** Not tried. The suite runs on jq 1.8.1 and bash 3.2.57 (the macOS shell); the QA verdict also records bash 5.
9. **Accepted limits (security review).** The scan finds home paths and the listed token shapes, but not instruction-like text or an unlisted secret. Anyone with write access to the repository can edit a sub-issue body; the lead's own-login filter narrows this and does not remove it.

**Verified once on a scratch Project (2026-11-08):** `updateProjectV2Field` keeps the option ids through the migration, and the shape of `gh project item-list` that `board.sh` reads matches the one it expects. These are no longer on the unverified list.

**Migration try, 2026-11-08 (scratch Project, deleted afterwards).** `board.sh plan` read the board: seven options, 8 items to change and 4 staying. `apply --yes` moved the 8 items by the mapping and left the 4; every `Priority` value was identical before and after; the four old options were dropped last; the `Kind` and `Role` fields were created; the snapshot was written outside the repository with mode 600. `finish --views-confirmed` refused while a view was missing, and wrote `factory-state: 2`, the new option ids and the 2.0.0 operations section into scratch copies of the two docs; a second run gave the same result, and `plan` then read `already migrated`. A failed try would have been an andon, not a line here; it did not fail.

## factory 1.3.0 (#60)

Release: `1.3.0`, the gemba sample. At each item's close the Lead walks one stage of the item, chosen by a counted rule. It reads what that agent actually did, in its transcript or, where no transcript can be read, in its commits and result file, and compares it with the brief and with the stage-log row. The hansei record then carries one line, `gemba`, that says which stage was walked, what the walk found, and whether it changes anything. A finding is a question about the process, and it goes to a 5 Whys; it is never a verdict on a person, a role or a model. A walk that could not be done reads `not captured (<reason>)`, never `found nothing` and never `0`. The version lives in `plugins/factory/.claude-plugin/plugin.json` only. Tag: `factory-v1.3.0`, created by hand by the Lead on the merge commit at merge. This item ran on the frozen install `9147301f75c3`, whose text has neither the walk nor a tag step, so the tag is made by hand, as for 1.1.0 and 1.2.0.

Slice [#60](https://github.com/WimSuenens/agent-plugins/issues/60), map [#34](https://github.com/WimSuenens/agent-plugins/issues/34). Requirement [60-gemba-sample](docs/requirements/60-gemba-sample.md). Decisions: [ADR 0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md), [ADR 0012](docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md) and [ADR 0013](docs/adr/0013-factory-items-merge-with-their-history-and-work-files-carry-no-home-paths.md), unchanged; no new ADR. Contracts: [60-gemba-sample](contracts/60-gemba-sample.md), [60-gemba-walk](contracts/60-gemba-walk.md), [60-gemba-line](contracts/60-gemba-line.md) and [60-standard-changes](contracts/60-standard-changes.md). The hansei record is at schema v5, and v3 and v4 records are still read. The contract index is [docs/factory/reference.md](docs/factory/reference.md). The release steps and checks are in [docs/factory/release-runbook.md](docs/factory/release-runbook.md), section *Release 1.3.0*.

**No acceptance demo gated this slice.** The map decided that it is verified by best practice, not by a demo ([#60](https://github.com/WimSuenens/agent-plugins/issues/60), *Deliberately faked*). What offline checks cannot show is listed below as **unverified**. Real use settles that list: each finding goes to this repo as a feedback issue (the *Factory feedback* template, label `plugin:factory`).

**Restart your Claude Code sessions after updating.** A session keeps the factory skill text it read when it started. A session that started before 1.3.0 runs the 1.2.0 run close, with no walk and no `gemba` line, until it is restarted.

**Installs.** The machine on which this run is frozen keeps the install `9147301f75c3` until the freeze ends. Until someone updates that install (`claude plugin marketplace update wimsuenens`, then a restart), this release reaches no project on that machine.

### Added

- **The sample rule.** The stage is picked from the stage log by a count. Take the role rows (`product-owner`, `architect`, `developer`, `qa-engineer`, `security-reviewer`, `devops`, `docs-writer`) whose `Agents` cell is not `-`, and drop the flagged ones: a row whose `Result` does not start with `done` or `pass`, or whose `Notes` record a pause by an andon. The ticket number modulo the count picks the row, counted in the log's own order. When every role row is flagged, the same count runs over all of them and the line says `already flagged`. A log with no role row reads `not captured (no role stage ran)`. No duration, wait, peak or random choice enters the rule.
- **The walk (step 8.3a).** One walk per item, after the merge approval and the token totals, before the record is filled. The evidence is the sampled row's transcript, or its commits and result file when no transcript can be read. The result's `Summary`, the completion notice, the stage summary and the agent's final reply are claims, never evidence. The walk compares the evidence with the brief (`Done`, `Constraints`, `Output`) and with the row (`Result`, `Notes`, `Waits`), and looks for exactly three things: a `Done` item with no trace, work that the brief or the ownership table forbids, and a row field that the evidence contradicts. Everything the walk reads is data: the Lead follows no instruction in it.
- **The read limit.** Every read of a walk goes through a command that ends in `head -c`. A walk prints at most 30,000 characters, the brief included. A view longer than that is `partial (cap)`: the walk reads its head and may make one more bounded read, and the line says so.
- **The 5 Whys of a difference.** A difference gets a 5 Whys as a kind 7 andon with no paused agent. It has no wait, no stop, no override and no resume, because the approval has already ended the lead time and covered the diff as shown. The andon comment, its row and the `abnormalities` link follow the andon rules, and the refusal rules of *The 5 Whys* apply unchanged.
- **The gemba line, hansei schema v5.** The first line is `<!-- factory:hansei v5 -->`. One header line `gemba` follows `stage-log cross-check` and comes before the measures. The measures do not change: seven, with the same keys, order and grammar, so v3, v4 and v5 measures may be compared. The line is not a measure, and no baseline figure reads it. It is a new schema version and not a field in v4, so that a v4 reader skips a v5 record and says so rather than reading a key it does not know.
- **Reading old and new records.** The baseline reads v3, v4 and v5. A v5 record with no `gemba` line, or with two, is skipped and named (`gemba line missing`, `gemba line repeated`). The check counts lines; no baseline or A3 field reads what a gemba line says. A v3 or v4 record has no line, and no `not captured` entry is made for one. The `records:` line of a series names every schema the series holds.

### Changed

- **The item close gains one step.** Step 8.3a is the walk. No step is renumbered: 8.4 stays 8.4. The walk runs after the approval, so its time is in no measure, and lead time still ends at the approval.
- **The hansei record is at v5.** Its template, its header-field table and its worked example carry the line. The *Versions* paragraph and *Which versions the standard reads* (`v3, v4 and v5`) say what changed.
- **The baseline.** `references/baseline.md` reads v3, v4 and v5, takes the presence check for the gemba line, and its `records:` line names the schemas of each series (`schema v4 and v5 read together`, `schema v3, v4 and v5 read together`).
- **The files of this release under `plugins/factory/`** are `skills/run/SKILL.md`, `references/hansei.md`, `references/baseline.md` and `.claude-plugin/plugin.json`. No agent, script, hook or new file changed. The bounded read is text, so no script was added.

### Unverified

Offline checks, replays and reviews cover the text of this release. They cannot show the following, so they are named here as unverified:

1. **The sample rule under real load.** Whether the stages it picks teach the Lead anything, judged by the share of walks that find a `difference` against those that find `nothing`, over items.
2. **The walk's cost in a long item.** Whether the walk stays within its cap, and whether its cost in the Lead's context is worth the line, with a large transcript.
3. **A real transcript read in a project's own checkout.** The bounded read has been run on transcripts of this machine and on generated ones. A project's own checkout has not been read, and the fallback to commits and result file is tested offline only.
4. **How often a walk finds a difference.** Not measured yet. The line is the only record.
5. **The 5 Whys of a real gemba finding.** Whether a real chain ends in a process item without the Lead's correction.
6. **A fresh person or agent applying the rule's text.** Two programmatic readers agree on the fixtures. No person and no language-model reader has applied the text.
7. **A live close at step 8.3a.** The order of the steps, the kind 7 andon after the approval, its `Abnormalities` row and the lead-state commit were read from the text and replayed on arithmetic. No live close has run them.
8. **The guessed numbers.** The 30,000-character cap, the 300- and 200-character cuts of the view and the 1,500-character cut of the final reply are guesses. Feedback will tune them.
9. **The first baseline that holds mixed v4 and v5 records.** Neither the `records:` line of such a series nor a real series 1.3 has been read.
10. **The Lead obeying the data rule and the gate paragraph** against a hostile transcript (one whose tool results or final reply tell the Lead to do something else), in a live session.
11. **The jq filter beyond one local transcript.** The view has been run on one transcript of this machine and on generated transcripts.
12. **SIGPIPE behaviour.** Whether `head -c` closing the pipe ends a `jq` read cleanly was not run.

### Known limits

- **The extra read's pattern (security N2, low, accepted for this release).** The one extra read is a `grep -n` over the view, and its pattern can come from a `Done` item of the brief. A pattern that begins with `-` would be read as an option, and a regular expression can be slow. The read stays under `head -c`, and the line still reads `partial (cap)`.
- **The walk cannot stop the merge.** It runs after the approval. A difference about a gating stage (QA or security did not run, or a verdict was not what its result said) is told to the person before the merge, and the merge question is asked again. Any other difference goes into the record and its 5 Whys.
- **This item has no gemba line.** #60 ran on the frozen install `9147301f75c3`, which has no walk. Its close writes no `gemba` line and creates no `Factory baseline` issue. The first item run on 1.3.0 is the first walk.
- **The 29,900-character budget.** A walk reads at most 29,900 characters of evidence and brief together, so that its printed total stays under 30,000. The rest of a long view is not read, and the line says `partial (cap)`. With two transcripts in one row the budget is shared and the first takes it first (QA observation): a second agent may then go unread, and the line says only `partial (cap)`.
- **The rule is text.** The walk is the Lead following the text of `hansei.md` section 6 and step 8.3a. No script runs it, and the suite checks the text and replays the rule on fixtures, not in a live session.
- **Carried from 1.2.0.** The limits listed under 1.2.0 stand: the experiment's settle, the paused-agent check, and the shared identity of the Lead.
- **Post-merge checks, by the Lead.** The tag `factory-v1.3.0` must point at the merge commit on `main`, and this repo must hold no `Factory baseline` issue from this item's work. The release runbook lists the commands.

Verdicts: QA round 3, pass, with the ten criteria covered by offline tests or named above ([reviews/qa-60.md](reviews/qa-60.md)); security round 3, pass with N2 open ([reviews/security-60.md](reviews/security-60.md)).

## factory 1.2.0 (#57)

Release: `1.2.0`, the per-run A3 and the Factory baseline. Each project gets one `Factory baseline` issue that says what normal looks like for the factory release it runs, and each run ends with one A3: one problem, the 5 Whys behind it, at most one countermeasure tried as a local override, its before and after against that baseline, and what is still uncertain. The run's close is one step 9, in one order. The version lives in `plugins/factory/.claude-plugin/plugin.json` only. Tag: `factory-v1.2.0`, created by hand by the Lead on the merge commit at merge. This run is frozen on install `9147301f75c3`, whose text has no tag step, as for 1.0.0 and 1.1.0.

Slice [#57](https://github.com/WimSuenens/agent-plugins/issues/57), map [#34](https://github.com/WimSuenens/agent-plugins/issues/34). Requirement [57-per-run-a3-and-baseline](docs/requirements/57-per-run-a3-and-baseline.md). Decisions: [ADR 0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md), [ADR 0012](docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md) and [ADR 0013](docs/adr/0013-factory-items-merge-with-their-history-and-work-files-carry-no-home-paths.md), unchanged; no new ADR. Contracts: [57-baseline](contracts/57-baseline.md), [57-a3](contracts/57-a3.md), [57-records-and-overrides](contracts/57-records-and-overrides.md), [57-run-close](contracts/57-run-close.md) and [57-standard-changes](contracts/57-standard-changes.md). The hansei record is at schema v4, and v3 records are still read. The contract index is [docs/factory/reference.md](docs/factory/reference.md).

**Restart your Claude Code sessions after updating.** A session keeps the factory skill text it read when it started. A session that started before 1.2.0 still runs the 1.1.0 run close until it is restarted: the baseline and the A3 steps appear only in sessions started after the update.

**Installs.** The machine on which this run is frozen keeps the install `9147301f75c3` until the freeze ends. Until someone updates that install (`claude plugin marketplace update wimsuenens`, then a restart), this release reaches no project on that machine.

### Added

- **The Factory baseline.** One issue per project, in the project's own tracker, titled exactly `Factory baseline`, authored by the Lead's own `gh` user, whose body starts with `<!-- factory:baseline v1 -->`. The Lead finds it at run start and at each item start, by title, author and marker in any state. It creates the issue when none exists, and pins it when the tracker allows; a failed pin never leads to a second issue. A failed lookup changes nothing. An exact-title issue without the marker is left alone and the person is asked. Its body has a block for the current series (the release the session runs), history for each earlier series, labelled with the date it was replaced, a calibration list with no figures, the skipped and excluded records by name, and notes for dropped overrides. Nothing is stored: every figure is recomputed from the records the issue names.
- **Figures that never show `0`.** Each figure is the median of the items that captured it, shown with `k of n`. A value that no item captured reads `not captured (<reason>)`. A `n/a (did not run)` is counted beside it, never as zero. There is no mean and no sum of captured values. Lead time is read in its parts, and the section says that the medians of the parts need not add up.
- **Series and sections.** Records are grouped by the release's `X.Y`, read from the `plugin:` line of a `series: release` record. A patch or a tooling-only change starts no new series. A difference in `standard` under one `X.Y` is excluded and named; the forgotten bump is an andon of kind 6. Calibration records (`series: calibration (pre-baseline)`) enter no series and no figure. An item with an override applied partway through is counted in no section.
- **The per-run A3.** One comment on the run's map issue, its first line `<!-- factory:a3 v1 -->`, with a fixed set of field lines in one order: `run`, `series and release`, `problem`, `evidence`, the `5 whys` block, `process item to change`, `countermeasure`, `measure targeted`, `before`, `after`, `change`, `items counted`, `still uncertain`, `other problems seen`, `other overrides`, `standard changes proposed`, `baseline` and `answer`. The problem is the process item that the most items' andons name; with no andon, the measure furthest above its reference in the baseline. It is posted once, at run close. A run that closed no item writes none. A run the person stops after an item has closed gets one, marked `run stopped`.
- **One experiment per run.** The run's countermeasure is an override that names one measure from a short table, has a closed item to measure against, addresses the run's problem, and is checked against the fence before anything is written. Any other override of the run is listed and reads `before/after: not measured (not this run's experiment)`. A countermeasure that needs a plugin text change writes no override: the A3 says `none (needs a plugin change)`.
- **Before, during and after, from the records.** A before-item closed before the override started, in the same series and with the same overrides in force. A during-item, one in flight when it started, counts in neither reading. An after-item is in the run's list with the override in force for the whole item. A reading that cannot be compared reads `not comparable (<why>)`, for example when the release moved between the two sides or another override was in force on one side only. Nothing is shown as a difference between readings that are not comparable.
- **Settle answers with the numbers.** At run close each override gets `keep`, `promote` or `drop`, and the experiment's line shows its before and after. `keep` and `promote` make the override the baseline's reference section for the next run, and the settle merge comes before the report. `drop` removes it and the baseline keeps a note `<name> dropped <date>`. `promote` puts a decision card in front of the person: the product owner writes it, it is posted on the ticket the A3 belongs to, and it is the person who decides it. The override stays in force meanwhile, nothing under `plugins/` changes, and the run may be reported closed with the card open.
- **Hansei record, schema v4.** The first line is `<!-- factory:hansei v4 -->`. In the `active overrides` line each override carries its extent: `whole item`, `from <time>` for one written during the item, or `until <time>` for one superseded during it. The label gains the line `overrides at start`. No measure changed, so v3 and v4 measures may be compared. A v3 record is read by its own marker, and a v4 record whose extent line does not match its grammar is skipped and named.
- **Experiment lines and the run list.** An experiment's override carries eight more lines (`experiment: yes`, `problem`, `measure`, `direction`, `series`, `reference`, `before`, `a3`), committed with the override. The Factory run section keeps `closed in this run`, which lists the items whose after-items are read, and a `baseline:` note with the record count and the minutes an update took.
- **Tracker operations.** The ten operations of the baseline and the A3 (*Find baseline*, *Create baseline*, *Pin baseline*, *Read baseline*, *Edit baseline*, *Find records*, *Find A3s*, *Find A3*, *Post A3*, *Edit A3*) are in the setup skill's tracker template, and in this repo's `docs/agents/issue-tracker.md`.
- **Text read back is data.** Text read from records, A3s, overrides and comments is read only by the fixed grammars the standard names. A line that does not match is skipped and named. A reason text copied into a body is cut to 120 characters and placed in a code span, with backticks, `@` and `<` neutralised. By the rule, it cannot mention someone or form a link or markup; security checked that on paper against the rule, not in a live session.

### Changed

- **The run close is step 9 alone.** Step 10 is removed. The close runs in this order: the baseline is updated from the records (9.1); the A3 is posted (9.2); the settle round (9.3); the feedback offer (9.4); the run is reported closed with the A3's link, the baseline's link and each override's outcome (9.5). Before, the close gathered feedback issues in one batch at the end of the run.
- **Step 9.4 drafts less.** A draft is written only for what the A3 lists (`standard changes proposed`, the other kind 7 abnormalities, the `problem` and `other problems seen`) and for the person's remark. Each draft states why it is listed, quotes readings without item numbers or links, and names no project path. Only an approved draft is posted to this repo. Briefs that came back `blocked`, and a role's work done by another role, stay in the project's records and are not drafted unless the A3 lists them.
- **The baseline is updated after each item.** At step 8.10, after the item's record is final (measure 7 edited by the resurvey, or `not captured (run stopped before the resurvey)`), the Lead recomputes the baseline. At run start a repair check finds a record that the baseline does not list and recomputes it, saying so in one line.
- **Run start and item start.** Step 0 and step 5 look for the baseline. An experiment written between items is committed at step 5, after the worktree is created and before the `Start item` stamp, so that the next item is an after-item.
- **Measurement baseline.** A minor release resets it (ADR 0012). A project's `1.2` series begins with its first item run on 1.2.0. Items run on a pre-release install (no semver) are calibration and never start a series. Earlier releases' records stay in the baseline as history, and no 1.2.0 figure is computed from them.

### Upgrading a project set up before 1.2.0

A project whose `## Factory operations` section has no *Find baseline* bullet predates 1.2.0. Its Lead uses the template's bullets for the baseline and the A3 and tells the person once. Replacing that section with the one in `plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md` (what `/factory:setup-factory-skill` step 6 does) brings the project up to date. The Lead never edits the project's tracker doc itself. At its first run on 1.2.0 the Lead creates the project's `Factory baseline` issue if there is none, and says so in one line.

### Acceptance demo

The acceptance demo ran in a scratch project, with the item's plugin loaded by `claude --plugin-dir` from the item's worktree, and the install left frozen. The person typed every seed. The outcomes, as recorded on the slice ticket:

- The baseline issue appeared at run start, with the marker on its first line, the current 1.2 block reading `not captured`, and the older release kept as history: pass.
- The run close posted one A3 with one problem, no experiment, and `answer: none (no override to settle)`: pass.
- One issue reached this repo, approved by hand, with no project data: pass. The A3, the baseline and the andon comments stayed in the scratch project.
- The plugin worktree stayed clean through the demo: first half of AC-30 pass.

Not exercised, as the demo's stops ended in `none (needs a plugin change)` and no override existed to measure or settle: the before and after readings of an experiment, the `keep`, `promote` and `drop` answers on a real override, and the second half of AC-30.

### Known limitations at release

From the verdicts on #57 (QA [reviews/qa-57.md](reviews/qa-57.md), round 3 pass; security [reviews/security-57.md](reviews/security-57.md), round 3 pass with two info items) and from the acceptance demo above.

- **Not yet exercised in a session: the experiment and its settle.** No live session has written an experiment, read its before and after, or answered `keep`, `promote` or `drop` on a real override. The text of step 8.10, step 9.3 and the settle round is checked from its wording and from fixtures. The first run with a real countermeasure is the check.
- **Not yet exercised in a session: a paused agent keeps its context.** The demo's pause hit an agent that had already handed back, and then one that had checked nothing before the person cancelled it. The check of #49 that a resumed agent states its earlier note and runs the shell again is still open.
- **A cancelled agent was refused by the harness, not by the standard.** When the person cancelled an agent from the task list, the Lead tried to resume it. The harness refused, and the Lead had already spawned a replacement that it stopped and then asked the person about. The standard did not prevent the attempt. The refusal and the replacement are the behaviour the standard asks for after the attempt.
- **The Lead's identity is shared with the person.** The baseline, the records and the A3 are found by the Lead's own `gh` user. Where that is the person's account, a comment or issue they write with the marker, or with the title `Factory baseline`, is read as the factory's (the shared-login limit of 1.1.0). A failed `gh api user` lookup reads as "none found" and could create a second baseline (security I1, info). If a project ends up with two, close the newer by hand.
- **A reason text can run past 120 characters.** The text is cut before the characters `@` and `<` are expanded in it, so a cut text can be a few characters longer (security I2, info, cosmetic).
- **The stopped-run path is not recorded as checked.** The demo's close followed the person's stop and posted its A3, but the demo outcome does not record the A3's `run:` line reading `run stopped`.
- **Escaped defects** (measure 4) still read `not captured`.
- **No script was added.** The question whether a change under `hooks/` or `scripts/` resets the baseline is still open on the map. The settled rule is that a tooling-only patch does not reset it (ADR 0012). The tooling fingerprint did not move in this release.
- **The suite failed once.** In one early full run during QA's round 3, a check on an accented file name in `test_andon_kind3_kind4.sh` failed. It passed in fifteen solo runs and in the later full runs, including the one this release was checked with (1436 passed, 0 skipped). The cause is not found (QA observation R3-O3).
- **Run close and install are checked from text.** The item close (step 8) and the run close (step 9) were not run in a live session except as the demo recorded above. The install, its update and the rollback were not run: the machine is frozen.
- **Post-merge checks, by the Lead.** The tag `factory-v1.2.0` must point at the merge commit on `main`, and this repo must hold no `Factory baseline` issue from this item's work. The release runbook lists the commands.
- **Carried from 1.1.0.** These stand: one git identity on the item branch (security S1 of #49), a long path in an andon's `seen` line (N1), the AC-8 wording of the andon contract (QA O1), the Lead's own readings of kind 2 and of the fence questions, and the install that was not exercised.
- **Carried from 1.0.0.** These stand: fingerprints move with any edit, the path rule covers message files only, the merge style keeps the history of `work/`, worktree location, the setup's labels, unreadable transcripts, and step 6.1 of the item close is not chained (security I6).

## factory 1.1.0 (#49)

Release: `1.1.0`, the andon: stop the line on an abnormality, with a local countermeasure written as an override in the project's own `docs/agents/factory.md`. The version lives in `plugins/factory/.claude-plugin/plugin.json` only. Tag: `factory-v1.1.0`, created by hand by the Lead on the merge commit at merge. This run is frozen on install `9147301f75c3`, whose text has no tag step, as for 1.0.0.

Slice [#49](https://github.com/WimSuenens/agent-plugins/issues/49), map [#34](https://github.com/WimSuenens/agent-plugins/issues/34). Requirement [49-andon](docs/requirements/49-andon.md). Decisions: [ADR 0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md) (the fence and the expiry, which this release implements), [ADR 0012](docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md) (releases and the baseline) and [ADR 0013](docs/adr/0013-factory-items-merge-with-their-history-and-work-files-carry-no-home-paths.md) (merge style and the path rule), unchanged; no new ADR. Contracts: [49-abnormality-list](contracts/49-abnormality-list.md), [49-andon-process](contracts/49-andon-process.md), [49-overrides](contracts/49-overrides.md), [49-records](contracts/49-records.md) and [49-standard-changes](contracts/49-standard-changes.md). The hansei record is at schema v3.

**Restart your Claude Code sessions after updating.** A session keeps the factory skill text it read when it started. A session that started before 1.1.0 still runs the 1.0.0 run skill until it is restarted. After an install, an update or a change to `plugins/factory/`, start a new session before running an item.

### Added

- **The andon.** Seven abnormality kinds, one list read by every role and the Lead: 1 `blocked-input`, 2 `same-finding-twice`, 3 `role-outside-role`, 4 `slow-stage`, 5 `fence-crossing`, 6 `version-drift`, 7 `other` (a free-form kind for an event that fits none of kinds 1 to 6; its andon says why no listed kind fits). A role raises one with an `Abnormality:` line in its result, directly after `Status:`. The Lead reads it when the role hands back, at the latest; it starts the andon before it briefs anything that depends on the affected work, and it does not accept the result as `done` until the andon has run.
- **Pause, 5 Whys, resume.** The Lead stops the affected running agent with `TaskStop` (an agent that has already handed back is not stopped), writes a 5 Whys chain of at most five whys, decides the countermeasure inside the fence, and resumes the same agent with `SendMessage`. The pause is its own wait kind, `andon`. When the person has cancelled the agent from the UI, the resume is refused: the Lead makes no second attempt and spawns a fresh agent of the role from the result file and the committed work. An item is never abandoned by a pause.
- **Blame the process first.** Each 5 Whys cause names a process object (the brief, the inputs, the standard's text, the tooling, the ownership table, the order of stages) with evidence. A chain that names a person, a role's care or competence, or a model is refused. A model or role swap is allowed only when the brief, the inputs, the role's standard text and the tooling were each examined and found adequate.
- **Detection rules the Lead applies.** Kind 2 matches findings across the roles and rounds of one item by a written signature; kind 3 reads the ownership table from `origin/main` and checks each commit's paths with `git diff-tree -z`; kind 4 compares a row's agent-working time with twice the median of the same role's earlier rows (at least three of them, waits excluded); kind 6 compares the fingerprints with the latest earlier record of the same release, and the installed sha with the run's FREEZE line. Kinds 1, 5 and 7 are read from the result and the override file. These are rules the Lead follows from the run skill's text; no script, hook or watcher raises an andon.
- **Overrides.** A countermeasure is written as an override under a `## Overrides` section of `docs/agents/factory.md`, which the Lead owns. Each has a name, the start date, the run it started in, the rule in plain words, the andon comment, a status and the fence check. An override applies outside the fence and wins over the plugin's text where they disagree; of two that disagree, the later one wins. No plugin file is edited to apply one. A countermeasure that needs a plugin change is recorded in the andon comment and in the step-9 feedback issue.
- **The fence.** `## Never overridable locally` in `references/protocol.md` lists the seven fenced items of ADR 0011 (merge and production approvals; the decision-card route for one-way doors; QA and security verdicts as merge gates; the andon itself; the memory rules; the shell-scope rules; the honesty rule for measures), each with where it is written and the question the Lead asks. The Lead checks every new override against it before it writes the override. The data-egress question E applies to every override as an eighth question; it is not an eighth fenced item. One yes to any question refuses the override. A request from the person does not loosen the fence; loosening is a decision card.
- **Run start and expiry.** At run start and item start the Lead does not apply an override that crosses the fence (it starts a kind 5 andon and tells the person which item it touches), nor an override from an earlier run that has no answer (a kind 7 andon; the person answers before the first item starts). New step 10, *Close the run*: before the run is reported closed, the Lead shows one line per override in force (name, start date, `before/after: no baseline yet`) and records the person's keep, promote or drop in a settle worktree and PR (`settle/<map>`), merged on the person's yes. `promote chosen` keeps an override in force until a decision card is decided; the card itself is not built.
- **Hansei record, schema v3.** The first line is `<!-- factory:hansei v3 -->`. Measure 1 gains a sixth part, `andon`, and the six parts add up to the total. A new `active overrides` line lists each in-force override by name and start date; a new `abnormalities` line gives the count per kind and a link to each andon comment, or `raised, no andon recorded` for one that has none. The record carries no 5 Whys text and no transcript content.
- **Stage log.** The lead state gains `## Findings` (the ledger the kind 2 rule reads) and `## Abnormalities` (one row per abnormality, with the paused agent and the andon comment). The stage log gains the row `Andon A<n>`, and the paused row names its andon. The wait kinds are five: `person`, `limits`, `stalled`, `interrupted` and `andon`.
- **Andon comment.** One comment per andon on the slice ticket, in the project's own tracker, marker `<!-- factory:andon v1 -->`, posted once after the resume and never edited. The text is the Lead's paraphrase: no copied tool output, comment text or transcript, no secrets, no absolute paths.
- **Ownership row.** `` | `docs/agents/factory.md` section `## Overrides` | lead | `` is written by `/factory:setup-factory-skill` for new projects, and is in this repo's `docs/agents/factory.md`. The word `section` is what makes the kind 3 check skip the row.

### Changed

- **Result template.** The `Abnormality:` line is optional; an absent line reads `none`, so results from earlier releases stay valid. A `blocked` result whose `Missing` input is not in the role's **Inputs needed** is kind 1.
- **Run skill.** Run-start checks at step 0, item-start checks at step 5 (kinds 5 and 6; each in-force override's rule is shown in the stage summary), per-result checks at step 6, a new `## Andon` section after `## Interruptions`, step 9 also lists each kind 7 abnormality and each plugin change an andon proposed, and step 10 is new. The existing step numbers do not move.
- **Hansei template.** Schema v3 replaces v2 in `references/hansei.md`; a v2 record is still read by its own marker. Measure 1 of a v2 record and of a v3 record are not compared for an item that had an andon.
- **Measurement baseline.** A minor release resets the baseline (ADR 0012, point 3). Records from 1.0.0 stay as the history of that standard and are not compared with 1.1.0 records.
- **The word "override".** `## Role models` rows in `docs/agents/factory.md` still override a role's model, as before. The new `## Overrides` section is a different thing: a local countermeasure.

### Upgrading a project set up before 1.1.0

A project whose `docs/agents/factory.md` has no `## Overrides` row predates 1.1.0. Its Lead adds the row, and the section with its first override, and tells the person once in the stage summary. Nothing else changes in that project's files.

### Known limitations at release

From the verdicts on #49 (QA [reviews/qa-49.md](reviews/qa-49.md), security [reviews/security-49.md](reviews/security-49.md)). The item itself is calibration (pre-baseline) on the frozen install. No model has run the new standard yet, and the suite runs no Lead session.

- **Human-only checks are open.** AC-7, AC-9, AC-10, AC-11, AC-14, AC-20, AC-25 and AC-28 are judged by the person in a real session that loads the new standard with `claude --plugin-dir`. Two live checks are added: that a live Lead paraphrases each in-force override into its briefs and its andon comment, and that the FREEZE check's `gh api graphql` read of the map body's last editor returns a value on a real map (otherwise the Lead writes `not captured`).
- **The Lead's judgments are checked from the text.** The kind 2 "same condition" call, the substitution test on each 5 Whys cause and the fence questions are the Lead's reading of the text. The kind 2 rule replayed on #39's findings flags all five of its abnormalities and none of eight control pairs; QA filled the signatures from the texts alone.
- **One git identity on the item branch (security S1, residual, low).** All commits of `item/49` carry one identity, so the author test of rule 5.6 cannot separate the roles. A commit with a forged `#<id> lead:` subject passes the subject test. The Lead says so in the stage summary and shows each in-force override's rule to the person before the first brief. An override that passes the fence and is harmful is shown, not stopped.
- **A long path in `seen` (security N1, low).** A path in an andon's `seen` line that is long, or reads as a sentence, can be pasted into the comment. Fix when that line is next touched: give such a path as its sha and "path escaped" only.
- **Shared GitHub login (security N2, low).** The FREEZE check compares logins. When the person and the Lead share one account, an edit by the person counts as the Lead's.
- **AC-8 wording (QA O1).** The paused agent's last `Next:` line is saved in the item's committed andon draft file. The agent id and the times are in the `## Abnormalities` table and the `Andon A<n>` row; the `Next:` line is not copied into the table.
- **Close steps not run in a session.** Step 8 (the close, with the AC-18 check left open from 1.0.0) and step 10 (the close of the run) are checked from their text, not in a live session.
- **Install not exercised.** Install and update were not run on the frozen machine for 1.1.0, as for 1.0.0; the install path is the one 1.0.0 documents.
- **Carried from 1.0.0.** Limitations of 1.0.0 that no verdict on #49 closes stay open, as listed under 1.0.0: escaped defects read `not captured`; fingerprints move with any edit; the path rule covers message files only; the merge style keeps the history of `work/`; worktree location; the setup's labels; unreadable transcripts; the close step's 6.1 is not chained (security I6).

## factory 1.0.0 (#39)

Release: `1.0.0`, the first semver for the factory. Tag: `factory-v1.0.0`, created by the Lead on the merge commit at merge (the release date is the merge date). The version lives in `plugins/factory/.claude-plugin/plugin.json` only; the factory's entry in `.claude-plugin/marketplace.json` has none.

Slice [#39](https://github.com/WimSuenens/agent-plugins/issues/39), map [#34](https://github.com/WimSuenens/agent-plugins/issues/34). Decisions: [ADR 0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md) (local countermeasures, the wide fence), [ADR 0012](docs/adr/0012-factory-releases-carry-a-semver-and-this-run-is-calibration.md) (releases, fingerprint, calibration) and [ADR 0013](docs/adr/0013-factory-items-merge-with-their-history-and-work-files-carry-no-home-paths.md) (merge style and the path rule). The hansei record is at schema v2. Contracts: [39-hansei-record](contracts/39-hansei-record.md), [39-stage-log](contracts/39-stage-log.md), [39-plugin-scripts](contracts/39-plugin-scripts.md) and [39-standard-changes](contracts/39-standard-changes.md).

**Restart your Claude Code sessions after updating.** A session keeps the factory skill text it read when it started, even when the plugin is loaded with `--plugin-dir`. A session that started before the update kept the pre-1.0.0 run skill until it was restarted. After an install, an update or a change to `plugins/factory/`, start a new session before running an item.

### Added

- **Hansei record, schema v2.** At the person's merge approval the Lead posts one comment on the slice ticket, in the project's own tracker. Its first line is the marker `<!-- factory:hansei v2 -->`. It carries the release, the two fingerprints, the dependency versions as context, the active overrides (`none` for now), a stage-log cross-check, and seven measures in a fixed order:
  1. **lead time**, split into five parts that add up to the total: agent working, waiting for the person, waiting on limits, stalled, and interrupted;
  2. **first-pass yield** per stage (QA, security, acceptance demo); a first pass with findings below minor reads `pass first time (<n> low)`;
  3. **rework**: the feedback briefs each role received, and the two-way decisions overturned;
  4. **escaped defects**: `not captured` in this release;
  5. **tokens** per role, the Lead first;
  6. **the person's touches**;
  7. **doors**: confirmed or contradicted per Under test line, filled by editing the same comment after the resurvey.

  Schema: [contracts/39-hansei-record.md](contracts/39-hansei-record.md). A schema v1 record (the acceptance demo's, from a pre-release build) is not comparable with a v2 record: their measures 1 and 2 mean different things.
- **Four wait kinds.** The stage log's `## Waits` table records every stretch in which an agent or the Lead sat still for a reason other than its own work, as one of four kinds: `person` (the item waits on the person's answer), `limits` (a usage or session limit), `stalled` (no progress while the session stayed up, such as the stream watchdog's `no progress for 600s`), and `interrupted` (the connection or the machine went away, including a machine sleep and an API server error). Each wait names the agent it stopped in an `Agent` column. Overlapping held waits count once, to the first kind in measure 1's order. Schema: [contracts/39-stage-log.md](contracts/39-stage-log.md) §3.
- **Truncated transcripts read `not captured`.** A role's transcript cut by a stall or an interruption lost the request in flight, so its spend is short by an unknown amount. Its spend then reads `not captured (transcript truncated by <kind>)`, never a number. The Lead finds the cut from the logged wait, or from `token-spend.sh --require-end` when no wait was logged.
- **`token-spend.sh --require-end`** (exit 6). With this option the script checks that each transcript ends on a final reply: no `[Request interrupted` entry, and no unanswered tool call at the end. A cut transcript exits 6 and names its file by basename on stderr. The Lead passes it for every role transcript at close, never for its own session. Schema: [contracts/39-plugin-scripts.md](contracts/39-plugin-scripts.md) §3.
- **Done, then stopped.** An agent that stalls or fails after writing a complete `Status: done` result is not resumed, when its commits are on the item branch and its paths are clean. The Lead checks the Done list, accepts the result and logs the wait with its kind. Otherwise the agent is resumed as an ordinary interruption. Schema: [contracts/39-stage-log.md](contracts/39-stage-log.md) §3.
- **Close in two commits.** The Lead commits the lead state (`#<id> lead: close`), then removes `work/<id>/` with `git rm -r` and commits again (`#<id> lead: remove work/`), so the removal never needs `-f`. The record is posted before both commits. Schema: [contracts/39-hansei-record.md](contracts/39-hansei-record.md) §6.
- **Hansei record, honesty rule.** A value that could not be captured reads `not captured (<reason>)`. It is never `0`, never blank, and never dropped. `n/a (did not run)` is allowed only for a stage or role that did not run, in measures 2 and 5.
- **Stage log.** The Lead keeps four sections in `work/<id>/00-lead-state.md` while an item runs: `## Label` (written once at item start), `## Stage log` (one row per stage, UTC times from `date -u`), `## Waits`, and `## Person's touches`. Schema: [contracts/39-stage-log.md](contracts/39-stage-log.md).
- **Stage-log cross-check.** Before posting, the Lead compares each row with the role's commit times on the item branch and with the stage-summary comment times. The largest gap goes into the record.
- **Two fingerprints.** `standard` (sha256 over `skills/run/SKILL.md`, `references/*.md`, `agents/*.md`) and `tooling` (sha256 over `hooks/` and `scripts/`). A change to one of them under the same release means a bump was forgotten. Schema: [contracts/39-plugin-scripts.md](contracts/39-plugin-scripts.md) §1.
- **Four scripts** under `plugins/factory/scripts/`, all bash 3.2 compatible:
  - `fingerprint.sh <plugin root>`: prints the release and both fingerprints. It exits 2 when a file cannot be read, when the version is empty or not a semver, and when the root is not a factory root.
  - `check-bump.sh [<base-ref>]`: the bump check, run from the branch's worktree (default base `origin/main`). It exits 0 when the bump covers the change, 1 when it does not, and 2 when the repository, the base ref or the base version cannot be used. A changed file whose name contains a newline counts as standard work.
  - `token-spend.sh [--since T] [--until T] [--require-end] [--] <transcript.jsonl>...`: sums token spend and reports the peak context from transcripts. It needs `jq`.
  - `cut-offs.sh [--since T] [--until T] [--sleep-log <file> | --sleep-log -] [--] <transcript.jsonl>...`: prints one line per gap in which an agent or the Lead made no progress, with its kind (`limits`, `stalled` or `interrupted`) and its start and end. The Lead takes a wait's start from this output, not from the file's last entry. The `--sleep-log` input is the output of the `pmset` filter in `references/hansei.md`. It needs `jq`.
- **Tracker operations** in the GitHub tracker patch: *Find hansei*, *Post hansei* and *Edit hansei*. They act only in the project's own tracker and never name `--repo`.
- **Release tag** in *Merge PR*: after a merge that changed the version, the Lead tags `factory-v<version>` on the merge commit, when the version is a strict semver and the tag does not exist yet.

### Changed

- **Bump rule.** Every change under `plugins/factory/` needs a version bump in `plugin.json`, checked before a PR opens, before a frontier-round PR opens, and again before a merge:
  - **Minor** or more for standard work (`skills/run/SKILL.md`, `references/*.md`, `agents/*.md`).
  - **Patch** or more for every other path under `plugins/factory/`, including `hooks/`, `scripts/`, `skills/setup-factory-skill/` and the plugin's own `plugin.json`.
  - **Major** when message formats or the protocol break. The check never requires a major; the architect calls it and the developer bumps it when told.
  - The baseline resets on a major or minor release only. A tooling-only patch does not reset it.
- **The Lead's refusal.** When the check fails with exit 1, the Lead does not open or merge the PR. It sends the developer a feedback brief quoting the refusal and logs a `refused` row. Exit 2 goes to the person. Changes outside `plugins/factory/` pass without a bump.
- **Setup skill step 6 writes the new tracker section** into a project's `docs/agents/issue-tracker.md`, replacing the `## Factory operations` section.
- **Merge style and the path rule (ADR 0013).** The merge style is decided: `*Merge PR*` keeps `gh pr merge <branch> --merge`, with its reason (`--merge`, never squash or rebase: the role commits are the evidence the hansei record is re-checked against). Every item's role commits, `work/<id>/` included, stay in main's history, and that is expected. `protocol.md` (*Messages*) now says how paths in a message file are written: relative to the worktree (`plugins/factory/agents/developer.md`), relative to the repo's parent for another worktree (`../wt/<id>`), or with the home directory as `~` (`~/.claude/plugins/cache/...`). An absolute path under the home directory is not written, because `work/` is merged with every commit. The security checklist (*Steps*, step 1) reads an absolute home path in a `work/` commit as a low finding, and `work/` in history as expected. The rule covers `work/<id>/` and `work/frontier-<id>/`; see *Known limitations*.
- **Installs follow versions, not pushes.** The factory now carries a `version`, so an install of it changes only when that string changes (the README's note on `version` describes the cache behaviour; ADR 0012 gives the reason). Pushes that do not bump the version do not reach other projects.

### Upgrading a project set up before 1.0.0

A project whose `## Factory operations` section has no *Post hansei* bullet predates 1.0.0. The Lead then uses the plugin's copy of the section for the item, and tells the person once. To bring the project up to date, replace that section with the one in `plugins/factory/skills/setup-factory-skill/references/issue-tracker-github.factory.md`, which is what `/factory:setup-factory-skill` step 6 does. The Lead never edits the project's tracker doc itself.

### Acceptance demo

The acceptance demo ran in a scratch project, with the item's plugin loaded by `claude --plugin-dir`. Every human-only criterion passed except AC-17, which failed: measure 1 counted stalls and machine sleep as agent work, and a stalled transcript's truncated spend was shown as measured. AC-17 was fixed in schema v2 (feedback issues #44 to #47). QA checked the fix by replaying the demo's own transcripts through the scripts, and accepted AC-17 on that replay, without a demo re-run. The close step's live-session check is listed under *Known limitations*.

### Known limitations at release

From the verdicts on #39 (QA [reviews/qa-39.md](reviews/qa-39.md), security [reviews/security-39.md](reviews/security-39.md)) and from the acceptance demo:

- **Escaped defects** (measure 4) read `not captured` in schema v2. Tracing them back to an item is deferred.
- **Calibration, not baseline.** Items run on the frozen install `9147301f75c3` are recorded as `calibration (pre-baseline)`. Their numbers show what capture costs and are never used as a before. The baseline opens with the first item run on 1.0.0.
- **Fingerprints move with any edit** to the files they cover. A record made before a change keeps the old values, so compare fingerprints only between records that carry them.
- **Path rule covers message files only.** The rule in `protocol.md` applies to `work/<id>/` and `work/frontier-<id>/`. Other committed files (`reviews/`, `contracts/`, `docs/`) are not covered, and the security checklist only scans `work/` (its `git log -S` runs on `work/`). #39's own QA review carried one home path in `reviews/`, which QA removed before the merge (security L13). Widening the rule to every committed file is deferred to a later item.
- **Merge style is decided, and its cost stays.** `--merge` keeps every role commit, with the `work/<id>/` files, in the history of `main` (ADR 0013). Item #39's own history holds one absolute home path, in its QA brief, and one quotation of it in the architect's options; both are accepted and not rewritten. Changing the style later is a one-line template change from the next item, but it does not rewrite main.
- **Worktree location.** Two projects that share one parent folder can collide in `../wt/`. The location is left as it is for now.
- **Setup labels.** The acceptance demo found that the setup did not create every label the stages use: after setup only `wayfinder:slice` existed, and the others were created by hand.
- **Unreadable transcripts.** When a role's transcript cannot be read, its spend reads `not captured`, and a stall or interruption whose start is not in the transcript is marked `~` in the stage log.
- **Close step 6.1 is not chained (security I6, informational, deferred).** The close's guard and step 6.2 run as one shell call that stops at the first failure. Step 6.1 (the commits and the `git add`s) is given as prose commands with no `|| exit 1` after each. A failed `git add` could let the chain go on, and a message file never committed would then be removed by `git clean`. Nothing outside the item's worktree is touched. Widening the chain is deferred ([reviews/security-39.md](reviews/security-39.md)).
- **The close's live-session check is open (AC-18).** The close was checked from its text and from scratch runs of its verbatim commands. The acceptance demo ran on an earlier close text (the close was rewritten in QA's round 5). Whether a live session runs it without a permission prompt, and commits only the `NN-*.md` message files under `work/<id>/`, is still for the person to check.
