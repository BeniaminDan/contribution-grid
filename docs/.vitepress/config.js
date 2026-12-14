import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import llms from "vitepress-plugin-llms";

export default defineConfig({
    title: "contribution-grid",
    description: "Headless data for contribution graphs from GitHub, GitLab, Gitea or any git host. Draw them any way.",
    base: "/contribution-grid/",
    cleanUrls: true,
    lastUpdated: true,
    appearance: false,
    head: [
        ["link", { rel: "icon", href: "/contribution-grid/favicon.svg" }],
        [
            "link",
            {
                rel: "preload",
                href: "/contribution-grid/fonts/syne.woff2",
                as: "font",
                type: "font/woff2",
                crossorigin: "",
            },
        ],
    ],
    markdown: {
        theme: "github-dark",
        // A frame around each table, so a wide one scrolls inside it on phones.
        config(md) {
            md.renderer.rules.table_open = () => '<div class="table"><table>\n';
            md.renderer.rules.table_close = () => "</table></div>\n";
        },
    },
    vite: {
        plugins: [llms()],
        resolve: { alias: { "contribution-grid": fileURLToPath(new URL("../../src/index.js", import.meta.url)) } },
    },
    themeConfig: {
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "API", link: "/api" },
            { text: "Examples", link: "/examples" },
        ],
        sidebar: [
            {
                text: "Guide",
                items: [
                    { text: "Getting started", link: "/guide/getting-started" },
                    { text: "Sources", link: "/guide/sources" },
                    { text: "Drawing the graph", link: "/guide/drawing" },
                    { text: "On a server", link: "/guide/server" },
                    { text: "Using it with AI tools", link: "/guide/ai" },
                ],
            },
            {
                text: "Reference",
                items: [
                    { text: "API", link: "/api" },
                    { text: "Examples", link: "/examples" },
                ],
            },
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/BeniaminDan/contribution-grid" }],
        search: { provider: "local" },
        editLink: { pattern: "https://github.com/BeniaminDan/contribution-grid/edit/main/docs/:path" },
    },
});
