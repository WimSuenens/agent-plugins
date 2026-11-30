---
status: accepted
---

# A project releases once per run by default

Decided by the person in a grilling session on 2026-11-29, after run [#325](https://github.com/WimSuenens/agent-plugins/issues/325). Amends the release rules of this repo's `docs/agents/factory.md` (*Releasing the factory plugin*), which give every merged item its own version.

Run #325 asked for "one factory version" and for several slices at once. Under one version per merged PR those two wishes contradict each other, so the Lead had to ask the person how many slices to cut. The way a project releases decided how the work was divided. That is the wrong way round.

## Decision

1. **Release mode is a per-project setting**: `release: per-run | per-item` in `docs/agents/factory.md`. The default is `per-run`. A project that ships on every merge (an app deployed from main, for example) sets `per-item` and keeps today's behaviour.
2. **Under `per-run`, an item merges without a version bump.** At the run close the integrator cuts one release over everything merged in the run: one version, one changelog entry that names every ticket the run closed, one tag. The release hook gets a release step at run close. Its per-merge bump is used only under `per-item`.
3. **A stopped run releases too.** When the budget is reached or the person stops the run, what has merged is released. Main never holds merged work without a version for longer than one run.
4. **An interim release is allowed.** The Lead may release what has merged during a run, for example for an urgent fix. It says so in one line, and the A3 names the reason. If interim releases become frequent, the A3 shows it.

## Considered options

- **Keep one version per merged PR**: rejected. It couples how work is divided to how it ships, and it was the cause of the question in run #325.
- **The Lead chooses per run**: rejected. A setting per project is predictable. A choice per run is one more decision.
- **One version per run for every project, without a setting**: rejected. A project that deploys from main needs a version per merge.

## The integrator's shell line for the run's release

Decided by the person on 2026-11-29 on the decision card of slice [#347](https://github.com/WimSuenens/agent-plugins/issues/347#issuecomment-7263001142); the choice is recorded in [this comment](https://github.com/WimSuenens/agent-plugins/issues/347#issuecomment-7263086407).

### Context

Decision 2 has the integrator cut the run's release. The protocol's *Shell* section, which no project may override (fence F6), lets the integrator run the merge train only for a slice the lead marks approved, and the run's release is not a slice.

### Options considered

The person chose B, the recommended option, and gave no reason of their own; every reason below is the architect's assessment.

- **B, the fenced shell line names the run's release**: chosen. The integrator may run the merge train for a slice or the run's release the lead marks approved, and the lead asks the person before the release. It keeps decision 2, and the fenced text says what happens. `(architect)`
- **A, no text change**: rejected. The run's release would be read as covered by "a slice the lead marks approved", so the fenced text and the practice would differ, and a later reader or a security review could see a fence crossing. `(architect)`
- **C, the lead cuts the release itself**: rejected. It reopens decision 2 and puts the version raise and the tag in a second place beside the merge train. `(architect)`

### Decision

The integrator's line in the protocol's *Shell* section names the run's release: the integrator runs the merge train for a slice or for the run's release that the lead marks approved, and the run's release always comes after the person's yes (fence F1 is unchanged). The integrator's role task for a release of the run (at the run close, or an interim release) is a sub-issue of the run ticket: the map in the map route, the destination ticket in the direct route. That is the one exception to "never the map" in the protocol's *Messages* (ADR 0014 hangs frontier-round role tasks under the frontier ticket).

### Consequences

- The fenced shell line is wider than before: it gives the integrator one more task, always behind the person's yes. The fence's test copy of the *Shell* section changes with it.
- The map gains one sub-issue per release of a run; the depth stays map, ticket, role task.
- Undo: restore the old line and its test copy, and choose A or C on a new decision card.
