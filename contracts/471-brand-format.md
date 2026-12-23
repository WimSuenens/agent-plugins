# Contract 471 — The `branding/brand.md` format

Umbrella [#471](https://github.com/WimSuenens/agent-plugins/issues/471), slice 1 · Decision: [ADR 0032](../docs/adr/0032-brand-md-is-the-one-source-of-a-brand.md)

## Paths

Paths:
- contracts/471-brand-format.md
- plugins/branding/
- tests/branding/
shared: none

## 1. Seam

One file in a user's project, `branding/brand.md`. The `branding` skills write it; `showcase`, `templates`, `review`, `contrast.mjs` and (from slice 3) the `design` plugin read it. A reader needs nothing else to know the brand. The reference implementation is `plugins/branding/scripts/brand.mjs`; `node brand.mjs check <file>` prints every error with its line number and exits 1 when there is one.

## 2. The format

The full text is [plugins/branding/references/format.md](../plugins/branding/references/format.md), the only copy: it ships with the plugin, so the skills read it where they run. It defines the front matter (a flat YAML subset: `format`, `status`, `version`, `language`, `name`, `logo_status`, and the lists `colours`, `fonts`, `logo`), the body (eleven fixed English headings and `Changes`, decisions as `- D<n> [draft|approved] <text>`), the status rule, the version and change rule, who writes what, and the checks on `presentation.html`.

## 3. Doors

One-way: the heading words and their order, the decision line shape, the key names and the status rule. Another plugin parses them.

Two-way: the optional `file` and `fallback` keys, the optional list `icons` (#485), the role words of a colour, the exact wording of a change line's text, and what each section's decisions say. Cost to undo: one edit in `brand.mjs` and the fixture.

Not covered: the optional developer layer `branding/brand.tokens.json` (DTCG, named `tokens.json` until #478), which `tokens` adds (named `setup-branding-skill` until #473) and which is generated from this file, never the other way round.
