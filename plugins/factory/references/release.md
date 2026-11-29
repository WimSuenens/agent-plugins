# Run skill: the release (step 9.3a and an interim release)

Read this at step 9.3a of the run close, and when you cut an interim release during a run. It is part of the run skill. Here `${CLAUDE_PLUGIN_ROOT}` is not substituted (only the router is): read it as the path on the `Plugin root:` line of `skills/run/SKILL.md`, and write that path in every shell command.

## The mode

The mode comes from `bash "${CLAUDE_PLUGIN_ROOT}/scripts/factory-config.sh" release`, which prints `per-run` or `per-item` (ADR 0027). per-run is the default, and the same as no `release:` line in `docs/agents/factory.md`: an item merges without a release step, and one release is cut over everything the run merged.

## When nothing is cut at the close

Say the reason in one line in the report of 9.5, and cut nothing:

- **`per-item`**: every merge was released by the release hook in the merge train. The report says `release: per-item (every merge was released)`.
- **No release hook** (`bash "${CLAUDE_PLUGIN_ROOT}/scripts/release-hook.sh" declared <main checkout>` exits 1): there is nothing to release. The report says `release: no release hook`.
- **The run closed no item** (`run-state.sh items` prints nothing): the report says `release: nothing merged in this run`. A release the person declined, or the work of a run that closed none, goes with the next run that closes an item.
- **No ticket left** after the interim releases are taken off (step 2 below leaves none): ask no question, make no worktree, cut nothing. The report says `release: every ticket went out in an interim release`. Should a cut still get an empty list, it prints `cut: no ticket left after the interim releases; nothing to cut` and exits 0.

## The run's release (step 9.3a)

1. **When.** Cut it after the settle merge of 9.3, or after 9.2 when the run has no settle round; before 9.4.
2. **The tickets.** The items of `run-state.sh items`, minus the tickets of the interim releases (every `#<n>` that `bash "${CLAUDE_PLUGIN_ROOT}/scripts/run-state.sh" interim-releases <body file>` prints).
3. **The person's yes first**, asked in the session: `Release what this run merged (#<a>, #<b>) as one version: cut, merge and tag it?` Silence, a timeout or a default is no answer. The question is a `person` row of the Run waits table: write it with `run-state.sh add-run-wait` when the answer is read.
4. **On no**: the report says `release: declined by the person`; nothing is cut.
5. **On yes**: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/worktree.sh" add settle <run>` (the run close's worktree; after the settle merge its branch is gone, so the same name is free). Then a role task for the integrator, with `Approved: <time>` (the person's yes), the run ticket's number (`run-state.sh ticket`), that worktree and the tickets. The task is a sub-issue of the run ticket: the map in the map route, the destination ticket in the direct route (protocol *Messages*).
6. The integrator runs `merge-train.sh cut <worktree> <run> <tickets> --approved <time>`. On `done release <run>`, write the hook's `cut:` line and its tag line in the report of 9.5. On any other exit the worktree stays, and you put the script's line to the person.
7. **After a failed release** (exit 4 or 5), the same worktree is never cut again: a re-run there is refused, because it holds commits. To redo the release, remove the worktree (`git worktree remove <worktree>`) and the local branch (`git branch -D settle/<run>`). Remove the remote branch (`git push origin --delete settle/<run>`, which closes its open pull request) only when the failed call was `gh pr create` or `gh pr merge`, so the cut itself pushed it; after a failed push a remote `settle/<run>` is not the cut's, so leave it and name it to the person. Then ask the person the release question again, and on yes start over with a fresh settle worktree (`worktree.sh add settle <run>`). A refusal because the branch already held commits goes to the person as it is: those commits are not the release's.

The release PR holds only the version and the changelog the hook wrote. It has no QA or security stage, like the version bump the merge train adds after an item's approval.

## A stopped run

A stopped run releases what merged. On yes at step 9.0 the close runs 9.3a like any close; on no nothing is written, and the release waits for the close that follows: the release is part of the close, not of the stop. A run whose budget is reached enters step 9 like an empty backlog and releases the same way.

## An interim release

Only under `per-run` (under `per-item` every merge was released). During a run, between merges (no merge train running), you may cut an interim release of what has merged so far, for example an urgent fix, with the same steps as the run's release: the person's yes, the settle worktree, the integrator's `merge-train.sh cut`.

Afterwards say so in one line in the session, and append one entry to the run ticket's Factory run section, scanned before posting: `- interim releases: <entry>[; <entry>]…`, written after `- closed in this run:` when the line is absent. `<entry>` is `<version> #<a>[ #<b>]… (<reason>)`: the version the hook's `cut:` line names, the tickets it names, and the reason in one line holding no `;`, `(`, `)`, `|` or newline. `run-state.sh interim-releases` reads the line back. The run close names the reason of each interim release.
