# Result: architect — 348
Status: done
Abnormality: none
Progress:
  Done: feedback #372 read (author and marker checked); 348-release per item as 3.15.0, class line quoted, section 7 folded in; reasons beside the version-free sentences in 348-a3 and 348-series re-worded (d2168d9)
  Next: none
Summary:
- 348-release now describes one per-item release of 3.15.0 and no per-run step. It quotes the lead's class line `needs: minor bump (standard work), 3.14.0 -> 3.15.0`.
- Paths now hold `plugin.json`; shared is `plugins/factory/.claude-plugin/plugin.json, CHANGELOG.md`.
- The changelog entry is `## factory 3.15.0 (#348)`, with a Release line and fingerprints recomputed after the last rework. If another slice takes 3.15.0 first, the merge train raises this one and moves the heading.
- New stale texts: T17 plugin.json, T18 the README release list ("3.14.0 … is the newest"), T19 the reference page title. T16 now reads "Changed for 3.15.0 by …" and the count line gains three contracts.
- Pins: rows 1 to 5 and 8 to 11 are unchanged. #347's version checks hold for 3.15.0 without an edit. ac19-* runs and needs the 3.15.0 fingerprints; fingerprint.sh does not hash plugin.json, so a raise does not change them (read, not run).
- Kept as they are: the version-free hansei.md and a3.md wording (D3) and the interim-release seam (D15, D16). Only the reason given for them changed from "releases per run" to "the merge train may raise the version".
Artifacts: contracts/348-release.md, contracts/348-a3.md, contracts/348-series.md
Decisions:
- D18 README release list and reference title added as stale texts T18, T19 / rejected: leaving them to the docs-writer unlisted / undo: drop two rows
- D19 no runbook paragraph for 3.15.0 / rejected: a per-release section (3.11 to 3.14 have none) / undo: add one paragraph
Open questions: none
