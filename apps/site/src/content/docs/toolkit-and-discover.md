---
title: Toolkit and Discover
---

Two small plugins for jobs outside the usual coding flow: `toolkit` converts files, and `discover` turns a session into a short course.

## Toolkit

```
claude plugin install toolkit@wimsuenens
```

`/toolkit:source-to-pptx` rebuilds a PDF page, a screenshot, a scan or a design mock-up as a PowerPoint deck you can edit. The text stays text, and icons and logos become shapes, not pictures. It matches and embeds the fonts, then measures the result against the source to show that the two agree. It runs its scripts in Docker when Docker is installed, and in a local Python environment when it is not. If Docker is installed but not running, it stops and asks you.

## Discover

```
claude plugin install discover@wimsuenens
```

`/discover:debrief` turns a whole session into a short course: one lesson per topic, in teaching order, with the session's documents filed beside the lesson that explains them. You decide what goes in: it asks you to confirm the topics, the documents and the order of the lessons before it writes anything.

## Credit

The `wayfinding`, `design`, `branding` and `factory` plugins build on the skills of `mattpocock-skills`: Matt Pocock's [mattpocock/skills](https://github.com/mattpocock/skills). This marketplace lists it and fetches it unmodified from upstream. Nothing is forked.
