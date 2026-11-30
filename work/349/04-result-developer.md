# Result: developer — 349
Status: done
Abnormality: none
Progress:
  Done: brief checked (author WimSuenens, marker developer 1); targeted test red for the expected reasons (74 FAIL lines); integrator.sh bundling (4050447); plan-check.sh item names (ba8d872); agent text (b45d1c9); router, run-route.md, items.md (c5eba75); plugin.json 3.16.0 (b7553a0); agent Input phrase and role file (last commit)
  Next: none (QA and security verify)
Summary: Slice #349 is built against its three contracts. The targeted test passes 117 of 117.
- `integrator.sh plan` prints the bundle lines (`merge-items`, `wait`, `join`, `item`) before the merge lines. It also maps ticket dependencies to items, builds item lists from contracts plus estimates, adds the `item merge pending` pause and refuses bad tickets by place.
- A snapshot without `tickets` (or with an empty array) gives the ab0a955 plan byte for byte. QA's `no-tickets-plan-as-today` checks prove it, and test_integrator, maintenance, lite_skip, slice4_run and slice6_scripts are green.
- `plan-check.sh` reads `expected items` and `first item leaves out` (contract 349-direct-route section 6).
- Router step 2 and step 4 and run-route.md use the contract's exact text. Growth: router +64, run-route.md +411, total 475 of the 650 allowed. The new `references/items.md` has no slice or beachhead language.
- Whole suite (`bash tests/run.sh`): only the expected reds remain, test_lean_rules ac19 (changelog fingerprints) and test_slice6_text version-is-the-newest-release. Lint: `bash -n` on both scripts (shellcheck is not installed and run.sh does not call it).
- Changed-paths check (`paths.sh check --own-role-files` against contracts/349-*.md): no off-list path.
- How to run: `bash tests/factory/test_items_349.sh`, then `bash tests/run.sh`.
Artifacts: plugins/factory/scripts/integrator.sh, plugins/factory/scripts/plan-check.sh, plugins/factory/agents/integrator.md, plugins/factory/skills/run/SKILL.md, plugins/factory/references/run-route.md, plugins/factory/references/items.md, plugins/factory/.claude-plugin/plugin.json, docs/agents/roles/developer.md
Decisions:
- an empty `tickets` array is read as no key, giving no bundle line and today's plan / rejected running the empty 3.1 step (it would print late-overlap lines that the test and contract section 3 rule out) / a line
- a `started` that does not parse as an ISO time counts as missing (after every item with a time) / rejected comparing raw strings / a line
- tickets that joined a live item earlier in 3.2 move to the survivor's `join` line when that item later merges through another ticket / rejected a `join` line for the merged-away item / a few lines
- an item named on more than one `merge-items` line pauses on the first one / rejected listing every pair / a line
- ticket dependencies that map to items are deduplicated against the item's own `depends_on` and each other; the item's own list is kept as is, so plans without tickets stay byte-equal / rejected deduplicating the own list / a line
- agent *Input*: "the path lists of each item's contracts; in a map run an item is a slice" (stale-text row T7) / rejected leaving "each slice's contracts" / a phrase
- the jq for the ticket refusals is fenced. If jq itself fails, the snapshot is refused as `not a board snapshot`, exit 2 / rejected exiting with jq's own error / a line
Open questions:
- items.md states the `from item #<y>: ` prefix several times (the copy rule's steps). Contract 349-direct-route section 5 requires only the seven key phrases to occur once, so I read this phrase as not bound to once.
- The deferred `slice` wording (contract 349-direct-route section 8, D1 to D3) is unchanged on purpose: the shared router text, the machine names and run-parallel *When the list is compared*.
