// Builds the clickable prototype of the Hooks and Manifests pages (#494) into design/screens/494/prototype/.
// It reuses the real shell of a built site page (apps/site/dist, from `cd apps/site && npx astro build`), so the markup,
// tokens, fonts and the three looks are the site's own. The pages' body is written here; the data is read from
// plugins/*/hooks/hooks.json and plugins/*/.claude-plugin/plugin.json, plus sample fixtures for the growth and minimal states.
// Run from the repository root: node design/screens/494/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, "../../..");
const DIST = path.join(REPO, "apps/site/dist");
const OUT = path.join(here, "prototype");
const LIVE = "https://wimsuenens.github.io/agent-plugins";

// ---------------------------------------------------------------- UI strings (proposed additions to apps/site/src/i18n/ui.mjs)
const ui = {
  en: {
    hooksIntro: "Every hook of every plugin in this marketplace, generated from the plugins' own hooks files.",
    manifestsIntro: "The manifest of every plugin in this marketplace, generated from the plugins' own plugin.json files.",
    hooksDesc: "Every hook with its event, matcher and what it runs.",
    manifestsDesc: "Every plugin with its description, author, license and keywords.",
    hooksCountSentence: "Hooks in total: {hooks}. Plugins with hooks: {plugins}.",
    manifestsCountSentence: "Plugins in total: {plugins}.",
    hooksEmpty: "No plugin in this marketplace has hooks yet.",
    referenceOverviewIntro: "The reference lists what the plugins in this marketplace offer, generated from the plugins' own files. Four pages: the skills you run as commands, the agents that do the work, the hooks that run a command at set moments, and the manifest of each plugin.",
    fMatcher: "Matcher", fMatcherNone: "none", fType: "Type", fCommand: "Command", fPrompt: "Prompt", fTimeout: "Timeout", seconds: "s",
    fVersion: "Version", fDomain: "Domain", fAuthor: "Author", fHomepage: "Homepage", fRepository: "Repository", fLicense: "License", fDepends: "Depends on", fKeywords: "Keywords",
    englishNote: "The entries on this page are in English.",
    footer: "Generated from the plugin files in the repository.",
    seeAlso: "See also", prev: "Previous", next: "Next", contents: "On this page", draft: "This translation is a draft and has not yet been reviewed by the owner.",
    pagesNav: "Pages", breadcrumb: "Breadcrumb", home: "Home", gettingStarted: "Getting started", branding: "Branding",
  },
  nl: {
    hooksIntro: "Elke hook van elke plugin in deze marketplace, gegenereerd uit de hooksbestanden van de plugins zelf.",
    manifestsIntro: "Het manifest van elke plugin in deze marketplace, gegenereerd uit de plugin.json-bestanden van de plugins zelf.",
    hooksDesc: "Elke hook met zijn gebeurtenis, matcher en wat hij uitvoert.",
    manifestsDesc: "Elke plugin met beschrijving, auteur, licentie en trefwoorden.",
    hooksCountSentence: "Hooks in totaal: {hooks}. Plugins met hooks: {plugins}.",
    manifestsCountSentence: "Plugins in totaal: {plugins}.",
    hooksEmpty: "Geen enkele plugin in deze marketplace heeft al hooks.",
    referenceOverviewIntro: "De naslag toont wat de plugins in deze marketplace bieden, gegenereerd uit de eigen bestanden van de plugins. Vier pagina's: de vaardigheden die je als commando uitvoert, de agenten die het werk doen, de hooks die op vaste momenten een commando uitvoeren en het manifest van elke plugin.",
    fMatcher: "Matcher", fMatcherNone: "geen", fType: "Type", fCommand: "Commando", fPrompt: "Prompt", fTimeout: "Time-out", seconds: "s",
    fVersion: "Versie", fDomain: "Domein", fAuthor: "Auteur", fHomepage: "Website", fRepository: "Repository", fLicense: "Licentie", fDepends: "Hangt af van", fKeywords: "Trefwoorden",
    englishNote: "De vermeldingen op deze pagina zijn Engels.",
    footer: "Gegenereerd uit de pluginbestanden in de repository.",
    seeAlso: "Zie ook", prev: "Vorige", next: "Volgende", contents: "Op deze pagina", draft: "Deze vertaling is een concept en is nog niet door de eigenaar gecontroleerd.",
    pagesNav: "Pagina's", breadcrumb: "Kruimelpad", home: "Thuis", gettingStarted: "Aan de slag", branding: "Branding",
  },
};
// Titles live in the page tree (apps/site/src/data/pages.mjs): two new entries under "reference".
const titles = {
  en: { reference: "Reference", skills: "Skills", agents: "Agents", hooks: "Hooks", manifests: "Manifests" },
  nl: { reference: "Naslag", skills: "Vaardigheden", agents: "Agenten", hooks: "Hooks", manifests: "Manifesten" },
};

