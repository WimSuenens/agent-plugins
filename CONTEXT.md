# Context

## Factory

**Integrator** — the factory role that reads the board afresh at each run event and returns a **dispatch plan**: how the tickets bundle into items (by overlap of the Lead's estimated path lists), which items start, in which order, which merges come first, and which pause, each with a reason. It also cuts the release at the run close. It keeps no state and makes no tracker write; the Lead spawns the roles the plan names. See [0112](contracts/112-integrator.md) and [0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md).

**Measurement profile** — the per-project setting `measurement: full | lite` in `docs/agents/factory.md`. Full (the default) is the whole measurement; lite gives a short hansei record and computes cut-offs and token spend only when asked. Baseline and A3 are the same under both.

**Role skip** — the Lead leaving a role out of a trivial slice, with the reason written on the ticket. QA and the runtime proof are never skipped, and no role is skipped for a slice touching contracts, authentication, secrets, a data migration or a one-way door (`scripts/skip.sh check`). The integrator counts skipped roles and compares the rework of skipped and full slices.

**Board snapshot** — the board as a JSON file the Lead gives the integrator at each event; the input of `scripts/integrator.sh plan`.

**Flow measures** — waiting time (a Ready slice since it became ready), lead time (a Done slice from creation to close), batch size (slices started together) and in-flight count (slices Running, Waiting on you or Blocked). Each is a value or "not captured".

**Lead** — the main session running `/factory:run`; it briefs the roles, reads their results, and stands between them and the person.
_Avoid_: orchestrator, coordinator

**Run** — one cycle over a map's standing backlog: intake, maintenance, improvement and slice building all restart; it ends when the backlog is empty, the run budget is reached, or the person stops it, and closes with the improvement record. The map is a long-lived direction and outlives the run. See [0017](docs/adr/0017-a-run-is-a-cycle-over-a-standing-backlog.md).

**Item** — one branch and one PR of a run, holding one or more tickets that the integrator bundled because their path lists overlap. The person sees the tickets; the item is the factory's own unit. See [0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md).
_Avoid_: task, story; slice (outside a map-route run)

**Slice** — a thin cut that `/wayfinding:beachhead` makes from a map; it exists only in a map-route run, where each slice is built as one item. See [0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md).

**Item band** — the band of the flow table for one item, setting its role path and test depth. A **light item** gets developer and QA (plus security or docs only for their areas), has no role-task sub-issues, merges on the gate and keeps the short record. See [0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md).

**Release mode** — the per-project setting `release: per-run | per-item` in `docs/agents/factory.md`, default `per-run`: one release at the run close (also for a stopped run), or one per merged item. An **interim release** is one the Lead cuts during a run, with its reason in the A3. See [0027](docs/adr/0027-a-project-releases-once-per-run-by-default.md).

**Worktree folder** — `.claude/worktrees`, inside the project: every item, frontier-round and settle-round worktree is created there (`<id>`, `frontier-<map>`, `settle-<map>`); the settle-round worktree is also where the run's release is cut (ADR 0027). It is ignored in `.gitignore` and excluded from test, lint and search runs. The path rules, ownership text and clean-up guard name it.
_Avoid_: `../wt`, sibling folder (the location before 2.4.0)

**Frontier round** — the factory work of clearing the map's one-way doors outside any item; it ends in one PR to main carrying its ADRs and glossary changes.

**Role model** — the Claude model a factory role runs on. Its default is the `model:` in the role's agent file; a repo overrides it per role in the `## Role models` table of `docs/agents/factory.md`.

**Local countermeasure** — a change to the factory's standard that holds only in this project (the finding failed the test: would this hold in a project with a different stack, business and person?). The Lead applies it in the project through the role files and it is **kept permanently**: it does not end with the run. Each one leaves an **improvement trace**. Its try-out form, before it has proved itself, is an **override**. See [0011](docs/adr/0011-local-countermeasures-stop-at-a-wide-fence-and-end-with-their-run.md).
_Avoid_: local fix, workaround (a **countermeasure experiment** is how one is measured, not the change itself)

**Override** — a local countermeasure on trial: written in a project's `docs/agents/factory.md` with its start date. It ends at the close of the run it started in unless the person keeps, promotes or drops it there; one that proved itself becomes a role-file improvement and is kept permanently. It never touches the fence.
_Avoid_: patch, exception

**Factory-fundamental** — a finding that would hold in a project with a different stack, business and person. It is drafted as a sanitised proposal (the A3 is its format; no project names, code or business content), shown to the person, and only after their approval submitted as an issue in the marketplace repository, where the decision is taken in a separate session, never in the project.
_Avoid_: global fix, upstream patch

**Improvement trace** — one row in `docs/agents/improvements.md` per project-local improvement: date, name, role, the measure it moves, its reading before, what changed and why. A later cycle reports before and after for it, with `not captured` where the measure was not read.
_Avoid_: changelog (of the project), log

**Plugin domain** — the one sentence in a plugin's manifest (`domain` in `plugin.json`) saying what field of work it is a toolbox for. Plugins are organised by domain, not by role. The factory searches the domains for an existing plugin before it proposes a new one.

**Skill graduation** — a project skill that proved itself in at least two items or two projects and passed the sanitising scan is drafted as a proposal naming the best-matching plugin by its domain (or saying none matches). It is proposed, never published, by the factory: it reaches the marketplace repository only after the person approves, and the decision is taken there in a separate session. A role file may refer to plugin skills optionally; the factory works with none installed. See [119](contracts/119-skill-graduation.md).

**Role file** — a role's project-specific rules, checks and knowledge, at `docs/agents/roles/<role>.md` with its skills folder `docs/agents/skills/<role>/`, under version control. It adds to the standard and never lifts the fence; only its own role reads it. There is still one agent per role.
_Avoid_: role memory (the user-scope store it replaces), second agent

**Fence** — the "Never overridable locally" list in the standard: what no override may touch (approvals, the decision-card route, QA and security gates, the andon, memory and shell-scope rules, the honesty rule for measures); it binds role files as well, and permanently.
_Avoid_: guardrail, allowlist

**Yokoten** — spreading a proven local countermeasure into the plugin for every project; always the person's decision card.
_Avoid_: rollout, promotion (as a noun for the whole act; "promote" is the person's choice at run close that starts it)

**Release** — a factory version with a semver in `plugins/factory/.claude-plugin/plugin.json` and a `factory-v<semver>` tag on its commit; a major release, or the person, starts a new measurement **series**. How often a project releases is its **release mode**.
_Avoid_: build, version (for a commit sha; the sha is the commit, not the release)

**Standard work** — the factory text the Lead and the roles follow: `skills/run/SKILL.md`, `references/*.md`, and `agents/*.md` under the factory plugin root. Any change to it is a minor release.
_Avoid_: the prompts, the plugin (for the whole of `plugins/factory/`)

**Tooling** — the factory's `hooks/` and `scripts/`: code the standard calls, not text it follows. A change to it alone is a patch release.

**Standard fingerprint** — a sha256 over the standard-work files, computed by the Lead at item start and carried on every hansei record; it shows whether two items really ran on the same standard. Its sibling, the **tooling fingerprint**, covers `hooks/` and `scripts/`, so a record shows which of the two changed.
_Avoid_: checksum, hash (without saying which files it covers)

**Hansei record** — the one comment the Lead leaves on an item's slice ticket, in the project's own tracker, at the person's merge approval: a marker with a schema version, the release and both fingerprints, and the seven measures, each with a value or "not captured". Its doors measure is filled in the same comment after the resurvey.
_Avoid_: retro, report, post-mortem

**Overturn** — a rework task undoing a two-way decision that a role listed under `Decisions` in its result. It is counted per decision, and only when the rework task names the decision it undoes; who routed the task (its `Source`) does not make it one. A rework task that passes on a security finding, a contract update or a test task overturns nothing.
_Avoid_: reversal, any `Source: lead` rework

**Stage log** — in factory 1.x, the Lead's timed account of an item in its lead state: one row per stage with UTC start and end, the agents that worked it, waits for the person or on limits, and the person's touches. The hansei record was computed from it, and it went with `work/<id>/` at close. From 2.0.0 its data lives in the **Ledger** and the role-task sub-issues; the name survives only in the hansei header key `stage-log cross-check` and in the 1.x worked examples.
_Avoid_: timeline, audit log

**Baseline** — the reference numbers that later changes are compared with, kept as the project's pinned `Factory baseline` issue: one section per **series**, derived by the Lead from the project's hansei records and recomputed, never edited by hand. Each figure is the median of the items that captured it, shown with how many that was; it opens with the first item of a new series. Honesty rule: a value that was not captured reads `not captured`, never `0`, and is never averaged away.
_Avoid_: benchmark, before (for numbers that were never meant as one)

**Calibration** — the measurements of a run that are recorded with full labels but never used as a baseline, such as a run frozen on a pre-release install; they show what the numbers look like and what capturing them costs.
_Avoid_: pilot, dry run, baseline

**Series** — the items measured together, named `X.Y` after the release it opened with; it runs on across minor and patch releases and ends only at a major release or when the person starts a new one, so a plugin change can be measured before and after within it ([0030](docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md)). It is taken from a hansei record whose `series:` reads `release`; and a record from a pre-release install belongs to none. Honesty rule: a record that cannot be placed is listed as skipped or excluded with its reason, never counted.
_Avoid_: version (for the whole semver), baseline (a series is what a baseline is made of)

**A3** — the one comment a run ends with, on the run's map issue: the one problem the run worked on, the 5 Whys behind it, the one countermeasure tried, how the measure moved before and after against the baseline, and what is still uncertain. Honesty rule: its before, after and change lines hold a reading with its sample size, or `not captured` or `not comparable` with the reason; never `0` for a value that was not measured.
_Avoid_: retro, run report, post-mortem

**Countermeasure experiment** — the run's one override, or one plugin change carried by the run's release ([0030](docs/adr/0030-a-series-spans-releases-until-a-major-release-or-the-person-starts-one.md)), that names the measure it is meant to move; items closed before it started (for a plugin change, the items of the series on a release before the one that carried it) are the **before-items**, items in flight when it started the **during-items** (counted in neither reading), and items that ran wholly under it within the run the **after-items**. It is read as counts with item numbers, with no claim of significance. Honesty rule: it is never started with a before-reading that was not captured, and two readings that cannot be compared show no difference.
_Avoid_: A/B test, trial

**Gemba** — going to where the work was done and looking at it, instead of reading a report of it. In the factory it is the **walk**: at each item's close the Lead picks one stage by a counted rule from the stage log, reads what that stage's agent did (its transcript, else its commits and result file, never its own summary) up to a fixed cap, compares it with the stage's brief and log row, and leaves one `gemba` line in the hansei record. A difference goes to a 5 Whys that blames the process. Honesty rule: a walk that could not be done reads `not captured`, never "found nothing".
_Avoid_: audit, inspection, spot check (it checks the process, not the person)

**Role task** — one role's piece of work on a slice or frontier ticket, kept as a sub-issue: the brief is its body, the result its closing comment, and rework is a new one. A light item's role tasks are file tasks instead. The integrator's task for a release of the run is under the run ticket ([0027](docs/adr/0027-a-project-releases-once-per-run-by-default.md)), and so are its tasks for a light item. See [0014](docs/adr/0014-each-role-task-is-a-sub-issue-with-its-brief-as-body-and-its-result-as-closing-comment.md).
_Avoid_: job, step, subtask (the tracker's word for the link, not for the work)

**File task** — a role task of a light item: no sub-issue and no card. The Lead commits its brief as a file in the item's work folder and names that commit in the spawn prompt, and the role reads the brief from the commit. See [0029](docs/adr/0029-roles-are-sized-per-item-and-a-light-item-runs-lean.md).

**Factory status** — the board field that answers "what do I do now": Backlog, Ready, Running, Waiting on you, Blocked, Done. It sits beside the `Kind` and `Role` fields; the stage of a slice is whichever role task is Running. See [0015](docs/adr/0015-factory-status-has-six-values-plus-kind-and-role.md).
_Avoid_: Status (the project's built-in field, which the factory does not use)

**Needs you view** — the board view filtered to `Factory status` = Waiting on you: every card that is waiting for the person, and nothing else.
_Avoid_: inbox, queue

**Path list** — the files and directory prefixes an item may touch, plus its shared paths: first the Lead's estimate per ticket, then the architect's contract when the item has one; a light item's list is the one its brief files carry. Tickets whose lists overlap form one item (a shared entry alone does not bundle them); two items run side by side only when their lists do not overlap. See [0016](docs/adr/0016-slices-run-in-parallel-when-their-path-lists-do-not-overlap.md) and [0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md).
_Avoid_: lock, scope

**Late overlap** — an overlap between two items that an architect's contract shows and the Lead's estimates missed. The integrator merges the two items when neither build has started, and otherwise the later item waits. See [0028](docs/adr/0028-the-factory-bundles-tickets-into-items-by-path-overlap.md).

**Ledger** — the one comment the Lead keeps on an item's slice ticket, holding three tables: the role tasks (agents, peak context, result, notes), the waits, and the person's touches. A task's start and end are the sub-issue's created and closed times, never copied. A light item's file task is timed by the author times of its brief and result commits. The hansei record and the five hansei fields are computed from it at close. See [64-ledger-and-fields](contracts/64-ledger-and-fields.md).
_Avoid_: log, journal (the 1.x **Stage log** is the term it replaces)

**Board** — the GitHub Project of the repo, where each map, slice, frontier ticket and role task is a card with a `Factory status`, a `Kind` and (for a role task) a `Role`. The only place a status lives.
_Avoid_: dashboard, kanban (the board is the state, not a view of it)

**Maintenance cycle** — the part of a run, decided by the factory on concrete signals (backlog nearly empty, red CI or repeated rework, many merges, aged inbox items, a vulnerable dependency) and announced in one line at run start, that triages, diagnoses, reviews and looks for architecture friction. It only files backlog candidates of the maintenance kind, within a per-cycle budget; a candidate that touches a one-way door is not executed.

**Run budget** — the optional `run-budget: <N> tokens|hours` line of `docs/agents/factory.md` (default `none`): the only brake on a run. Reaching it starts nothing new and leaves work in flight resumable. There is no slice maximum: slices are in flight whenever they have an item branch and are Running, Waiting on you or Blocked, and run side by side when their path lists do not overlap. See [0017](docs/adr/0017-a-run-is-a-cycle-over-a-standing-backlog.md).
_Avoid_: concurrency, worker count

**History view** — the board view of closed slices and closed role tasks with their hansei fields (`Tokens`, `Minutes`, `Hours`, `Rework rounds`, `Person touches`), newest first. The fields are text so that `not captured (<reason>)` is a legal value and a blank never stands for it.
_Avoid_: report, dashboard

**Idea** — a tracker issue labelled `idea`: a thought, a reference or any input anyone wants the factory to weigh. Every idea ends triaged, with one outcome (direction, slice candidate, research ticket, parked or rejected) and a reason as a comment; an idea that touches a one-way door goes to the person as a decision card first. It is a `Kind` on the board. See [0015](docs/adr/0015-factory-status-has-six-values-plus-kind-and-role.md).
_Avoid_: suggestion, request, feature request (an idea may be none of these)

**Inbox** — the local, gitignored folder `.claude/factory-inbox/` where a file is dropped to become an idea. At intake each file becomes one tracker issue and is then removed, so the folder never grows; a file the tracker cannot carry stays and is reported. A drop zone, not a store: the tracker holds the ideas.
_Avoid_: queue, backlog (the backlog is the tracker's)

**Direction document** — `docs/direction.md`: front matter `goal` and `current` and a `## History` list, written by the product owner when a run's destination is settled and updated only when the map's Destination changes (and by a `direction` triage outcome). It is the repository's direction and is not the direction brief that the design plugin writes; the two share a name and nothing else.

**Obeya room** — the opt-in, read-only web application a project owner starts with one command to see the project's direction, decisions, board, andon and intake queue in one place. A lens over the project, not a store. See [0019](docs/adr/0019-the-obeya-is-a-lens-and-holds-no-truth.md), [0020](docs/adr/0020-the-obeya-is-a-nuxt-4-container-image-on-ghcr.md), [0021](docs/adr/0021-the-obeya-stays-read-only-until-write-back-and-its-auth-are-decided.md).
_Avoid_: dashboard (it shows no number of its own and writes nothing)

**Obeya discipline** — the opt-in working practice of #66, apart from the Obeya room: event-driven checkpoints, of which discovery readiness before building is new (the decision card, andon, item close and run close already exist). Switched per project by its own line `obeya-discipline: on|off`, off when absent. The run-level timing that judges it is not part of the switch: every run captures it. See [0024](docs/adr/0024-the-obeya-discipline-has-its-own-opt-in-line.md).
_Avoid_: Obeya (alone, when the room or the discipline is meant), daily stand-up

**Whole-run block** — a minute in which the whole run stands still: every item in flight waits (held), or no item is in flight and the run itself waits. Four kinds, reported apart: the person, a usage limit, a stall, an interruption; an andon is not one. Computed at run close, never stored; the **adjusted run duration** is the run's duration less these minutes. An item is in flight from its ledger's started line to its merge approval, or to the run's close when it has none. See [0025](docs/adr/0025-a-whole-run-block-is-computed-from-the-item-ledgers-and-a-run-waits-table.md).

**Run waits** — the table in the map's Factory run section for waits that belong to no item (a question between items, a limit, a stall or an interruption of the Lead). Waits inside an item stay in its ledger. A Lead gap during an item stays in the item's ledger; only its minutes outside every item go here. See [0025](docs/adr/0025-a-whole-run-block-is-computed-from-the-item-ledgers-and-a-run-waits-table.md).

**Runs section** — the part of a baseline series block that reads whole runs, not items: one run is one sample, split by whether the Obeya discipline was on or off, each timing figure a median with how many runs it came from, and the guardrails counted over the items of those runs. Runs are compared within one series only; a stopped run is named but not counted. Its source is each run's A3. See [0026](docs/adr/0026-the-run-level-reading-is-its-own-a3-block-and-baseline-runs-section.md).
_Avoid_: run baseline (the baseline is one issue)

**Lens** — a view that reads the repo and the tracker and holds no truth of its own: edit the source and the view follows. The Obeya room is one.
_Avoid_: report, store

**Source (seam)** — the one internal interface through which the Obeya gets its read-model objects. v1's source reads the main checkout, the live worktrees and the tracker; an event-fed database can replace it without changing the UI.
_Avoid_: backend, provider

**Read model** — the language-neutral schemas of the objects the Obeya shows (item, decision, direction, andon, intake entry, parse-failure), each with a provenance. Types are generated from the schemas, which also validate at runtime.
_Avoid_: database, API

**Provenance** — the field on every read-model object that says where it came from: merged, in flight on a named item, or event. It tells the person how settled the artifact is.
_Avoid_: origin, status (status is the board's field)

**Theme** — a selectable presentation of the read model in the Obeya (Orbit, The Wall, Transit), remembered per browser. A theme only draws data and never computes it.
_Avoid_: skin, dashboard

**Documentation site** — the public wiki that explains the plugins to newcomers: a navigation tree, breadcrumbs, an on-page contents list and see-also links, with a language switcher in the top bar of every page. It is a Starlight site with its own theme; Lean and the Obeya room are content pages, not styling. See [0031](docs/adr/0031-the-documentation-site-is-a-starlight-site-with-its-own-theme-and-switchable-looks.md).

**Look** — a presentation of the documentation site (G "workbench", the default; D "one-way door"; A "assembly sheet"), each light and dark. Looks share one markup, content and reading order; each has its own layout. See [the direction](design/direction.md).
_Avoid_: theme (the light or dark choice on the site, and in the Obeya), skin

**Page tree** — the one data file (`apps/site/src/data/pages.mjs`) that lists every page of the documentation site: slug, parent, title per language, see-also and Dutch review status. Routes, the navigation tree, breadcrumbs, see-also lists and language counterparts are all derived from it. See [the contract](contracts/188-page-tree.md).
_Avoid_: sitemap, nav config

**Draft page** — a Dutch page of the documentation site whose review status in the page tree is not `reviewed` (absent counts as draft); it shows a notice that the translation is not yet reviewed by the owner. See [the page tree contract](contracts/188-page-tree.md) and [the components contract](contracts/188-wiki-components.md).
_Avoid_: unreviewed page, WIP page

## Branding

**Brand file** — `branding/brand.md` in a user's project, the one source of a brand: a flat front matter for the machine-readable values and eleven fixed English headings holding the decisions. Everything else the `branding` plugin makes is made from it and never edited back. See [0032](docs/adr/0032-brand-md-is-the-one-source-of-a-brand.md) and [471-brand-format](contracts/471-brand-format.md).
_Avoid_: brand book (the file is not the presentation), brand guidelines

**Brand decision** — a counted line `- D<n> [draft|approved] <text>` in the brand file: a number, a name, an allowed set, or a rule with its exception. It has its own status; the file's `status` is `approved` only when every decision is. A changed approved decision returns to `draft` and raises `version`.
_Avoid_: guideline, principle (a principle is `brand-principles` vocabulary, with an evidence grade)

**Showcase** — the `branding` skill that builds `branding/presentation.html`, one self-contained file that argues the brand to the owners and ends on the decisions to approve, that takes in what readers say about it, and that records the owners' approval in the brand file. The HTML approves nothing; the owners say which decisions they approve.

**Feedback file** — the `.json` a reader downloads from the presentation: proposed rewordings, comments, agreement and removal requests, each with the text it was said about. It lives in `branding/feedback/`, changes nothing by itself and is never a source of the brand.
_Avoid_: approval (agreeing in the page is not one), export
