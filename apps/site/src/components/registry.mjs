// Component pages of the page tree: per key, the body component, the headings its contents list shows and its props.
// Contracts: contracts/188-page-tree.md section 4, contracts/225-reference-section.md section 2. The headings and the body
// read the same data, so they cannot drift.
import Home from "./Home.astro";
import ReferenceOverview from "./ReferenceOverview.astro";
import SkillsBody from "./SkillsBody.astro";
import AgentsBody from "./AgentsBody.astro";
import HooksBody from "./HooksBody.astro";
import ManifestsBody from "./ManifestsBody.astro";
import { ui } from "../i18n/ui.mjs";
import { getModel } from "../lib/pages.mjs";
import { loadSkills } from "../lib/skills.mjs";
import { loadAgents } from "../lib/agents.mjs";
import { loadHooks, countHooks } from "../lib/hooks.mjs";
import { loadManifests } from "../lib/manifests.mjs";
import { slugify } from "../lib/text.mjs";

function group(items, key) {
  const groups = new Map();
  for (const item of items) groups.set(item.plugin, [...(groups.get(item.plugin) ?? []), item]);
  return [...groups].map(([plugin, list]) => ({
    plugin,
    id: plugin,
    [key]: list.map((item) => ({ ...item, id: `${plugin}-${item.name}` })),
  }));
}

const skillGroups = () => group(loadSkills(), "skills");
const agentGroups = () => group(loadAgents(), "entries");
const hookGroups = () =>
  loadHooks().map((p) => ({
    plugin: p.plugin,
    id: slugify(p.plugin),
    entries: p.events.map((e) => ({ ...e, id: `${slugify(p.plugin)}-${slugify(e.event)}` })),
  }));
const manifestGroups = () => loadManifests().map((m) => ({ ...m, id: slugify(m.name) }));

// The one place the counts are computed: array lengths and distinct plugins, never typed.
function referenceCounts() {
  const skills = loadSkills();
  const agents = loadAgents();
  const hooks = loadHooks();
  return {
    skills: skills.length,
    skillPlugins: new Set(skills.map((s) => s.plugin)).size,
    agents: agents.length,
    agentPlugins: new Set(agents.map((a) => a.plugin)).size,
    hooks: countHooks(hooks),
    hookPlugins: hooks.length,
    manifests: loadManifests().length,
  };
}

const headingsOf = (groups, key) =>
  groups.flatMap((g) => [{ depth: 2, id: g.id, text: g.plugin }, ...g[key].map((e) => ({ depth: 3, id: e.id, text: e.name ?? e.event }))]);

export const registry = {
  home: {
    body: Home,
    props: () => ({}),
    headings: (lang) => [
      { depth: 2, id: "what", text: ui[lang].whatH },
      { depth: 2, id: "reference", text: ui[lang].referenceH },
    ],
  },
  reference: {
    body: ReferenceOverview,
    props: () => ({ counts: referenceCounts() }),
    headings: (lang) => [
      { depth: 2, id: "skills", text: getModel().title("skills", lang) },
      { depth: 2, id: "agents", text: getModel().title("agents", lang) },
      { depth: 2, id: "hooks", text: getModel().title("hooks", lang) },
      { depth: 2, id: "manifests", text: getModel().title("manifests", lang) },
    ],
  },
  skills: {
    body: SkillsBody,
    props: () => ({ groups: skillGroups(), counts: referenceCounts() }),
    headings: () => headingsOf(skillGroups(), "skills"),
  },
  agents: {
    body: AgentsBody,
    props: () => ({ groups: agentGroups(), counts: referenceCounts() }),
    headings: () => headingsOf(agentGroups(), "entries"),
  },
  hooks: {
    body: HooksBody,
    props: () => ({ groups: hookGroups(), counts: referenceCounts() }),
    headings: () => headingsOf(hookGroups(), "entries"),
  },
  manifests: {
    body: ManifestsBody,
    props: () => ({ groups: manifestGroups(), counts: referenceCounts() }),
    headings: () => manifestGroups().map((m) => ({ depth: 2, id: m.id, text: m.name })),
  },
};
