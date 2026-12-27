// Item 494: the generated Hooks and Manifests pages under Reference (English and Dutch), built from plugins/*/hooks/hooks.json and
// plugins/*/.claude-plugin/plugin.json. Expected values are computed from the files (oracle-plugins.mjs), never typed in. Fixtures
// build the real site source against a plugins folder in a temp directory through PLUGINS_DIR; nothing under plugins/ is touched.
// Targeted depth: the states (real, thin, growth, empty), a change that needs no site edit, the draft notice, the three looks on
// one markup, a bad file that fails the build. The page tree and the overview are pinned in section.test.mjs, every page of the
// tree is checked in pages.test.mjs, and contrast of every route in look.test.mjs and looks.test.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BASE, PLUGINS, realBuild, buildSite, serve, launch, scratch, PAGE_HELPERS } from "./lib.mjs";
import { expectedHooks, expectedManifests, expectedHookCounts, slug } from "./oracle-plugins.mjs";

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

const ROUTE = {
  en: { hooks: `${BASE}/hooks/`, manifests: `${BASE}/manifests/`, reference: `${BASE}/reference/` },
  nl: { hooks: `${BASE}/nl/hooks/`, manifests: `${BASE}/nl/manifests/`, reference: `${BASE}/nl/reference/` },
};

// ---------- reading a built page ----------
async function read(dist, route, { width = 1280, look, colorScheme = "light" } = {}) {
  const srv = await serve(dist);
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme });
  if (look) await ctx.addInitScript((l) => localStorage.setItem("site-look", l), look);
  try {
    const page = await ctx.newPage();
    const r = await page.goto(srv.origin + route);
    assert.equal(r.status(), 200, route);
    return await page.evaluate(() => {
      const t = (e) => e.textContent.trim().replace(/\s+/g, " ");
      const main = document.querySelector("main");
      const body = main.querySelector("[data-page-body]");
      const q = (e, s) => e.querySelector(s);
      return {
        lang: document.documentElement.lang,
        look: document.documentElement.dataset.look ?? null,
        h1: t(main.querySelector("h1")),
        text: main.innerText,
        bodyHtml: body.innerHTML,
        counts: Object.fromEntries([...main.querySelectorAll("[data-count]")].map((e) => [e.dataset.count, e.textContent])),
        countEls: [...main.querySelectorAll("[data-count]")].map((e) => e.dataset.count),
        draftNotices: main.querySelectorAll("[data-draft-notice]").length,
        englishNote: [...main.querySelectorAll('p[data-field="english-note"]')].map(t),
        empty: [...main.querySelectorAll('p[data-field="empty"]')].map(t),
        contents: [...document.querySelectorAll("nav[data-nav=contents] a")].map((a) => a.getAttribute("href")),
        overflow: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth },
        sections: [...main.querySelectorAll("section[data-plugin-section]")].map((s) => ({
          id: q(s, "h2").id, h2: t(q(s, "h2")), h2Lang: q(s, "h2").getAttribute("lang"),
          // hooks page
          events: [...s.querySelectorAll("[data-hook-event]")].map((a) => ({
            event: a.dataset.event, h3: t(q(a, "h3")), h3Id: q(a, "h3").id, h3Lang: q(a, "h3").getAttribute("lang"),
            groups: [...a.querySelectorAll("[data-hook-group]")].map((g) => {
              const head = q(g, ":scope > dl");
              return {
                chips: [...head.querySelectorAll("[data-chips] code")].map(t),
                values: [...head.querySelectorAll("dd > code[data-value]")].map(t),
                none: !!head.querySelector("[data-value-none]"),
                hooks: [...g.querySelectorAll("[data-hook]")].map((h) => ({
                  type: h.dataset.type,
                  command: q(h, '[data-field="command"]') ? q(h, '[data-field="command"]').textContent : null,
                  commandLang: q(h, '[data-field="command"]')?.getAttribute("lang") ?? null,
                  prompt: q(h, '[data-field="prompt"]') ? q(h, '[data-field="prompt"]').textContent : null,
                  timeout: q(h, '[data-field="timeout"]') ? t(q(h, '[data-field="timeout"]')) : null,
                })),
              };
            }),
          })),
          // manifests page
          manifest: s.hasAttribute("data-manifest-entry"),
          description: q(s, ':scope > [data-field="description"]') ? t(q(s, ':scope > [data-field="description"]')) : null,
          dd: [...s.querySelectorAll(":scope > dl > dd")].map((d) => ({
            text: t(d), hrefs: [...d.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
            chips: [...d.querySelectorAll("[data-chips] code")].map(t), chipLinks: [...d.querySelectorAll("[data-chips] a")].map((a) => a.getAttribute("href")),
          })),
          dt: [...s.querySelectorAll(":scope > dl > dt")].map(t),
          text: t(s),
        })),
      };
    });
  } finally { await ctx.close(); await srv.close(); }
}

