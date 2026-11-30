<!-- factory:a3 v4 -->
## A3: run #40 Review queue

- run: #40 — closed
- series and release: 3.12; factory 3.14.0; standard <S>; tooling <T>
- problem: the qa brief did not name the fixture folder, so qa came back for it
- evidence: andon A1 in #41 (https://github.com/example/shop/issues/41#issuecomment-411), 1 of 2 items
- waste: defects 1; untagged none
- gemba (targeted): item #41 row 3 QA (qa-engineer); read transcript 9120 chars; found difference: Done item 1 has no trace of the fixture folder in the brief, process object: the brief
- 5 whys:
  1. Why did qa come back for the folder? — the brief named none — evidence: gemba QA #41 row 3
  process item to change: the qa brief template has no line for the fixture folder
- process item to change: the qa brief template has no line for the fixture folder
- countermeasure: plugin change in factory 3.14.0 (proposed in A3 https://github.com/example/shop/issues/30#issuecomment-300)
- measure targeted: 3 developer — direction down
- before: 1 (3 of 3; items #31, #32, #35; factory 3.12.0, 3.12.1, 3.13.0)
- after: 0 (2 of 2; items #41, #42; factory 3.14.0)
- change: -1 — toward the intended direction (down)
- target: 0 — reached
- items counted: before #31 (3.12.0), #32 (3.12.1), #35 (3.13.0); during none; after #41 (3.14.0), #42 (3.14.0)
- events: none (no event in the run's records)
- issues filed during the run: none (no issue filed)
- not detectable from records: a brief refused by the scan; why a rework round happened; the cause of a defect in an input; any event no role or the lead wrote down
- run timing: raw 3h00m; adjusted 2h30m; blocked: person 20m, limits 10m, stalled 0m, interrupted 0m
- discipline: off
- run compared: none (no run with discipline off in series 3.12)
- guardrails: first-pass yield 1 of 2 items passed first time; rework per item 0, 0 (2 of 2 items)
- interim releases: 1: 2.4.1 #41 (urgent fix of the checkout) — runs with one: 1 of 3 in series 3.12
- still uncertain: sample: before 3 of 3 items, after 2 of 2 items; other overrides in force during the after-items: none; kind of work: all five items were small text slices, before and after alike; not captured in the readings: none; no significance is claimed: these are counts with item numbers, what moved and not that it is proven
- other problems seen: none seen
- other overrides: none
- standard changes proposed: plugin change: add a fixture-folder line to the qa brief template (measure 3 qa-engineer, down)
- baseline: https://github.com/example/shop/issues/4
- answer: none (no override to settle)
