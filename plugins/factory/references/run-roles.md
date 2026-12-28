# Run skill: the role path, the test depth, the verdict and the proof

Read this when you size a slice (the role path and the test depth), when an item starts (its band), when you brief QA or read its verdict, when a brief names a test command, when a brief starts a long-running process, when an item branch conflicts with `main`, when you run the merge gate, when you skip a role, and before a decision card or an acceptance demo of a slice with a visual result. It is part of the run skill; the router names the moments. Here `${CLAUDE_PLUGIN_ROOT}` is not substituted (only the router is): read it as the path on the `Plugin root:` line of `skills/run/SKILL.md`, and write that path in every shell command.

## Role path and test depth

`flow-size.sh` prints `role path:` (the roles that run, in the order `product-owner, architect, ux-designer, devops, developer, qa-engineer, runtime-proof, security-reviewer, docs-writer`) and `test depth:`. Both come from the fired rows' Adds text and from the table's `test-depth:` line, the starting depth of the project type (no line reads as `targeted`). The plan's `role path` and `test depth` fields hold what it printed, or more. A role is derived from these words in a row's Adds: `decision card`, `product owner` or `requirement` (product-owner); `architect` or `ADR` (architect); `designer` (ux-designer; its hand-over goes in the developer's brief); `devops`; `security review`; `docs-writer` or `documentation`; and `targeted` raises the depth. A row that mentions one of them without wanting the role should say it in other words.

- **The floor is never dropped.** `developer`, `qa-engineer` and `runtime-proof` are on every path. A slice in a protected area also has `security-reviewer` and a depth of at least `targeted`, and the person's merge approval. The scripts keep this even when the project's table has lost the words: `plan-check.sh` refuses a plan that drops one, `skip.sh` refuses to skip QA, the proof, or the security review of a protected slice, and the merge gate pauses for the person. The table adds steps; it never removes these. One-way doors stay with the person.
- **Scaling up** (a role added, the depth raised) is allowed within a slice: write the changed plan and say so in the stage summary. scaling down happens only at the next slice.
- **A role off the path is a recorded skip.** Run `skip.sh check <role> --reason "<reason>" --plan <plan file> <contract file>...`: a role that is not on the plan's path is `skip ok` (the reason is still required and goes in the ledger's Notes); a role on the path is refused.
- **`ui self-review: yes`** in the sizing means a fired row adds a demo: see *UI self-review*.

Test depth, the dial QA reads from the plan:

- `proof-only`: no new tests. The verdict rests on the runtime proof and, for the Light band, on the light verdict. The start for a markdown plugin or a static site.
- `targeted`: tests first for new logic (a failing test before the build), no sweep of edge cases. The start for a code app; the floor for a protected area.
- `full`: edge and failure paths and the full suite. Only after an escalation or an escaped defect; the lead writes it into the plan, the table never derives it.

## Item band

Every item is sized on its own at step 5, and its plan's band sets its role path and test depth. A light item (`plan-check.sh item` prints `item: light`) runs developer and QA, has no role-task sub-issues and merges on the gate: read `references/item-band.md` before the first brief of every item.

## The light verdict

For a slice in the lightest band, QA gives an independent pass or block per acceptance criterion with one check each, the mechanical path check, and the existing suite if the project has one. No new tests, no edge sweep. It is still QA's own, binding pass or block: the gate treats it as the QA verdict. It narrows what QA does for the lightest band only; it never stands for a protected area or a higher band.

A light verdict says `Scope: light`. The verdict file stays machine-readable, light or not (`reviews/qa-<id>.md`):

```
Verdict: pass | block
Scope: standard | light
Path check: ok (<what paths.sh check printed>)           light only
Suite: <command> pass | none                              light only

## Criteria
- <id>: pass | check: <one check> | proof: P1[, P2]

## Proof
- P1 [<kind>]: <link or path>

Human-only criteria: <list> | none
```

Every criterion, in a light and in a standard verdict, links at least one proof item of the artefact's kind (*Proof per artefact kind*) and may link others beside it; every item has a link or path. A standard verdict has the same lines with `Scope: standard`; its `check` is whatever test or scenario QA derived.

## Proof per artefact kind

The kind comes from the plan's optional `- artefact:` line, else from the table's `project-type:` (`proof-kind.sh resolve [--kind <kind>] [--plan <plan file>]` prints the kind and the proof it takes); a project that holds several kinds names it per slice.

| Artefact | Proof item kind |
|---|---|
| web app (`web-app`) | `screenshot` |
| command-line tool or library (`cli`, `library`) | `run-log` |
| instruction markdown (`instruction-markdown`) | `scenario-transcript`, and the verdict's Human-only list |
| docs (`docs`) | `render-log` or `link-check-log` |

