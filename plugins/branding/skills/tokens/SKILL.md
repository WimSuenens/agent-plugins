---
name: tokens
description: Optional developer layer for a repo with code. Generates branding/brand.tokens.json from brand.md, writes docs/agents/branding.md and adds its pointer to AGENTS.md, so every skill in the repo follows the brand. Run again after the brand changes.
disable-model-invocation: true
---

# Tokens and the developer layer

The `branding` skills need nothing but the `branding/` folder. This skill is for a repo with code: it turns the brand into tokens a build can read, and tells every other skill in the repo to follow the brand, through the `AGENTS.md` (or `CLAUDE.md`) they already read.

Paths below are relative to this skill's folder. The scripts are in `../../scripts/` and need Node.

## 1. Check

Run `node ../../scripts/brand.mjs check branding/brand.md`. Without a `brand.md` or with an error, report it and stop: tokens made from a broken file would carry the break into code. A `draft` brand is allowed; the tokens say so in their `$extensions`.

Look for `AGENTS.md` or `CLAUDE.md`. Note whether it has an `## Agent skills` block.

Done when: the brand file passes and the place for the pointer is known.

## 2. Tokens

Run `node ../../scripts/tokens.mjs branding/brand.md --out branding/brand.tokens.json`. The file is in the Design Tokens Community Group format: `color.<role>` and `font.<role>`, with the brand's version and status under the `io.github.wimsuenens.branding` key of `$extensions` at the root. When `icons` has a `size` or `stroke`, they are `icon.size` and `icon.stroke` (`dimension`, in px), and the set is named in `$extensions`. A font with a `fallback` in `brand.md` is an array, the family first and the generic family after it, ready to become a CSS font stack; one without is the family alone.

Tell the owner the file is generated: change the brand with `/branding:identity`, then run this step again. Never edit `brand.tokens.json` by hand.

A `branding/tokens.json` from before #478 is the same file under its old name, with the key `branding` in `$extensions`. When it is there, say that `brand.tokens.json` replaces it, name the files in the repo that still read `tokens.json`, and ask whether to delete the old one; delete nothing before the answer.

Done when: `branding/brand.tokens.json` exists and its colours match `colours` in `brand.md`.

## 3. Write `docs/agents/branding.md`

Copy [assets/branding.md](./assets/branding.md) to `docs/agents/branding.md` verbatim, replacing the whole file if one exists. Then adjust it to what the repo has: when the repo has a stylesheet or theme that already reads other tokens, name it in the second bullet.

Done when: every path in the file resolves.

## 4. Add the pointer

In the `## Agent skills` block of `AGENTS.md` (or `CLAUDE.md`), add this subsection after the last existing `###` subsection, unless a `### Branding` subsection is already there. With no block, add the heading `## Agent skills` at the end of the file, with this subsection under it.

```markdown
### Branding

User-facing text, UI and documents follow the brand file. See `docs/agents/branding.md`.
```

Done when: exactly one `### Branding` subsection exists.

## 5. Report

Name the files written. Say that a later change to `brand.md` needs step 2 again, and that `design:direction` and `design:design-system` now read the brand file once it is `approved`.