// ---------------------------------------------------------------- data
const read = (p) => JSON.parse(fs.readFileSync(path.join(REPO, p), "utf8"));
const pluginDirs = fs.readdirSync(path.join(REPO, "plugins")).filter((d) => fs.existsSync(path.join(REPO, "plugins", d, ".claude-plugin/plugin.json"))).sort();
const realManifests = pluginDirs.map((d) => read(`plugins/${d}/.claude-plugin/plugin.json`));
const realHooks = pluginDirs
  .filter((d) => fs.existsSync(path.join(REPO, "plugins", d, "hooks/hooks.json")))
  .map((d) => ({ plugin: d, events: Object.entries(read(`plugins/${d}/hooks/hooks.json`).hooks ?? {}).map(([event, groups]) => ({ event, groups })) }));

// Sample fixtures (invented, for the growth and minimal states only; names start with "sample-").
const sampleHooks = [
  {
    plugin: "sample-guards",
    events: [
      { event: "PreToolUse", groups: [
        { matcher: "Bash", hooks: [
          { type: "command", timeout: 30, command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/check-destructive-commands.sh --policy "${CLAUDE_PLUGIN_ROOT}"/policies/destructive-commands.json --log "${CLAUDE_PROJECT_DIR}"/.claude/logs/destructive-commands-audit.log --strict' },
          { type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/log-bash.sh' },
        ] },
        { matcher: "Edit|Write|MultiEdit", hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/guard-protected-paths.sh' }] },
        { matcher: "mcp__.*", hooks: [{ type: "command", timeout: 10, command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/audit-mcp.sh' }] },
      ] },
      { event: "PostToolUse", groups: [{ matcher: "Edit|Write", hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/format-changed-file.sh' }] }] },
      { event: "SessionStart", groups: [{ hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/print-session-banner.sh' }] }] },
      { event: "UserPromptSubmit", groups: [{ hooks: [{ type: "prompt", timeout: 20, prompt: "Check that the request names the repository it applies to. When it does not, ask which repository before anything else happens, and keep the question to one sentence." }] }] },
      { event: "Stop", groups: [{ hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/summarise-session.sh' }] }] },
    ],
  },
  {
    plugin: "sample-notify",
    events: [
      { event: "Notification", groups: [{ hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/notify.sh' }] }] },
      { event: "Stop", groups: [{ hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/notify.sh --done' }] }] },
    ],
  },
];
const longText = "A long description on purpose, to break the layout: it runs over several lines at phone width, holds a hyphenated-compound-word, a path like plugins/sample-long-description/skills/an-unreasonably-long-skill-name/SKILL.md, and keeps going until the reader would have to scroll if the page did not wrap it. It covers planning, building, review and delivery in one sentence that never ends.";
const sampleManifests = [
  {
    name: "sample-long-description", version: "12.4.1", description: longText,
    domain: "Planning, building, reviewing and delivering software end to end through a long chain of role agents, with a domain line that is longer than any real one.",
    author: { name: "Alexandra Maximiliana van der Westhuizen-Oosterbeek", url: "https://example.org/people/alexandra-maximiliana-van-der-westhuizen-oosterbeek", email: "alexandra@example.org" },
    homepage: "https://example.org/projects/sample-long-description/documentation/getting-started/overview-of-everything",
    repository: "https://github.com/example-org/sample-long-description-with-a-very-long-repository-name",
    license: "Apache-2.0", dependencies: ["factory", "wayfinding", "mattpocock-skills", "another-external-dependency", "a-fifth-dependency-with-a-long-name"],
    keywords: ["planning", "software-factory", "role-agents", "orchestration", "worktrees", "slices", "reversibility", "decision-cards", "code-review", "security-review", "release-management", "documentation", "accessibility", "performance", "continuous-delivery", "monorepo"],
    minClaudeCodeVersion: "2.1.0",
  },
  { name: "sample-partial", description: "Has a license and two keywords, and nothing else.", license: "MIT", keywords: ["sample", "partial"] },
  { name: "sample-author-only", description: "Has an author without a link.", author: { name: "A. Person" } },
];
const sampleMinimal = { name: "sample-minimal", description: "A plugin with only the two fields every manifest has." };

const states = {
  hooks: { real: realHooks, growth: [...realHooks, ...sampleHooks], empty: [] },
  manifests: { real: realManifests, thin: [realManifests.find((m) => m.name === "toolkit")], growth: [...realManifests, ...sampleManifests], minimal: [sampleMinimal] },
};

// ---------------------------------------------------------------- helpers
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const enAttr = (lang) => (lang === "nl" ? ' lang="en"' : "");
const fill = (sentence, map, cls) => sentence.split(/(\{[a-z]+\})/).map((p) => (p[0] === "{" ? `<span data-count="${cls[p.slice(1, -1)]}">${map[p.slice(1, -1)]}</span>` : esc(p))).join("");
const SIMPLE_MATCHER = /^[A-Za-z0-9_]+(\|[A-Za-z0-9_]+)*$/;

// A command line the way the site's code blocks split it: command, arguments, quoted strings.
function tokens(cmd) {
  let first = true;
  return cmd.replace(/"[^"]*"|'[^']*'|[^\s"']+|\s+/g, (m) => {
    if (/^\s+$/.test(m)) return m;
    if (m[0] === '"' || m[0] === "'") return `<span data-tok="str">${esc(m).replace(/\//g, "/<wbr>")}</span>`;
    const kind = first ? "cmd" : "arg";
    first = false;
    return `<span data-tok="${kind}">${esc(m).replace(/\//g, "/<wbr>")}</span>`;
  });
}

// ---------------------------------------------------------------- page bodies
function hooksBody(lang, data) {
  const t = ui[lang], en = enAttr(lang);
  const total = data.reduce((n, p) => n + p.events.reduce((m, e) => m + e.groups.reduce((k, g) => k + g.hooks.length, 0), 0), 0);
  const withHooks = data.length;
  const headings = data.map((p) => ({ id: slugify(p.plugin), text: p.plugin, children: p.events.map((e) => ({ id: `${slugify(p.plugin)}-${slugify(e.event)}`, text: e.event })) }));
  const row = (label, value) => `<dt>${esc(label)}</dt><dd>${value}</dd>`;
  const matcher = (m) => m === undefined || m === ""
    ? `<span data-value-none>${esc(t.fMatcherNone)}</span>`
    : SIMPLE_MATCHER.test(m)
      ? `<ul data-chips>${m.split("|").map((x) => `<li><code data-value${en}>${esc(x)}</code></li>`).join("")}</ul>`
      : `<code data-value${en}>${esc(m)}</code>`;
  // The label of the value is the hook's type: "Command" for command, "Prompt" for prompt, the raw type otherwise.
  const hook = (h) => `<li data-hook data-type="${esc(h.type)}"><dl data-fields>${
    h.command !== undefined ? row(t.fCommand, `<code data-field="command"${en}>${tokens(h.command)}</code>`) : ""}${
    h.prompt !== undefined ? row(t.fPrompt, `<span data-field="prompt"${en}>${esc(h.prompt)}</span>`) : ""}${
    h.command === undefined && h.prompt === undefined ? row(t.fType, `<code data-value${en}>${esc(h.type)}</code>`) : ""}${
    h.timeout !== undefined ? row(t.fTimeout, `<span data-field="timeout">${h.timeout} ${t.seconds}</span>`) : ""}</dl></li>`;
  const group = (g) => `<div data-hook-group data-matcher="${esc(g.matcher ?? "")}"><dl data-fields>${row(t.fMatcher, matcher(g.matcher))}</dl><ul data-hooks>${g.hooks.map(hook).join("")}</ul></div>`;
  const html = `<p data-lede>${esc(t.hooksIntro)}</p>
${tocDetails(lang, headings)}<p data-field="count-sentence">${fill(t.hooksCountSentence, { hooks: total, plugins: withHooks }, { hooks: "hooks", plugins: "hook-plugins" })}</p>
${lang === "nl" ? `<p data-field="english-note">${esc(t.englishNote)}</p>` : ""}${data.length === 0 ? `<p data-field="empty">${esc(t.hooksEmpty)}</p>` : ""}${data.map((p) => `<section data-plugin-section>
<h2 id="${slugify(p.plugin)}"${en}>${esc(p.plugin)}</h2>
${p.events.map((e) => `<article data-hook-event data-plugin="${esc(p.plugin)}" data-event="${esc(e.event)}">
<h3 id="${slugify(p.plugin)}-${slugify(e.event)}"${en}>${esc(e.event)}</h3>
${e.groups.map(group).join("\n")}
</article>`).join("\n")}
</section>`).join("\n")}`;
  return { html, headings };
}

function manifestsBody(lang, data) {
  const t = ui[lang], en = enAttr(lang);
  const names = new Set(data.map((m) => m.name));
  const headings = data.map((m) => ({ id: slugify(m.name), text: m.name, children: [] }));
  const known = new Set(["name", "description", "version", "domain", "author", "homepage", "repository", "license", "dependencies", "keywords"]);
  const row = (label, value, raw) => `<dt${raw ? ` lang="en"` : ""}>${raw ? `<code>${esc(label)}</code>` : esc(label)}</dt><dd>${value}</dd>`;
  const chips = (arr, link) => `<ul data-chips>${arr.map((x) => `<li>${link && names.has(x) ? `<a href="#${slugify(x)}"><code data-value${en}>${esc(x)}</code></a>` : `<code data-value${en}>${esc(x)}</code>`}</li>`).join("")}</ul>`;
  const url = (u) => `<a href="${esc(u)}" data-field="link"${en}>${esc(u.replace(/^https?:\/\//, ""))}</a>`;
  const author = (a) => {
    const name = a.url ? `<a href="${esc(a.url)}" data-field="author-name"${en}>${esc(a.name)}</a>` : `<span data-field="author-name"${en}>${esc(a.name)}</span>`;
    return name + (a.email ? ` <a href="mailto:${esc(a.email)}" data-field="author-email"${en}>${esc(a.email)}</a>` : "");
  };
  const entry = (m) => {
    const rows = [
      m.version && row(t.fVersion, `<code data-value${en}>${esc(m.version)}</code>`),
      m.domain && row(t.fDomain, `<span data-field="domain"${en}>${esc(m.domain)}</span>`),
      m.author?.name && row(t.fAuthor, author(m.author)),
      m.homepage && row(t.fHomepage, url(m.homepage)),
      m.repository && row(t.fRepository, url(typeof m.repository === "string" ? m.repository : m.repository.url)),
      m.license && row(t.fLicense, `<code data-value${en}>${esc(m.license)}</code>`),
      m.dependencies?.length && row(t.fDepends, chips(m.dependencies, true)),
      m.keywords?.length && row(t.fKeywords, chips(m.keywords)),
      ...Object.entries(m).filter(([k, v]) => !known.has(k) && typeof v === "string").map(([k, v]) => row(k, `<span${en}>${esc(v)}</span>`, true)),
    ].filter(Boolean);
    return `<section data-plugin-section data-manifest-entry data-plugin="${esc(m.name)}">
<h2 id="${slugify(m.name)}"${en}>${esc(m.name)}</h2>
<p data-field="description"${en}>${esc(m.description)}</p>
${rows.length ? `<dl data-fields>${rows.join("")}</dl>` : ""}
</section>`;
  };
  const html = `<p data-lede>${esc(t.manifestsIntro)}</p>
${tocDetails(lang, headings)}<p data-field="count-sentence">${fill(t.manifestsCountSentence, { plugins: data.length }, { plugins: "plugins" })}</p>
${lang === "nl" ? `<p data-field="english-note">${esc(t.englishNote)}</p>` : ""}${data.map(entry).join("\n")}`;
  return { html, headings };
}

function overviewBody(lang) {
  const t = ui[lang];
  const sec = (key, desc, sentence, map, cls) => `<section>
<h2 id="${key}">${esc(titles[lang][key])}</h2>
<p>${esc(desc)}</p>
<p data-field="count-sentence">${fill(sentence, map, cls)}</p>
<p><a href="${key}-real.html">${esc(titles[lang][key])}</a></p>
</section>`;
  const nl = lang === "nl";
  const headings = ["skills", "agents", "hooks", "manifests"].map((k) => ({ id: k, text: titles[lang][k], children: [] }));
  const html = `<p data-lede>${esc(t.referenceOverviewIntro)}</p>
${tocDetails(lang, headings)}<section>
<h2 id="skills">${esc(titles[lang].skills)}</h2>
<p>${nl ? "Elke vaardigheid met het commando en wat ze doet." : "Every skill with its command and what it does."}</p>
<p data-field="count-sentence">${nl ? 'Vaardigheden in totaal: <span data-count="skills">28</span>. Plugins met vaardigheden: <span data-count="skill-plugins">6</span>.' : 'Skills in total: <span data-count="skills">28</span>. Plugins with skills: <span data-count="skill-plugins">6</span>.'}</p>
<p><a href="${LIVE}/${nl ? "nl/" : ""}skills/">${esc(titles[lang].skills)}</a></p>
</section>
<section>
<h2 id="agents">${esc(titles[lang].agents)}</h2>
<p>${nl ? "Elke agent met wat hij doet, zijn model en zijn hulpmiddelen." : "Every agent with what it does, its model and its tools."}</p>
<p data-field="count-sentence">${nl ? 'Agenten in totaal: <span data-count="agents">9</span>. Plugins met agenten: <span data-count="agent-plugins">1</span>.' : 'Agents in total: <span data-count="agents">9</span>. Plugins with agents: <span data-count="agent-plugins">1</span>.'}</p>
<p><a href="${LIVE}/${nl ? "nl/" : ""}agents/">${esc(titles[lang].agents)}</a></p>
</section>
${sec("hooks", t.hooksDesc, t.hooksCountSentence, { hooks: 1, plugins: 1 }, { hooks: "hooks", plugins: "hook-plugins" })}
${sec("manifests", t.manifestsDesc, t.manifestsCountSentence, { plugins: 6 }, { plugins: "plugins" })}`;
  return { html, headings };
}

function tocList(hs) {
  return `<ul>${hs.map((h) => `<li><a href="#${h.id}"${h.lang ? ` lang="${h.lang}"` : ""}>${esc(h.text)}</a>${h.children?.length ? tocList(h.children) : ""}</li>`).join("")}</ul>`;
}
function tocDetails(lang, headings) {
  return headings.length ? `<details data-toc><summary>${esc(ui[lang].contents)}</summary>${tocList(headings)}</details>\n` : "";
}

// ---------------------------------------------------------------- the shell, taken from a built page
function shellOf(lang) {
  const file = path.join(DIST, lang === "nl" ? "nl/agents/index.html" : "agents/index.html");
  const h = fs.readFileSync(file, "utf8");
  const a = h.indexOf('<div class="frame">');
  const b = h.indexOf("<div data-corners");
  return { head: h.slice(0, a), tail: h.slice(b) };
}

function tree(lang, current) {
  const t = ui[lang], T = titles[lang], pre = `${LIVE}/${lang === "nl" ? "nl/" : ""}`;
  const link = (href, text, cur) => `<a href="${href}"${cur ? ' aria-current="page"' : ""}><span>${esc(text)}</span></a>`;
  const kids = [
    ["reference", "index.html"], ["skills", `${pre}skills/`], ["agents", `${pre}agents/`], ["hooks", "hooks-real.html"], ["manifests", "manifests-real.html"],
  ].map(([k, href]) => `<li>${link(k === "reference" ? "index.html" : href, T[k], k === current)}</li>`).join("");
  return `<div class="frame"><div class="side-left"><nav data-nav="pages" aria-label="${esc(t.pagesNav)}"><p class="panel-label" aria-hidden="true">${esc(t.pagesNav)}</p><ul class="top-level"><li><a href="${pre}" class="large"><span>${esc(t.home)}</span></a></li><li><a href="${pre}getting-started/" class="large"><span>${esc(t.gettingStarted)}</span></a></li><li><a href="${pre}branding/" class="large"><span>${esc(t.branding)}</span></a></li><li><details open><summary><span class="group-label"><span class="large">${esc(T.reference)}</span></span></summary><sl-sidebar-restore data-index="0"></sl-sidebar-restore><ul>${kids}</ul></details></li></ul></nav></div>`;
}

function page(lang, key, state, body) {
  const t = ui[lang], T = titles[lang], { head, tail } = shellOf(lang);
  const other = lang === "nl" ? "en" : "nl";
  const file = `${key === "reference" ? "index" : key}${state && key !== "reference" ? `-${state}` : ""}.html`;
  const title = T[key];
  const pre = `${LIVE}/${lang === "nl" ? "nl/" : ""}`;
  const to = (k) => (k === "hooks" || k === "manifests" ? `${k}-${state === "growth" ? "growth" : "real"}.html` : `${LIVE}/${lang === "nl" ? "nl/" : ""}${k}/`);
  const seeAlso = key === "reference"
    ? `<li><a href="${pre}getting-started/">${esc(t.gettingStarted)}</a></li>`
    : (key === "hooks" ? ["manifests", "reference"] : ["hooks", "reference"]).map((k) => `<li><a href="${k === "reference" ? "index.html" : to(k)}">${esc(T[k])}</a></li>`).join("");
  const pagLink = (k, rel, label) => `<a href="${to(k)}" rel="${rel}"><small>${esc(label)}</small> <span>${esc(T[k])}</span></a>`;
  const pag = key === "reference"
    ? `<a href="${pre}branding/" rel="prev"><small>${esc(t.prev)}</small> <span>${esc(t.branding)}</span></a>${pagLink("skills", "next", t.next)}`
    : key === "hooks" ? pagLink("agents", "prev", t.prev) + pagLink("manifests", "next", t.next) : pagLink("hooks", "prev", t.prev);
  const crumbs = key === "reference"
    ? `<li><a href="${pre}">${esc(t.home)}</a></li><li aria-current="page">${esc(T.reference)}</li>`
    : `<li><a href="${pre}">${esc(t.home)}</a></li><li><a href="index.html">${esc(T.reference)}</a></li><li aria-current="page">${esc(title)}</li>`;
  const sideRight = body.headings.length ? `<div class="side-right"><nav data-nav="contents" aria-labelledby="contents-label"><p class="panel-label" id="contents-label">${esc(t.contents)}</p>${tocList(body.headings)}</nav></div>` : "";
  const main = `<main data-pagefind-body lang="${lang}" dir="ltr"><nav data-nav="breadcrumb" aria-label="${esc(t.breadcrumb)}"><span data-dots aria-hidden="true"><i></i><i></i><i></i></span><ol>${crumbs}</ol></nav>${lang === "nl" ? `<p data-draft-notice>${esc(t.draft)}</p>` : ""}<h1 id="_top">${esc(title)}</h1><div data-page-body data-page="${key}">${body.html}</div><nav data-nav="see-also" aria-label="${esc(t.seeAlso)}"><p aria-hidden="true" data-see-also-label>${esc(t.seeAlso)}</p><ul>${seeAlso}</ul></nav><div class="pagination">${pag}</div><footer>${esc(t.footer)}</footer></main>`;
  let h = head
    .replace(/<link rel="(canonical|alternate|sitemap)"[^>]*>/g, "")
    .replace(/<link rel="shortcut icon"[^>]*>/, "")
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} - Agent plugins (prototype)</title>`)
    .replace(/<meta (property|name)="(og|twitter):[^>]*>/g, "")
    .replace(/<link rel="stylesheet" href="[^"]*print[^"]*" media="print">/, "")
    .replace(/<link rel="stylesheet" href="[^"]*middleware[^"]*">/, '<link rel="stylesheet" href="../assets/site.css"><link rel="stylesheet" href="../assets/proto.css">')
    .replace(/<nav data-nav="site" aria-label="[^"]*"><a href="[^"]*">/, (m) => m.replace(/href="[^"]*"/, `href="${pre}"`))
    .replace(/<a href="[^"]*" data-lang="en"/, `<a href="${lang === "en" ? file : `../en/${file}`}" data-lang="en"`)
    .replace(/<a href="[^"]*" data-lang="nl"/, `<a href="${lang === "nl" ? file : `../nl/${file}`}" data-lang="nl"`);
  return { file, html: h + tree(lang, key) + main + sideRight + "</div>" + tail };
}

// ---------------------------------------------------------------- assets
function assets() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, "assets/fonts"), { recursive: true });
  const cssFile = fs.readdirSync(path.join(DIST, "_astro")).find((f) => /^middleware.*\.css$/.test(f));
  let css = fs.readFileSync(path.join(DIST, "_astro", cssFile), "utf8");
  css = css.replace(/,url\([^)]*\.woff\)format\("woff"\)/g, "").replace(/url\(\/agent-plugins\/_astro\/([^)]*)\)/g, "url(fonts/$1)");
  fs.writeFileSync(path.join(OUT, "assets/site.css"), css);
  for (const f of fs.readdirSync(path.join(DIST, "_astro"))) {
    if (/\.woff2$/.test(f) && /-latin-|wdth-normal/.test(f) && !/latin-ext|vietnamese/.test(f)) fs.copyFileSync(path.join(DIST, "_astro", f), path.join(OUT, "assets/fonts", f));
  }
  fs.copyFileSync(path.join(here, "proto.css"), path.join(OUT, "assets/proto.css"));
}

// ---------------------------------------------------------------- run
assets();
const written = [];
for (const lang of ["en", "nl"]) {
  fs.mkdirSync(path.join(OUT, lang), { recursive: true });
  const emit = (key, state, body) => {
    const p = page(lang, key, state, body);
    fs.writeFileSync(path.join(OUT, lang, p.file), p.html);
    written.push(`${lang}/${p.file}`);
  };
  emit("reference", null, overviewBody(lang));
  for (const [state, data] of Object.entries(states.hooks)) emit("hooks", state, hooksBody(lang, data));
  for (const [state, data] of Object.entries(states.manifests)) emit("manifests", state, manifestsBody(lang, data));
}
fs.writeFileSync(path.join(OUT, "pages.json"), JSON.stringify(written, null, 1));
fs.writeFileSync(path.join(OUT, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prototype 494: Hooks and Manifests</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem}h2{margin-top:2rem}td,th{padding:.2rem 1rem .2rem 0;text-align:left}</style>
<h1>Hooks and Manifests: prototype</h1>
<p>Static pages in the site's own shell, fonts and three looks. Use the Look and theme controls in the top bar; EN / NL switch the language. Links to pages that already exist point to the live site.</p>
<h2>Where the pages sit</h2><p><a href="en/index.html">Reference overview</a> (<a href="nl/index.html">NL</a>): two new sections, Hooks and Manifests, after Skills and Agents. The page tree lists Reference, Skills, Agents, Hooks, Manifests.</p>
<h2>States</h2><table><tr><th>Page<th>State<th>EN<th>NL</tr>
${written.filter((w) => w.startsWith("en/") && !w.endsWith("index.html")).map((w) => { const f = w.slice(3); const [pg, st] = f.replace(".html", "").split("-"); return `<tr><td>${pg}<td>${st}<td><a href="en/${f}">en</a><td><a href="nl/${f}">nl</a></tr>`; }).join("\n")}
</table></html>`);
console.log(`${written.length} pages in ${path.relative(REPO, OUT)}`);
