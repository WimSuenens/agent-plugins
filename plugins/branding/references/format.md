# The `branding/brand.md` format

The one source of a brand: every `branding` skill, and later the `design` plugin, reads this file. Format version 1. The reference implementation is `scripts/brand.mjs` in the plugin root; `node brand.mjs check <file>` prints every error below with its line number and exits 1 when there is one.

The file is at `branding/brand.md` in the user's project. `branding/` also holds `assets/` (logos, optional font files), `feedback/` (files readers of the presentation send back) and the files made from the brand; a skill writes only its own files there and never deletes or overwrites any other.

## Front matter

The file starts with a line `---`, the front matter, and a line `---`. The front matter is a **flat YAML subset**: a scalar `key: value`, or a list key `key:` followed by items. An item starts `  - key: value` and continues with `    key: value`. A comment line starts `#`. A hex value is quoted, because `#` starts a comment. Nothing else (no nesting, no anchors, no multi-line values) is read; a line outside the subset is an error.

| Key | Kind | Rule |
|---|---|---|
| `format` | integer | `1`. |
| `status` | scalar | `draft` or `approved` (see Status). |
| `version` | integer | At least 1 (see Version and change). |
| `language` | scalar | Language code of the content and of the files made from it: `nl`, `en`, `pt-BR`. |
| `name` | scalar | The brand's name. |
| `logo_status` | scalar | `concept` or `final`. Required when `logo` has an item. |
| `colours` | list | Items `role`, `name`, `hex` (`#RRGGBB`). Roles are unique. When the list has an item, roles `background` and `text` exist. Any other role word is free (`primary`, `accent`…). |
| `fonts` | list | Items `role`, `family`, `licence` (`open`, `licensed` or `system`), and optionally `file` (a path under `branding/`) and `fallback` (a generic family: `serif`, `sans-serif`, `monospace`, `system-ui`, `cursive` or `fantasy`, the last entry of the font stack in code). Roles are unique. |
| `logo` | list | Items `variant`, `path` (a path under `branding/`, normally an SVG). |
| `icons` | list | Optional. Items `set`, `source` (a URL, or `custom`), `licence` (`open`, `licensed` or `system`; required unless `source` is `custom`) and optionally `path` (a folder under `branding/`; required when `source` is `custom`), `size` and `stroke` (numbers, px on a 24 px grid). Sets are unique. A `licensed` set is never copied into a file the plugin makes. |

An unknown key, at the top or in an item, is a warning: a later format may add keys, and a reader ignores them.

**Single source.** A colour, a font or a logo path lives in the front matter and nowhere else. The Colour, Type and Logo sections hold rules about them (shares, exceptions, minimum sizes), and refer to a colour or font by its role or name.

## Body

After the front matter: an optional `# <name>` title, then these `##` headings, **all present, in this order**, with these exact English words whatever the `language`:

`Purpose`, `Audience`, `Positioning`, `Personality and tone`, `Core message`, `Rules`, `Naming`, `Logo`, `Colour`, `Type`, `Imagery`, `Changes`

A section holds **decision lines** and may hold other text (a reader ignores it). A decision line is exactly:

```
- D<n> [draft|assumption|approved] <text>
```

`<n>` is unique in the file and is never reused, not even after its decision is removed. The numbers need not increase down the file: a decision added later to an earlier section takes the next free number. `<text>` is in the content language and is a counted decision: a number, a name, an allowed set, or a rule with its exception. A line that starts `- D` and a digit but does not match is an error. A decision line under `Changes`, or before the first heading, is an error. An extra `##` heading is a warning.

`Changes` holds change lines, and confirmation lines for assumptions (see Status), exactly:

```
- v<n> (<YYYY-MM-DD>): <text>
- confirmed (<YYYY-MM-DD>): D<n> <how it was checked>
```

## Status

A decision is `draft`, `assumption` or `approved`.

- `draft`: the owner has not approved it.
- `assumption`: the owner approved it as a working assumption about customers (who buys, what had just happened, which alternatives they have), and no customer was asked. It binds like `approved` and counts as approved for the file's status. Every file that shows the decision marks it as an assumption.
- `approved`: the owner approved it. For a statement about customers this also says it was checked with them.

An `assumption` that customers confirm, with its text unchanged, becomes `approved` with a confirmation line under `Changes`; `version` stays. A text that changes follows Version and change.

The front matter `status` mirrors the decisions, so a reader needs no scan: `status: approved` **if and only if** every section above `Changes` holds at least one decision and no decision is `draft`. Either mismatch is an error. A draft file with an empty section is a warning, not an error: the interview fills the sections in order.

## Version and change

`version` is 1 until a decision changes **after** the file was `approved`. That change (a new, removed or reworded decision) sets the decision to `draft` (so `status` becomes `draft`), raises `version` by one, and adds a line `- v<n> (<date>): D<k> changed: <why>` under `Changes`. Approving it again keeps the new version. When `version` is above 1, the last change line carries the same number, and change lines increase. The files made from the brand name the version and say "not yet approved" while any decision is `draft`.

## Who writes what

| Writer | Writes |
|---|---|
| `strategy` | The front matter keys `format`, `status`, `version`, `language`, `name`; the sections `Purpose` to `Rules`. |
| `identity` | `Naming`, `Logo`, `Colour`, `Type`, `Imagery`; the lists `colours`, `fonts`, `icons`, `logo`; `logo_status`; `name` when Naming changes it. |
| `showcase` | The status of decisions the person approves, `status`, `version` and `Changes`; and, from readers' feedback the person confirms, the text of a `draft` decision. Nothing else. |

## Language and the files made from the brand

Headings and keys stay English. Content, and the text of `presentation.html` and `style-guide.html`, follow `language`.

`branding/presentation.html` is one self-contained file: no external resource (no `http(s)` in `src`, `href` or `url()`), `<html lang>` equal to `language`, a viewport meta tag, an `@media print` rule, every decision line of `brand.md` verbatim, each shown decision text in its own `<span data-d="D<n>">`, the feedback layer that `scripts/feedback.mjs add` puts in, made from the current `brand.md`, and, when `logo` has an item, an inline `<svg>` inside an element carrying `data-logo-status="<logo_status>"`, and, when `icons` has an item, the name of each set; an inline icon of a library set carries `data-icon-set="<set>"` and then the page holds the line `Icons: <set>, <licence>, <source>` and `branding/assets/icons/LICENSE-<set>.txt` exists, and no icon of a `licensed` set is copied. `plugins/branding/scripts/check-showcase.mjs <html> <brand.md>` checks these.

`branding/style-guide.html` meets the same checks and is made only from an approved brand. In addition: `<html>` carries `data-brand-version` equal to `version` and `data-brand-status="approved"`; a statement of the icon `size` and `stroke` in px when `icons` gives them, nine sections with the ids `essence`, `voice`, `logo`, `colour`, `type`, `imagery`, `applications`, `checklist`, `governance`; every colour's hex and name, every font family, and the contrast ratio of every pair of colours as `<ratio>:1`; in `checklist`, one element `data-decision="D<n>"` per decision; and every relative link pointing at a file that exists. `check-showcase.mjs <html> <brand.md> --guide` checks these.
