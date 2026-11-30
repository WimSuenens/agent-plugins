---
status: accepted
---

# A series spans releases until a major release or the person starts a new one

Decided by the person in a grilling session on 2026-11-29. Amends the **Series** and **Baseline** rules of `CONTEXT.md`, under which every major or minor release opens a new series.

None of the eight A3s of this repository (runs #50, #72, #93, #146 twice, #245, #278, #325) has run an experiment. Either there was no reading to compare with, or the fix was "a plugin change", which cannot be an override. Each minor release opened a new series, so a change rarely had a closed item in the same series to measure against. With one release per run ([0027](0027-a-project-releases-once-per-run-by-default.md)), every run would open a new series, and no experiment would ever be possible.

## Decision

1. **A series runs on across minor and patch releases.** A new series starts at a major release, or when the person says so (for example after a change that makes earlier figures meaningless). The A3 and the baseline name the release of every item they count.
2. **A plugin change can be the run's experiment.** The A3 compares the items before and after the release that carried it, within one series. A change is then checked against its measure before it is called an improvement, so the Check step of plan, do, check, act is no longer skipped.

## Considered options

- **Keep a series per minor release**: rejected. Together with 0027, it makes every run its own series.
- **Put a plugin change behind a per-project on/off switch to compare**: rejected. It adds a switch for every change and does not help other projects.

## Consequences

Built by slice [#348](https://github.com/WimSuenens/agent-plugins/issues/348) ([348-series](../../contracts/348-series.md), [348-a3](../../contracts/348-a3.md)). The architect's two-way doors there, each undone by an ordinary change:

- A record's series stays derived from its release and a list of series starts; no record line changes (hansei v6, A3 v4, baseline v1 keep their markers).
- The person's start is an entry of the A3's `answer` line, `new series from <M.N>: <date>`, and never moves a record already placed.
- The rule applies to old records too: the minors already on a tracker become one series at the next baseline update.
- A series is named after its start: the `M.N` of the lowest release of its major, or the `M.N` the person named; never the full semver.
- Each series block of the baseline names the release of its items in one `items by release:` line; the `items:` entries keep their form.
- In a series holding v5 and v6 records, the v5 overturned count reads as not captured.
- A run goes in the series of its A3's release, not of the `M.N` the A3 states, so A3s posted before this change keep their place.
- A plugin change's measure is fixed in the A3 that proposes it; the first run on the release that carried it measures it.
