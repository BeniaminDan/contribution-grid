import { defineConfig } from "vitepress";
import llms from "vitepress-plugin-llms";

export default defineConfig({
    title: "contribution-grid",
    description: "Contribution graphs, drawn your way. Headless data for GitHub, GitLab and Gitea activity.",
    base: "/contribution-grid/",
    cleanUrls: true,
    lastUpdated: true,
    appearance: false,
    markdown: { theme: "github-light" },
    vite: { plugins: [llms()] },
    themeConfig: {
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "API", link: "/api" },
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
                items: [{ text: "API", link: "/api" }],
            },
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/BeniaminDan/contribution-grid" }],
        search: { provider: "local" },
        editLink: { pattern: "https://github.com/BeniaminDan/contribution-grid/edit/main/docs/:path" },
    },
});
