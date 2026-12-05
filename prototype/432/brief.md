# Brief

Redesign two pages of a public documentation site: **Home** and **Getting started**.

- Product: "Agent plugins", a marketplace of Claude Code plugins (a software factory of agents, wayfinding, design, toolkit). The hook: "Agents do the work; you decide only what can't be undone."
- Audience: developers and technical leads who are new to Claude Code plugins and have not used this marketplace.
- Job: a newcomer understands what this is and can follow Getting started to a first command.
- Tone: neutral but warm.
- Language: English. The top bar has an English / Nederlands switcher (a control; no Dutch pages needed).
- Navigation tree: Home; Getting started; Reference (Skills, Agents). Reference pages need not exist.
- The factory builds software the Lean way: that is content, not a visual theme.
- The final site is built with Astro; this is a prototype in plain HTML + CSS (a little vanilla JS is fine), no build step.

## Deliverable

In your own directory: `home.html` and `getting-started.html`, linking to each other with relative links, sharing one stylesheet if you like. Web fonts from a public font CDN via <link> are allowed. No other external assets; inline SVG is fine.

## Quality floor

WCAG 2.2 AA contrast, visible keyboard focus, real links and buttons, reduced motion respected, no horizontal page scroll at 390 px. Designed for 1440 px and 390 px.

## Content

Use this content faithfully. You may restructure and add short interface labels; do not invent features, numbers, testimonials or claims.

### Home
Heading: Agent plugins
Lede: Agents do the work; you decide only what can't be undone.
Section "What this site is": A home for the plugins in this marketplace: the software factory, wayfinding, design and toolkit plugins, each a set of skills you run as commands.
Section "Reference": The skills and the agents of every plugin, with what each does, generated from the plugins themselves. Link: "Open the reference"
Footer: Generated from the plugin files in the repository.

### Getting started
Four steps take you from nothing to a first command. You need Claude Code. The factory also needs a GitHub repository and the `gh` command-line tool.

## Add the marketplace

Inside a Claude Code session:

```
/plugin marketplace add WimSuenens/agent-plugins
```

Or from a terminal: `claude plugin marketplace add WimSuenens/agent-plugins`.

## Install the plugins you want

The marketplace is named `wimsuenens`. Each plugin installs on its own.

```
claude plugin install mattpocock-skills@wimsuenens
claude plugin install wayfinding@wimsuenens
claude plugin install factory@wimsuenens
```

The factory builds on wayfinding and on `mattpocock-skills`, so install those two with it. The other plugins are optional; the [Reference](/reference/) lists every skill of every plugin.

If the install says `Run /reload-plugins to activate.`, run it, then start a new session. A session keeps the skill text it read when it started, so an old session runs the old text.

If the upstream install fails with an SSH error, GitHub shorthand sources clone over SSH by default. Set `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` before the install command to use HTTPS.

## Set up your repository, once

```
/wayfinding:setup-wayfinding-skill
/factory:setup-factory-skill
```

The first wires the planning conventions into your issue tracker doc. The second writes `docs/agents/factory.md` and prepares the GitHub Project board. Only GitHub trackers are supported for the factory for now.

## Run your first command

To plan something large, start with the map:

```
/wayfinding:wayfinder
```

To have the factory take an idea all the way to merged pull requests:

```
/factory:run "your idea in a sentence"
```

The factory asks a few questions about the destination, then works. It comes back to you only for the one-way doors.
