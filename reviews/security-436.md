# Security review: item 436, step 1 (the site on Starlight with look G)

Verdict: pass

Reviewed: `origin/main...item/436` up to 8eec137 (first pass up to 5fb71ef, re-verified below). The verdict holds for that head.

## Findings

1. `apps/site/src/lib/contentHtml.mjs`, line 11 (`lastIndexOf("<p")` in `markContent`): **low**. The search also matches `<pre` and `<path`. On a page with `steps: true` whose last section ends in a code block, the build writes broken markup (`<p data-your-turnre>`), confirmed with a direct call of the function. The two current pages are not affected, and the input is repository content only, so this is not exploitable. Recommended fix: take the last match of `/<p(?=[\s>])/g`, the pattern the file already defines for the lede, and add a unit test with a code block after the last paragraph.
   Fixed in a048d7f, with a unit test; the same probe now gives sound markup.
2. `reviews/ui-436.md`, off-list: **medium** (the severity the path check sets, not a security risk in the file). `contracts/436-*.md` does not list it and the check does not ignore it. It is the UI critique that the factory's qa-engineer standard asks for, committed by QA, and holds no secret or home-directory path. Recommended fix: the architect adds the file to the contract's path list, or the factory's path check ignores `reviews/ui-<id>.md`.

No critical or high findings.

## Informational (no change required)

- Each page now has two generator tags that show the Astro and Starlight versions. The old layout had none. On a static site this adds little risk.
- The built output carries Starlight's sidebar persistence script although the site's sidebar renders no persistence element. It touches session storage only and stores nothing sensitive.
- `@astrojs/markdown-remark` has a caret range while the other new packages are exact. The lockfile and `npm ci` fix the version.

## What was checked

- Dependencies: `npm audit`, with and without dev packages: 0 vulnerabilities. `npm audit signatures`: 360 packages with verified registry signatures, 102 with attestations.
- Lockfile: 182 entries added, none removed, no existing version changed. All resolve to the npm registry under their own name with sha512 integrity. No added package has an install script. Licences: MIT, BSD-2-Clause, BSD-3-Clause, OFL-1.1.
- Built output (`apps/site/dist`, read only): no external script, style, font or frame; no inline event handlers; no source maps; no home-directory path. The sitemap, canonical and social tags name only the public pages.
- Inline scripts: the base path is JSON-encoded and comes from the build environment. The redirect target is fixed (no open redirect). Stored language and theme values are compared with fixed values and never written as HTML, which matters because the github.io origin is shared by project pages.
- `set:html`: one use, on the rendered HTML of hand-written repository pages. No visitor input reaches it. Code blocks are rebuilt as text nodes.
- Clipboard: write only, on a click, from the visible code block. The site sources hold no invisible or bidirectional control characters, and the style sheet hides no part of a code block.
- Workflow `.github/workflows/site.yml`: unchanged. Read-only permissions for the build, pinned actions, deploy only from main.
- Contracts, ADR, glossary, tests and styles: no secrets, no home-directory path; the tests add no new process or network call.
- History of the item: no home-directory path in any commit; files under `work/` are named by the rule.
- Changed paths against `contracts/436-*.md`: no off-list path at the first pass; see finding 2 for the new head.

## Re-verify (5fb71ef to 2713d0f)

- `set:html` now also carries component pages: the rendered body is cut after the lede and written back in two parts. The input is Astro's already escaped output, and the lede text is the site's own. Checked in the built output: a `<title>` placeholder in a skill's front matter still reads as escaped text, and no tag from plugin text appears. No finding.
- `tests/site` (`lib.mjs`, `wiki.test.mjs`, `look.test.mjs`): the fixture now copies `node_modules` into its own new temp folder and removes only that folder on exit; the other changes are assertions. No finding.
- No change to dependencies, lockfile or workflow, so the audit above stands. The added style rules load nothing external.
- New screenshots under `reviews/qa-436-shots/`: no text metadata chunks, no home-directory path.
- History, secrets and `work/` file names: clean.

## Re-verify (2713d0f to 8eec137, `apps/site` only)

- `contentHtml.mjs`: finding 1 is fixed. The disclosure now stays above the first section; both changes only choose where the already rendered HTML is cut or marked. No new input, no finding. The added unit tests hold nothing sensitive.
