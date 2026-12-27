<!-- factory:task developer 3 -->

# Feedback: developer — 509
Source: lead
Overturns: developer — The factory page says a merge needs the person's yes except for a small (light) slice, which merges when its checks pass
Findings:
1. `how-the-factory-works.md`, English and Dutch, sentence "A merge needs your yes too, except for a small slice, which merges when its checks pass" — medium — the owner file says more: `plugins/factory/skills/run/SKILL.md` step 8.1: a merge happens without asking only for a light item, and only when QA and security pass, CI is green, the proof is attached and no one-way door is open; every other merge asks you first. Reword so the page claims exactly that, in plain words and one or two sentences.
2. `how-the-factory-works.md`, English and Dutch, "one thin slice at a time" — minor — `plugins/factory/skills/run/SKILL.md` line 27: items run side by side whenever their path lists do not overlap. Reword (for example "in thin slices", which several may run side by side).
3. `toolkit-and-discover.md`, English and Dutch, "falls back to a local Python environment" — minor — `plugins/toolkit/skills/source-to-pptx/SKILL.md` (the toolchain note) and its `scripts/run.sh`: the fallback to local Python happens only when Docker is not installed; with Docker installed but not running the skill stops and asks you. Reword to say exactly that.
4. `wayfinding.md`, English and Dutch, "provisional until shipped code has exercised it, and locked after" — minor — `plugins/wayfinding/skills/reversibility/SKILL.md`, section "Locked and provisional": a decision is also locked when it is irreversible by nature and the trade-off was made on purpose. Reword to hold both routes, briefly.
5. `wayfinding.md` and `design.md`, English and Dutch, where they tell the reader to install `mattpocock-skills` — minor — the two `plugin.json` files declare no dependency on it (factory and branding do). Check what the README says about how these two plugins relate to `mattpocock-skills`, and word the sentence as that statement (they are layers over its skills, which you install beside them), not as a declared dependency. If the owner files support the sentence as it stands, leave it and say so.
Re-verify: every changed sentence against its owner file, in both languages (the Dutch must say the same as the English, in natural Dutch); `npm test` in `apps/site`; `node --test tests/site/names.test.mjs`; `npm run build` in `apps/site` (a11y and performance stay green). Leave the full `tests/site` suite to QA. Do not edit `docs/agents/docs-claims.md` (docs-writer's): list under Open questions each row of it that your rewording makes stale, by row id (the rows C10 to C40 are the docs-writer's, read them in `docs/agents/docs-claims.md`).
Constraints: your own paths only; each commit starts with `#509 developer: <what>` and ends with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Write the draft result to `work/509/10-result-developer.md` as soon as you start (`Status: working`); Summary at most 10 lines. Public text: name no private project.
Output: `work/509/10-result-developer.md` and the four page files per language named above.

## Paths

Paths:
- apps/site/src/content/docs/how-the-factory-works.md
- apps/site/src/content/docs/nl/how-the-factory-works.md
- apps/site/src/content/docs/wayfinding.md
- apps/site/src/content/docs/nl/wayfinding.md
- apps/site/src/content/docs/design.md
- apps/site/src/content/docs/nl/design.md
- apps/site/src/content/docs/toolkit-and-discover.md
- apps/site/src/content/docs/nl/toolkit-and-discover.md
- apps/site/src/data/pages.mjs
- apps/site/src/i18n/ui.mjs
- apps/site/src/lib/rehypePage.mjs
- apps/site/astro.config.mjs
- apps/site/src/styles/
- apps/site/test/
- docs/agents/roles/developer.md
- tests/site/
- README.md
- docs/agents/docs-claims.md
- work/509/
- reviews/qa-509.md
- reviews/qa-509-proof/
shared: none
