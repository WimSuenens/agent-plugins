import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { satteri } from "@astrojs/markdown-satteri";
import { pages } from "./src/data/pages.mjs";
import { loadPages, sidebarOf } from "./src/lib/pages.mjs";
import { codeBlocks, rehypePage } from "./src/lib/rehypePage.mjs";
import { headScript } from "./src/lib/langScript.mjs";

const base = process.env.SITE_BASE ?? "/agent-plugins";
if (!base.startsWith("/") || (base.length > 1 && base.endsWith("/"))) {
  throw new Error(`SITE_BASE must start with "/" and must not end with "/" (got "${base}")`);
}

// Validates the page tree before Starlight reads it (a fault fails the build, naming the entry) and prints the Dutch drafts once.
let model;
const pageTree = {
  name: "page-tree",
  hooks: {
    "astro:config:setup": () => {
      model = loadPages(undefined, { base });
    },
    "astro:build:start": () => console.log(model.draftLine()),
  },
};

// latin-ext before latin, or `ch` units resolve to 0.5em.
const fonts = (family, ...weights) => weights.flatMap((weight) => [`@fontsource/${family}/latin-ext-${weight}.css`, `@fontsource/${family}/latin-${weight}.css`]);

const override = (name) => `./src/components/starlight/${name}.astro`;

export default defineConfig({
  site: "https://wimsuenens.github.io",
  base,
  outDir: process.env.SITE_OUT_DIR ?? "dist",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  prefetch: false,
  // A fenced block marked `loop` is the Lean loop picture, not code: the highlighter leaves it alone so that its language survives.
  markdown: { processor: satteri({ hastPlugins: [rehypePage({ base }), codeBlocks] }), syntaxHighlight: { type: "shiki", excludeLangs: ["math", "loop"] } },
  integrations: [
    pageTree,
    starlight({
      title: "Agent plugins",
      titleDelimiter: "-",
      locales: { root: { label: "English", lang: "en" }, nl: { label: "Nederlands", lang: "nl" } },
      sidebar: sidebarOf(pages),
      pagefind: false,
      disable404Route: true,
      expressiveCode: false,
      markdown: { headingLinks: false },
      head: [{ tag: "script", content: headScript(base.replace(/\/$/, "")) }],
      customCss: [
        // Declared for every look; a browser downloads only the families the active look uses.
        ...fonts("jetbrains-mono", "400", "500", "700"),
        ...fonts("bricolage-grotesque", "600", "800"),
        ...fonts("atkinson-hyperlegible-next", "400", "700"),
        ...fonts("atkinson-hyperlegible-mono", "400"),
        ...fonts("dm-mono", "400", "500"),
        "@fontsource-variable/archivo/wdth.css",
        "./src/styles/tokens.css",
        "./src/styles/base.css",
        "./src/styles/look-d.css",
        "./src/styles/look-a.css",
      ],
      components: Object.fromEntries(
        ["ThemeProvider", "PageFrame", "Header", "Sidebar", "SkipLink", "TwoColumnContent", "PageSidebar", "PageTitle", "ContentPanel", "MarkdownContent", "Footer"].map((name) => [name, override(name)]),
      ),
    }),
  ],
});
