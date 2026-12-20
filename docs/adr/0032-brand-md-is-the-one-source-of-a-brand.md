---
status: accepted
---

# `branding/brand.md` is the one source of a brand

Decided by the person in a grilling session on 2026-12-20, for the `branding` plugin ([#471](https://github.com/WimSuenens/agent-plugins/issues/471)). The format is in [471-brand-format](../../contracts/471-brand-format.md).

The plugin helps a company decide its brand and then makes things from it: a presentation for the owners, a style guide, templates, reviews. Several skills, and later the `design` plugin, must agree on what the brand is. The users include people with no repository, no tracker and no design tokens.

## Decision

1. **One Markdown file, `branding/brand.md`, is the source.** Everything else (`presentation.html`, `style-guide.html`, templates, and the optional `branding/tokens.json`) is made from it and never edited back into it.
2. **Machine-readable values sit in a flat front matter** (status, version, language, name, colours, fonts, logo paths). The rest is prose under fixed English headings, as numbered decisions `D1`, `D2`… counted in the way `design/direction.md` is.
3. **Each decision has its own status, and the file's status mirrors them.** `status: approved` holds only when every decision is approved. A changed approved decision goes back to `draft`, raises `version` and leaves a line under `Changes`.
4. **Headings and keys are English, content is in the user's language** (`language`).
5. **Approval is recorded by the skill, not by the HTML.** A static file cannot write back, so the person tells `showcase` which decisions they approve.

## Considered options

- **Tokens first (DTCG JSON) as the source**: rejected. A non-technical user cannot read or edit it, and it holds no strategy. It stays an optional output for developers.
- **Several files (strategy, identity, voice)**: rejected. Every reader would have to know which file holds what, and the numbering and status rules would span files.
- **Values only in prose**: rejected. The contrast script and the HTML need exact values, and parsing prose is fragile.
- **A full YAML parser as a dependency**: rejected. The plugin ships no packages; the front matter is a small subset we read ourselves.

## Consequences

- The heading words and their order, the shape of a decision line, the key names and the status rule are a one-way door: `showcase`, `templates`, `review`, `contrast.mjs` and the `design` plugin parse them. A change needs a new `format` number and a migration note.
- `brand.mjs check` makes the format testable offline; the plugin's tests run it over a fictional fixture.
- The status rule makes "which brand is final" answerable without reading the prose, which is what `design` needs from slice 3.
- A user who edits the file by hand can break the format. The skills run `check` before they read it and report the line.
- Reading the front matter needs no parser package, but the subset is stricter than YAML: a hex value must be quoted.