// ---------- what the Hooks page must show, from the files ----------
function assertHooksPage(p, dir, where) {
  const exp = expectedHooks(dir);
  assert.deepEqual(p.sections.map((s) => s.h2), exp.map((e) => e.plugin), `${where}: one section per plugin that has hooks, by folder name, none for others`);
  exp.forEach((pl, i) => {
    const s = p.sections[i], at = `${where} ${pl.plugin}`;
    assert.equal(s.id, slug(pl.plugin), `${at}: h2 id`);
    assert.deepEqual(s.events.map((e) => e.event), pl.events.map((e) => e.event), `${at}: events in file order`);
    pl.events.forEach((ev, j) => {
      const pe = s.events[j], ae = `${at}/${ev.event}`;
      assert.equal(pe.h3, ev.event, `${ae}: h3`);
      assert.equal(pe.h3Id, slug(`${pl.plugin}-${ev.event}`), `${ae}: h3 id`);
      assert.equal(pe.groups.length, ev.groups.length, `${ae}: one box per matcher group`);
      ev.groups.forEach((g, k) => {
        const pg = pe.groups[k], ag = `${ae} group ${k}`;
        if (g.matcher === null) { assert.ok(pg.none, `${ag}: no matcher shows as none`); assert.deepEqual(pg.chips.concat(pg.values), [], ag); }
        else {
          assert.ok(!pg.none, `${ag}: a matcher is shown`);
          // a plain list of names split on | is chips; any other text (a pattern, *) is one value
          if (/^[A-Za-z0-9_]+(\|[A-Za-z0-9_]+)*$/.test(g.matcher)) assert.deepEqual(pg.chips, g.matcher.split("|"), `${ag}: chips`);
          else assert.deepEqual([pg.chips, pg.values], [[], [g.matcher]], `${ag}: one value, not split`);
        }
        assert.equal(pg.hooks.length, g.hooks.length, `${ag}: one entry per hook`);
        g.hooks.forEach((h, m) => {
          const ph = pg.hooks[m], ah = `${ag} hook ${m}`;
          assert.equal(ph.type, h.type, `${ah}: type`);
          assert.equal(ph.command, h.type === "command" ? h.command : null, `${ah}: the command exactly as written`);
          assert.equal(ph.prompt, h.type === "prompt" ? h.prompt : null, `${ah}: the prompt exactly as written`);
          if (h.timeout === null) assert.equal(ph.timeout, null, `${ah}: no timeout row without a timeout`);
          else assert.match(ph.timeout, new RegExp(`\\b${h.timeout}\\b`), `${ah}: timeout`);
        });
      });
    });
  });
  assertHookCounts(p, dir, where);
  const text = p.text;
  assert.doesNotMatch(text, /\bundefined\b|\bnull\b|\[object|NaN/, `${where}: no placeholder text`);
  const ids = [...p.sections.map((s) => s.id), ...p.sections.flatMap((s) => s.events.map((e) => e.h3Id))];
  assert.equal(new Set(ids).size, ids.length, `${where}: ids unique`);
  for (const id of ids) assert.ok(p.contents.includes(`#${id}`), `${where}: #${id} reachable from the contents list`);
}

function assertHookCounts(p, dir, where) {
  const exp = expectedHookCounts(dir);
  assert.deepEqual([...p.countEls].sort(), ["hook-plugins", "hooks"], `${where}: each count shown once, no others`);
  for (const n of ["hooks", "hook-plugins"]) {
    assert.match(p.counts[n], /^\d+$/, `${where}: data-count=${n} holds only the number`);
    assert.equal(Number(p.counts[n]), exp[n], `${where}: ${n} equals the number computed from the files`);
  }
}

// ---------- what the Manifests page must show, from the files ----------
function assertManifestsPage(p, dir, where) {
  const exp = expectedManifests(dir);
  assert.deepEqual(p.sections.map((s) => s.h2), exp.map((m) => m.name), `${where}: one section per manifest, by name`);
  assert.ok(p.sections.every((s) => s.manifest), `${where}: every section is a manifest entry`);
  exp.forEach((m, i) => {
    const s = p.sections[i], at = `${where} ${m.name}`;
    assert.equal(s.id, slug(m.name), `${at}: h2 id`);
    assert.equal(s.description, m.description === null ? null : m.description.trim().replace(/\s+/g, " "), `${at}: description`);
    const has = (v) => s.dd.some((d) => d.text.includes(v));
    for (const [what, v] of [["version", m.version], ["domain", m.domain], ["license", m.license]]) if (v !== null) assert.ok(has(v.trim().replace(/\s+/g, " ")), `${at}: ${what} shown`);
    if (m.author) {
      assert.ok(has(m.author.name), `${at}: author name shown`);
      if (m.author.url) assert.ok(s.dd.some((d) => d.hrefs.includes(m.author.url)), `${at}: author name links to its url`);
      if (m.author.email) assert.ok(s.dd.some((d) => d.hrefs.includes(`mailto:${m.author.email}`)), `${at}: author email is a mailto link`);
    }
    for (const [what, v] of [["homepage", m.homepage], ["repository", m.repository]]) if (v !== null) assert.ok(s.dd.some((d) => d.hrefs.includes(v)), `${at}: ${what} is a link to ${v}`);
    for (const [what, list] of [["dependencies", m.dependencies], ["keywords", m.keywords]]) {
      if (list.length > 0) assert.ok(s.dd.some((d) => JSON.stringify(d.chips) === JSON.stringify(list)), `${at}: ${what} as chips, in file order`);
    }
    // a dependency that is another manifest of the page links to its section, others are plain
    const names = new Set(exp.map((x) => slug(x.name)));
    const depDd = s.dd.find((d) => m.dependencies.length > 0 && JSON.stringify(d.chips) === JSON.stringify(m.dependencies));
    if (depDd) assert.deepEqual(depDd.chipLinks, m.dependencies.filter((d) => names.has(slug(d))).map((d) => `#${slug(d)}`), `${at}: links only to manifests on this page`);
    // a row whose field is absent is not drawn: no row has an empty value
    assert.equal(s.dt.length, s.dd.length, `${at}: one label per value`);
    assert.ok(s.dd.every((d) => d.text.length > 0), `${at}: no empty row`);
  });
  assert.deepEqual(p.countEls, ["plugins"], `${where}: the count is shown once, no others`);
  assert.match(p.counts.plugins, /^\d+$/);
  assert.equal(Number(p.counts.plugins), exp.length, `${where}: plugins equals the number of manifests`);
  assert.doesNotMatch(p.text, /\bundefined\b|\bnull\b|\[object|NaN/, `${where}: no placeholder text`);
  for (const s of p.sections) assert.ok(p.contents.includes(`#${s.id}`), `${where}: #${s.id} reachable from the contents list`);
}

// ---------- fixture plugin folders ----------
const write = (dir, rel, content) => {
  const f = path.join(dir, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, typeof content === "string" ? content : `${JSON.stringify(content, null, 2)}\n`);
};
// The site needs at least one skill and one agent to build; every fixture carries them.
const base = (dir) => {
  write(dir, "alpha/skills/one/SKILL.md", "---\nname: one\ndescription: Skill one.\n---\n# body\n");
  write(dir, "alpha/agents/a.md", "---\nname: a\ndescription: Agent a.\n---\n# body\n");
};
const LONG = `bash "\${CLAUDE_PLUGIN_ROOT}"/scripts/some-very-long-script-name-for-the-check.sh --config /Users/someone/Projects/portfolio/agent-plugins/plugins/factory/config/settings-long-name.json --output "/tmp/some long output folder/result-file-name-that-is-long.txt"`;
const GROWTH_HOOKS = {
  hooks: {
    PreToolUse: [
      { matcher: "Read|Grep|Glob|Bash|Edit|Write", hooks: [{ type: "command", command: 'bash "${CLAUDE_PLUGIN_ROOT}"/scripts/guard-memory.sh' }] },
      { matcher: "mcp__.*", hooks: [{ type: "command", command: LONG, timeout: 30 }, { type: "command", command: "echo second", timeout: 5 }] },
      { hooks: [{ type: "command", command: "echo no matcher at all" }] },
    ],
    PostToolUse: [{ matcher: "*", hooks: [{ type: "command", command: "echo post" }] }],
    SessionStart: [{ hooks: [{ type: "prompt", prompt: "Summarise the open work for the person.", timeout: 20 }] }],
    Stop: [{ hooks: [{ type: "http", url: "https://example.invalid/hook" }] }],
    Notification: [],
  },
};
const growthPlugins = () => {
  const dir = scratch("plugins-hm-growth-");
  base(dir);
  write(dir, "alpha/hooks/hooks.json", GROWTH_HOOKS);
  write(dir, "alpha/.claude-plugin/plugin.json", {
    name: "alpha", version: "1.2.3", description: `${"A long description that runs over several lines of the page. ".repeat(7)}`.trim(),
    domain: "Testing the pages with a domain that is long enough to wrap on a phone and not break the layout.",
    author: { name: "Author With A Rather Long Name That Goes On And On", url: "https://example.invalid/author", email: "author@example.invalid" },
    homepage: "https://example.invalid/home/with/a/long/path/that/keeps/going/and/going", repository: { url: "https://example.invalid/org/repo" },
    license: "MIT", dependencies: ["beta", "outside", "gamma"], keywords: Array.from({ length: 16 }, (_, i) => `keyword-${i + 1}`),
    minClaudeCodeVersion: "2.0.0", settings: { ignored: true },
  });
  write(dir, "beta/.claude-plugin/plugin.json", { name: "beta", description: "Only a name and a description." });
  write(dir, "beta/hooks/hooks.json", { hooks: { SessionStart: [{ hooks: [{ type: "command", command: "echo beta" }] }] } });
  write(dir, "gamma/.claude-plugin/plugin.json", { name: "gamma", license: "Apache-2.0", keywords: ["x"], author: "Plain String Author" });
  write(dir, "gamma/hooks/hooks.json", { hooks: {} });
  return dir;
};
let grown;
const growth = () => {
  if (!grown) {
    const dir = growthPlugins();
    const b = buildSite({ plugins: dir });
    assert.equal(b.status, 0, b.out.slice(-1500));
    grown = { dir, dist: b.dist };
  }
  return grown;
};

// ---------- the real plugins: routes, the real states ----------
test("the Hooks and Manifests pages are built in English and Dutch at their routes", async () => {
  const dist = realBuild();
  for (const lang of ["en", "nl"]) for (const page of ["hooks", "manifests"]) {
    const rel = `${lang === "nl" ? "nl/" : ""}${page}/index.html`;
    assert.ok(fs.existsSync(path.join(dist, rel)), `${rel} is built`);
    const p = await read(dist, ROUTE[lang][page]);
    assert.equal(p.lang, lang);
  }
});

test("real plugins: the Hooks page lists every hook of plugins/*/hooks/hooks.json, in file order, counts from the files", async () => {
  const dist = realBuild();
  assert.ok(expectedHookCounts().hooks >= 1, "control: the repository has at least one hook, so the checks below are not vacuous");
  assertHooksPage(await read(dist, ROUTE.en.hooks), PLUGINS, "en/hooks");
});

test("real plugins: the Manifests page lists every plugins/*/.claude-plugin/plugin.json, by name, with its fields", async () => {
  const dist = realBuild();
  assert.ok(expectedManifests().length >= 2, "control: several real manifests");
  assertManifestsPage(await read(dist, ROUTE.en.manifests), PLUGINS, "en/manifests");
});

test("real plugins, Dutch: same entries as English, plugin text marked lang=en, labels Dutch, one note, the draft notice; English has no notice", async () => {
  const dist = realBuild();
  for (const page of ["hooks", "manifests"]) {
    const en = await read(dist, ROUTE.en[page]), nl = await read(dist, ROUTE.nl[page]);
    assert.equal(nl.lang, "nl");
    assert.equal(nl.draftNotices, 1, `${page}: the Dutch page is a draft`);
    assert.equal(en.draftNotices, 0, `${page}: the English page is not`);
    assert.equal(nl.englishNote.length, 1, `${page}: one visible sentence saying the entries are English`);
    assert.deepEqual(en.englishNote, [], `${page}: none on the English page`);
    assert.notEqual(nl.englishNote[0], en.text);
    const noLang = (e) => ({ ...e, h3Lang: null, groups: e.groups.map((g) => ({ ...g, hooks: g.hooks.map((h) => ({ ...h, commandLang: null })) })) });
    const sig = (p) => JSON.stringify(p.sections.map((s) => [s.id, s.h2, s.events.map(noLang), s.description, s.dd.map((d) => d.text), s.dd.map((d) => d.hrefs)]));
    assert.equal(sig(nl), sig(en), `${page}: same entries, order, ids and plugin text in both languages`);
    assert.ok(nl.sections.every((s) => s.h2Lang === "en"), `${page}: plugin names are marked lang=en`);
    assert.ok(en.sections.every((s) => s.h2Lang === null), `${page}: no lang on plugin text in English`);
    for (const s of nl.sections) for (const e of s.events) assert.equal(e.h3Lang, "en", `${page}: event names are marked lang=en`);
    assert.notEqual(nl.text.split("\n").find((l) => /\d/.test(l)), en.text.split("\n").find((l) => /\d/.test(l)), `${page}: the count sentence is Dutch`);
  }
  assertHooksPage(await read(dist, ROUTE.nl.hooks), PLUGINS, "nl/hooks");
  assertManifestsPage(await read(dist, ROUTE.nl.manifests), PLUGINS, "nl/manifests");
});

// ---------- fixtures: growth, a change without a site edit, empty ----------
test("growth fixture: several events, matcher forms, a prompt, a timeout, a 190-character command, an unknown type; counts follow the files", async () => {
  const { dir, dist } = growth();
  for (const lang of ["en", "nl"]) {
    const p = await read(dist, ROUTE[lang].hooks);
    assertHooksPage(p, dir, `${lang}/hooks growth`);
    assert.deepEqual(p.sections.map((s) => s.h2), ["alpha", "beta"], "gamma has no hooks and gets no section");
    const alpha = p.sections[0];
    assert.deepEqual(alpha.events.map((e) => e.event), ["PreToolUse", "PostToolUse", "SessionStart", "Stop"], "an event with an empty list is left out");
    assert.equal(alpha.events[0].groups.length, 3, "three boxes under one event");
    assert.equal(alpha.events[0].groups[1].hooks.length, 2, "two hooks in one box");
    assert.equal(expectedHookCounts(dir).hooks, 8, "fixture sanity: alpha 4 + 1 + 1 + 1, beta 1");
  }
});

test("growth fixture: the Manifests page shows every field the file has, nothing for the fields it lacks", async () => {
  const { dir, dist } = growth();
  for (const lang of ["en", "nl"]) {
    const p = await read(dist, ROUTE[lang].manifests);
    assertManifestsPage(p, dir, `${lang}/manifests growth`);
    const by = Object.fromEntries(p.sections.map((s) => [s.h2, s]));
    assert.equal(by.beta.dt.length, 0, "a manifest with only a name and a description has no field list");
    assert.equal(by.alpha.dd.filter((d) => d.chips.length === 16).length, 1, "sixteen keywords");
    assert.ok(by.alpha.text.includes("minClaudeCodeVersion") && by.alpha.text.includes("2.0.0"), "an unknown string field shows with its raw key");
    assert.ok(!by.alpha.text.includes("ignored"), "an object field is not shown");
    assert.deepEqual(by.alpha.dd.find((d) => d.chipLinks.length > 0).chipLinks, ["#beta", "#gamma"], "dependencies that are manifests of the page link; the other does not");
    assert.ok(by.gamma.text.includes("Plain String Author"), "an author given as a plain string is shown");
  }
});

test("a change to a plugin file changes the pages with no edit to the site (rebuild of a copy of the fixture)", async () => {
  const { dir: d0, dist: dist0 } = growth();
  const before = await read(dist0, ROUTE.en.hooks), beforeM = await read(dist0, ROUTE.en.manifests);
  const dir = scratch("plugins-hm-change-");
  fs.cpSync(d0, dir, { recursive: true });
  const was = expectedHookCounts(dir);
  // hooks: change a command, add an event to a plugin, add a hook to a plugin that had none (gamma), remove an event
  const hooks = JSON.parse(fs.readFileSync(path.join(dir, "alpha/hooks/hooks.json"), "utf8"));
  hooks.hooks.PostToolUse[0].hooks[0].command = "echo changed command";
  hooks.hooks.PreCompact = [{ matcher: "manual", hooks: [{ type: "command", command: "echo precompact", timeout: 7 }] }];
  delete hooks.hooks.Stop;
  write(dir, "alpha/hooks/hooks.json", hooks);
  write(dir, "gamma/hooks/hooks.json", { hooks: { SessionEnd: [{ hooks: [{ type: "command", command: "echo gamma" }] }] } });
  // manifests: change a field, add a field, remove a field, add a plugin
  const m = JSON.parse(fs.readFileSync(path.join(dir, "alpha/.claude-plugin/plugin.json"), "utf8"));
  m.version = "9.9.9"; m.description = "A changed description."; delete m.license; m.keywords = ["only-one"];
  write(dir, "alpha/.claude-plugin/plugin.json", m);
  write(dir, "delta/.claude-plugin/plugin.json", { name: "delta", description: "A new plugin.", version: "0.0.1" });
  const now = expectedHookCounts(dir);
  assert.notDeepEqual(now, was, "fixture sanity: the counts change");
  const b = buildSite({ plugins: dir });
  assert.equal(b.status, 0, b.out.slice(-1500));
  const p = await read(b.dist, ROUTE.en.hooks), pm = await read(b.dist, ROUTE.en.manifests);
  assertHooksPage(p, dir, "rebuilt hooks");
  assertManifestsPage(pm, dir, "rebuilt manifests");
  assert.notDeepEqual(p.sections, before.sections, "the Hooks page changed");
  assert.notDeepEqual(pm.sections, beforeM.sections, "the Manifests page changed");
  assert.deepEqual(p.sections.map((s) => s.h2), ["alpha", "beta", "gamma"], "gamma now has a hook and a section");
  assert.ok(p.sections[0].events.some((e) => e.event === "PreCompact") && !p.sections[0].events.some((e) => e.event === "Stop"));
  assert.ok(pm.sections.some((s) => s.h2 === "delta"), "the new plugin has its section");
  assert.equal(Number(pm.counts.plugins), Number(beforeM.counts.plugins) + 1);
  assert.equal(Number(p.counts["hook-plugins"]), 3);
});

test("empty fixture: no hooks and no manifests anywhere still builds; both pages say so with zero counts", async () => {
  const dir = scratch("plugins-hm-empty-");
  base(dir);
  const b = buildSite({ plugins: dir });
  assert.equal(b.status, 0, b.out.slice(-1500));
  for (const lang of ["en", "nl"]) {
    const h = await read(b.dist, ROUTE[lang].hooks), m = await read(b.dist, ROUTE[lang].manifests);
    assertHooksPage(h, dir, `${lang}/hooks empty`);
    assertManifestsPage(m, dir, `${lang}/manifests empty`);
    assert.deepEqual([h.counts.hooks, h.counts["hook-plugins"], m.counts.plugins], ["0", "0", "0"]);
    assert.equal(h.empty.length, 1, "Hooks: a note says there are none");
    assert.equal(h.sections.length + m.sections.length, 0);
    assert.deepEqual(h.contents, [], "no On this page list without sections");
  }
});

// ---------- the three looks: one markup, a different look ----------
test("the three looks apply to both pages: the markup is the same, the look attribute and the style differ, light and dark", async () => {
  const dist = realBuild();
  for (const route of [ROUTE.en.hooks, ROUTE.en.manifests, ROUTE.nl.hooks]) {
    const seen = {};
    for (const theme of ["light", "dark"]) for (const look of ["g", "d", "a"]) seen[`${look}-${theme}`] = await read(dist, route, { look, colorScheme: theme });
    for (const [k, p] of Object.entries(seen)) assert.equal(p.look, k.split("-")[0], `${route} ${k}: the look is applied`);
    const markup = new Set(Object.values(seen).map((p) => p.bodyHtml));
    assert.equal(markup.size, 1, `${route}: the same page body in every look and theme`);
  }
  // the style: a hook box, a command and a heading get a different look in each look (computed style signature)
  const sig = async (look, theme) => {
    const srv = await serve(dist);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: theme });
    await ctx.addInitScript((l) => localStorage.setItem("site-look", l), look);
    try {
      const page = await ctx.newPage();
      await page.goto(srv.origin + ROUTE.en.hooks);
      await page.evaluate(PAGE_HELPERS);
      return await page.evaluate(() => {
        const cs = (s, ps) => { const e = document.querySelector(s); const c = getComputedStyle(e); return ps.map((p) => c.getPropertyValue(p)).join(" | "); };
        return [
          cs("[data-hook-group]", ["background-color", "border-top-width", "border-top-style", "border-top-color", "border-left-width", "border-left-color", "padding-left"]),
          cs('[data-field="command"]', ["background-color", "font-family", "border-top-width", "border-top-left-radius"]),
          cs("main h2", ["font-family", "font-weight", "color"]),
        ];
      });
    } finally { await ctx.close(); await srv.close(); }
  };
  for (const theme of ["light", "dark"]) {
    const s = { g: await sig("g", theme), d: await sig("d", theme), a: await sig("a", theme) };
    for (const [i, what] of [[0, "the hook box"], [2, "the plugin heading"]]) {
      assert.equal(new Set(Object.values(s).map((x) => x[i])).size, 3, `${theme}: ${what} is styled differently in each look: ${JSON.stringify(Object.values(s).map((x) => x[i]))}`);
    }
    // the direction: G and A draw the box, D draws no box, only a rule at its left edge
    const top = (x) => x[0].split(" | ")[1], left = (x) => x[0].split(" | ")[4];
    assert.deepEqual([top(s.g), top(s.a)], ["1px", "1px"], `${theme}: G and A draw a box around a hook group`);
    assert.equal(top(s.d), "0px", `${theme}: D draws no box`);
    assert.notEqual(left(s.d), "0px", `${theme}: D rules the left edge`);
    assert.equal(new Set(Object.values(s).map((x) => x[1])).size >= 2, true, `${theme}: the command is styled differently in at least one look`);
  }
});

