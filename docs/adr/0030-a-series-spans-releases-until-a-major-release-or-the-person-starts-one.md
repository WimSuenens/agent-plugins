---
status: proposed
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
