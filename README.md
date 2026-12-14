<div align="center">

# contribution-grid

Contribution graphs, drawn your way.

[Documentation](https://beniamindan.github.io/contribution-grid/) · [Examples](https://beniamindan.github.io/contribution-grid/examples) · [API](https://beniamindan.github.io/contribution-grid/api)

</div>

contribution-grid fetches someone's activity from GitHub, GitLab or Gitea and hands it back as plain data: every day with its count and level, what kind of work it was and in which repos, streaks and totals, and where each square goes in a grid. It draws nothing. Build the graph in React, Svelte, canvas, SVG, three.js or a terminal.

- **Any source.** GitHub (with commits, pull requests, issues and reviews per repo), GitHub's public profile calendar, GitLab, Gitea, Forgejo, Codeberg, or your own daily counts. Merge several into one.
- **Any range.** Any days, any years, not just the last twelve months.
- **Any scale.** Quantiles like GitHub's, linear, log, fixed thresholds or your own function, with as many levels as you like.
- **Any shape.** Weeks across or down, one block per month, pixel positions for canvas and SVG.
- **No UI, no dependencies.** Plain JavaScript that runs in browsers, Node, Deno, Bun and edge functions.

## Install

```sh
npm install contribution-grid
```

## Use

```js
import { github, stats, layout } from "contribution-grid";

const data = await github.fetch({ user: "octocat", token: process.env.GITHUB_TOKEN });

data.days[0]; // { date: "2025-12-15", count: 7, level: 3, kinds: { commits: 5, ... }, repos: { ... } }
stats(data).streaks.longest; // { from: "2026-03-02", to: "2026-03-19", length: 18 }
layout(data).weeks; // [{ start: "2025-12-14", days: [null, day, day, ...] }, ...]
```

GitHub's API needs a token, so fetch on a server. A token with no extra permissions reads public work: a fine-grained one with public repositories only, or a classic one with no scopes. Send the data to the page as JSON, or run the GraphQL requests from any backend with `github.requests()` and read the answers in the browser with `github.parse()`.

No token? `githubPage.fetch({ user })` reads the public profile calendar instead, with counts only.

## Not only GitHub

Every source returns the same data, so the rest of your code doesn't change:

```js
import { gitlab, gitea, fromDays, merge } from "contribution-grid";

const lab = await gitlab.fetch({ user: "someone" }); // gitlab.com, or your own with baseUrl
const berg = await gitea.fetch({ user: "someone", baseUrl: "https://codeberg.org" }); // Gitea, Forgejo, Codeberg
const other = fromDays([{ date: "2026-03-02", count: 4 }]); // any other host, counted per day

const everywhere = merge(data, lab, berg); // one graph for everywhere you work
```

Using another host? Fetch its daily counts and pass them to `fromDays`. Pull requests for new sources are welcome.

## Pieces

| Function                         | What it does                                                   |
| -------------------------------- | -------------------------------------------------------------- |
| `github`, `githubPage`           | Fetch from GitHub, or build the requests and read the answers. |
| `gitlab`, `gitea`                | The same for GitLab and Gitea, Forgejo or Codeberg.            |
| `fromDays(list)`                 | Any `{ date, count }` list.                                    |
| `merge(a, b, ...)`               | Adds sources together.                                         |
| `filter(data, options)`          | Keeps some days, repos or kinds of work.                       |
| `levels(data, scale)`            | Sets levels with `quantiles`, `linear`, `log` or `thresholds`. |
| `legend(data)`                   | The counts each level holds, for a "Less ... More" key.        |
| `stats(data)`                    | Totals, streaks, busiest day and weekday, weekly and monthly.  |
| `layout(data)`, `layoutMonths()` | Days in weeks, with month and weekday labels.                  |
| `cells(grid, options)`           | Pixel positions, with weeks across or down.                    |

## Develop

```sh
npm install
npm test           # unit tests, offline
npm run types      # type check and .d.ts files
npm run docs:dev   # documentation site
```

## Release

Bump `version` in `package.json`, merge, then publish a GitHub release tagged `v` plus that version. The publish workflow puts it on npm.

## License

[MIT](LICENSE)