test("no horizontal overflow and no scrollbar on a phone or a desktop, in every look, light and dark, English and Dutch, with the growth data", async () => {
  const { dist } = growth();
  for (const route of [ROUTE.en.hooks, ROUTE.nl.hooks, ROUTE.en.manifests, ROUTE.nl.manifests]) {
    for (const width of [390, 1280]) for (const look of ["g", "d", "a"]) for (const theme of ["light", "dark"]) {
      const p = await read(dist, route, { width, look, colorScheme: theme });
      assert.ok(p.overflow.sw <= p.overflow.cw, `${route} ${look} ${theme} ${width}px: page ${p.overflow.sw} wider than window ${p.overflow.cw}`);
    }
  }
});

// ---------- a bad file fails the build and names the file ----------
const badBuild = (mutate) => {
  const dir = scratch("plugins-hm-bad-");
  base(dir);
  write(dir, "beta/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo ok" }] }] } });
  write(dir, "beta/.claude-plugin/plugin.json", { name: "beta", description: "ok" });
  mutate(dir);
  return { dir, ...buildSite({ plugins: dir }) };
};
for (const [what, rel, mutate] of [
  ["a hooks.json that is not JSON", "beta/hooks/hooks.json", (d) => write(d, "beta/hooks/hooks.json", "{ not json")],
  ["a plugin.json that is not JSON", "beta/.claude-plugin/plugin.json", (d) => write(d, "beta/.claude-plugin/plugin.json", '{"name": "beta",}')],
  ["a hooks.json that cannot be read (it is a folder)", "beta/hooks/hooks.json", (d) => { fs.rmSync(path.join(d, "beta/hooks/hooks.json")); fs.mkdirSync(path.join(d, "beta/hooks/hooks.json")); }],
  ["a plugin.json that cannot be read (it is a folder)", "beta/.claude-plugin/plugin.json", (d) => { fs.rmSync(path.join(d, "beta/.claude-plugin/plugin.json")); fs.mkdirSync(path.join(d, "beta/.claude-plugin/plugin.json")); }],
  ["a hooks.json whose hook has no type", "beta/hooks/hooks.json", (d) => write(d, "beta/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ command: "echo" }] }] } })],
  ["a plugin.json with no name", "beta/.claude-plugin/plugin.json", (d) => write(d, "beta/.claude-plugin/plugin.json", { description: "no name" })],
]) {
  test(`${what} fails the build and names the file`, () => {
    const b = badBuild(mutate);
    assert.notEqual(b.status, 0, "the build fails");
    assert.ok(b.out.includes(rel), `the message names ${rel}:\n${b.out.slice(-1200)}`);
    assert.ok(!fs.existsSync(path.join(b.dist, "hooks", "index.html")), "no partial site is left");
  });
}

test("a file mode that denies reading fails the build and names the file (skipped when run as root)", { skip: process.getuid?.() === 0 }, () => {
  const b = badBuild((d) => fs.chmodSync(path.join(d, "beta/hooks/hooks.json"), 0o000));
  assert.notEqual(b.status, 0);
  assert.ok(b.out.includes("beta/hooks/hooks.json"), b.out.slice(-1200));
});
