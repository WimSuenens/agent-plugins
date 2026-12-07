# Result: developer — 436
Status: done
Abnormality: none
Progress:
  Done: the four findings (7f1cf5b), build, npm test, targeted tests, screenshots, bash tests/run.sh, this result
  Next: none; QA verification
Summary:
- All four look G findings are built in apps/site: the article fills the window, the side columns stay in view, "On this page" follows the lede, the theme control is a bordered box with a caret.
- Targeted (shell and look): 94 of 96 pass. The 2 failures are the expected old widths in look.test.mjs: "1600px: the article keeps its maximum width" and "paragraphs stay within 68ch, the Home lede within 34ch". For qa-engineer.
- In apps/site: `npm test` 33 of 33, `SITE_BASE=/agent-plugins npm run build` passes, accessibility 0 violations on 10 pages. `bash tests/run.sh`: all passed.
- Seen by eye: desktop scrolled, phone (Dutch Getting started, menu open), top bar at 1000px. No server is left running.
Artifacts: apps/site/src/components/starlight/MarkdownContent.astro, apps/site/src/components/starlight/PageTitle.astro, apps/site/src/lib/contentHtml.mjs, apps/site/src/styles/base.css, apps/site/test/pages.test.mjs
Decisions:
- The side columns stick from 50rem up, so the tree also stays in view between 50rem and 72rem / only from 72rem / minutes.
- The disclosure is placed after the lede in the markup at every width, inside the page body / two copies, or moving it by script / an hour.
- The theme control has both a border and a caret on a wide screen, and the border only on a phone / one of the two / minutes.
- The GitHub drawing sits 8px closer to the theme control / the old spacing / minutes.
Open questions:
1. For security-reviewer: component pages now also pass through `set:html` after rendering, as hand-written pages already did (already escaped output of the repository's own components).
Missing: none
