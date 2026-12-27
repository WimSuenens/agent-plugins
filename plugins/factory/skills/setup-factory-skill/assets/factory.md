factory-state: 2

# Factory

How the `factory` plugin runs in this repo. Every factory role reads this after the protocol; `/factory:run` reads it before starting an item.

## Decision-maker

decision-maker: non-technical

One-way doors reach this person as decision cards. `non-technical`: consequences in everyday words, no mechanism. `technical`: the same card with the technical detail added.

## Role models

None — roles use the plugin defaults (see the factory's README).

Overrides replace a role's default model in this repo, one row per role: `| <role> | <haiku, sonnet, opus, or fable> |` under a `| Role | Model |` header. Roles without a row keep their default.

## Ownership

| Path | Owner |
|---|---|
| `docs/requirements/`, `docs/direction.md` | product-owner |
| `contracts/`, `docs/adr/` | architect |
| `src/` | developer |
| `tests/`, `reviews/qa-*` | qa-engineer |
| `reviews/security-*` | security-reviewer |
| `design/` (the role's hand-over and prototype folders; `design/direction.md` stays the person's, written by the design plugin's `direction` skill), `reviews/ui-*` | ux-designer |
| pipeline, infra, deploy scripts, runbooks | devops |
| `docs/` (rest), `README.md`, `CHANGELOG.md` | docs-writer |
| `docs/agents/factory.md` section `## Overrides` | lead |

Tests. `tests/` is the acceptance suite: QA owns it and the developer never edits it. The developer's own tests (unit tests beside the code) are developer-owned, sit in the path of the developer's `src/` row, and are not the acceptance suite; QA may read, run and ignore them. Where a repo keeps unit tests in a directory of its own, give that directory a row owned by the developer, never a path under the `tests/` row. When the slice's deliverable is a test harness, QA writes it and its first cases in `tests/`.

## Worktrees

Item worktrees live at `.claude/worktrees/<id>`, on branch `item/<id>`.
Frontier-round worktrees live at `.claude/worktrees/frontier-<map>`, on branch `frontier/<map>`.

The folder is inside the project, in the agent tool's own worktree folder, and is ignored in `.gitignore`. Every test, lint and search run excludes `.claude/worktrees`, so the main checkout never scans the worktrees (for example `grep -rn --exclude-dir=worktrees`, `git grep`, or the runner's ignore setting).

## Measurement

measurement: full

`full` (the default, and the same as no line) is the whole measurement. `measurement: lite` gives a short hansei record and computes cut-offs and token spend only when asked. The baseline and the A3 are the same under both.

## Protected paths

An optional line, at the start of a line: `protected-paths: <glob>, <glob>` (for example `protected-paths: infra/*, apps/billing/*`). A path matching a glob is a protected area, `project`, for the skip check and the merge gate alike, on top of the built-in ones (contracts, authentication, secrets, migrations). No line means no extra paths.

## Release hook

An optional line, at the start of a line: `release-hook: <path of a script in this repository>` (for example `release-hook: scripts/release.sh`). The factory runs that script at *Open PR*, in the merge train and at the run close (`scripts/release-hook.sh` documents its phases: `check`, `resolve`, `prepare`, `tag`, `cut`). Under `release: per-run` the factory runs `check` and `prepare` at no merge, and `cut` at the run close. No line means no release step: the factory runs nothing and prints nothing about a release.

## Release mode

release: per-run

`per-run` (the default, and the same as no line): an item merges without a release step, and the integrator cuts one release over everything the run merged at the run close, also when the run is stopped. `release: per-item`: every merge is released by the release hook in the merge train. Without a release hook neither mode releases anything.

## Run budget

run-budget: none

An optional brake on one run, in tokens or hours: `run-budget: <N> tokens` or `run-budget: <N> hours`. `none` means no brake.

## Maintenance budget

maintenance-budget: 10 candidates

The most candidates one maintenance cycle may file: `maintenance-budget: <N> candidates`. Default 10 when the line is absent.

## Obeya

obeya: off

Set `obeya: on` to opt in to the Obeya, a read-only browser view of this project. `/factory:obeya` then starts and stops it in a container on loopback; without `on` the command refuses. A project that does not opt in keeps the existing workflow untouched.

## Tracker

Factory operations are in `docs/agents/issue-tracker.md`, under `## Factory operations`. The board view groups by `Factory status`; the project's built-in `Status` field is not used by the factory.

Resolved ids for the GitHub Project:

| Key | Value |
|---|---|
| owner | |
| project number | |
| project id | |
| field id (`Factory status`) | |
| field id (`Kind`) | |
| field id (`Role`) | |
| field id (`Tokens`) | |
| field id (`Minutes`) | |
| field id (`Hours`) | |
| field id (`Rework rounds`) | |
| field id (`Person touches`) | |

| Status | Option id |
|---|---|
| Backlog | |
| Ready | |
| Running | |
| Waiting on you | |
| Blocked | |
| Done | |

| Kind | Option id |
|---|---|
| map | |
| slice | |
| item | |
| role task | |
| frontier ticket | |
| idea | |

| Role | Option id |
|---|---|
| product-owner | |
| architect | |
| developer | |
| qa-engineer | |
| security-reviewer | |
| devops | |
| docs-writer | |
