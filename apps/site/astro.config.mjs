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

const override = (name) => `./src/components/starlight/${name}.astro`;

export default defineConfig({
  site: "https://wimsuenens.github.io",
  base,
  outDir: process.env.SITE_OUT_DIR ?? "dist",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  prefetch: false,
  markdown: { processor: satteri({ hastPlugins: [rehypePage({ base }), codeBlocks] }) },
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
        ...["400", "500", "700"].flatMap((weight) => [`@fontsource/jetbrains-mono/latin-ext-${weight}.css`, `@fontsource/jetbrains-mono/latin-${weight}.css`]),
        "./src/styles/tokens.css",
        "./src/styles/base.css",
      ],
      components: Object.fromEntries(
        ["ThemeProvider", "PageFrame", "Header", "Sidebar", "SkipLink", "TwoColumnContent", "PageSidebar", "PageTitle", "ContentPanel", "MarkdownContent", "Footer"].map((name) => [name, override(name)]),
      ),
    }),
  ],
});
