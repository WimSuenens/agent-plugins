---
status: proposed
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