The merge gate (`merge-gate.sh check <pr> --qa pass --qa-file <verdict> --plan <the item's plan> [--kind <kind>] ...`) reads the verdict file, prints what it read, and blocks with the criterion named when a criterion has no proof item, links an item that is not listed or has no link, links none of the kind above, or is `block`. A light verdict is accepted only with the plan's lightest band and no protected area. Without a readable plan, or with the plan of an item that is not light (`plan-check.sh item`), the gate pauses for the person's yes.

## UI self-review

When the sizing says `ui self-review: yes`, before a decision card that shows a prototype or the acceptance demo, the factory looks at its own result first. The qa-engineer writes the critique: it is independent of the developer and already captures the proof. The design plugin's `ux-review` is an optional second opinion, not required. With `ux-designer` on the path its second pass writes `reviews/ui-<id>.md`; QA reads it, and `blocker` and `major` hold the merge.

1. Start the application (the run skill of the project, or its documented command) and drive the main pages.
2. Capture screenshots at phone width and at desktop width of each page driven. They are proof items of the verdict (kind `screenshot`).
3. Write `reviews/ui-<id>.md`: one line per finding, `- <severity> | <page> | <what is wrong> | <what to change>`, severity `blocker`, `major` or `minor`; then `Not checked:` with what was not looked at (a remembered choice, keyboard use, another browser, a width), or `none`.
4. Clear faults (`blocker`, `major`) go back to the developer as rework first, and the capture and the critique are redone. `minor` findings go on the card or demo as they are.
5. The decision card or the demo carries the screenshots, the critique and what was not checked.

## Briefs take test commands from the CI steps

Before you brief QA, and before any brief that names a test command, run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/ci-steps.sh"` in the item worktree: it reads the workflow the project's `ci:` line names and prints the `run:` steps of the jobs a pull request runs, each with its working directory when the workflow gives it one (`[working-directory: <dir>] <command>`), or `none`. Paste the output into QA's `Inputs` as it is. QA runs each step that needs no secret and no network, reports each result or the reason it was skipped, and a hand back without them is incomplete (`agents/qa-engineer.md`, *Done*). Read QA's verdict for those results before you accept `done`.

A brief that names a test command takes the command and its working directory from that output, never from memory or another file; a step printed without a working directory runs from the repository root. When the output is `none`, the brief says so beside the test command it names.

## Summary limit

The Summary field of a result, bullets included, is at most 10 lines; detail goes in Progress or Artifacts. The `Summary:` line itself is the first of the 10, and a blank line inside the field counts. Count the lines before you hand back, from the `Summary:` line up to but not including the next field line (`Artifacts:`): the lead's render step refuses a longer Summary and the role is resumed to shorten it. A role calls no lead script for this (the protocol's *Shell* is unchanged).

## Fresh or resumed

The first task of a role in a new slice gets a fresh agent, never one that worked on an earlier slice. Resume an agent only for a rework in the same slice, and only below 200,000 tokens of peak context (provisional). Read the peak before resuming: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/token-spend.sh" <the agent's transcript>`, the `peak` figure (the largest single-message context). At or above the number, or when the figure cannot be read (a non-zero exit of the script), the agent counts as over the limit: spawn a fresh agent, and the brief, the feedback and the committed result carry the task on. The rule is for a rework task. A resume of the same task after an interruption (`run-interruptions.md`) or an andon (`run-andon.md`) is not a rework and is exempt: the agent keeps its task. So there is one live agent per role in each slice, and a fresh agent replaces an over-limit one; this is what the run skill's sentence "one agent per role" means. Find the transcript of an agent as `hansei.md` does for the token measure. Project knowledge lives in the repository and the role files, not in the agent's context. After the next two runs, read the peak per role task and move the number.

## Brief rules

**A long-running process in a brief.** A brief that asks a role to start a long-running process (a local stack, a dev server) names the command that stops it.

**A conflict with main.** An item branch that conflicts with `main` during the item is rebased onto `origin/main`, never merged with it, by the owner of the conflicting file, so the merge train's rebase replays cleanly. Brief that role for it while no other role of the item is running (one worktree, one index). An owner whose shell runs no rebase (architect, product-owner: protocol *Shell*) resolves and stages its file while you run `git rebase origin/main` and `git rebase --continue`. Then scan each file the rebase resolved (`post-text.sh scan`) and push the branch with `git push --force-with-lease`: a plain push is refused after a rebase.
