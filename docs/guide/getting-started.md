# Getting started

```sh
npm install contribution-grid
```

## Fetch

```js
import { github } from "contribution-grid";

const data = await github.fetch({ user: "octocat", token: process.env.GITHUB_TOKEN });
```

That's the last twelve months. Pass `from` and `to` as `"YYYY-MM-DD"` for any other range.

Not on GitHub? Every source returns the same data:

```js
import { gitlab, gitea, fromDays } from "contribution-grid";

const lab = await gitlab.fetch({ user: "someone" }); // gitlab.com, or your own with baseUrl
const berg = await gitea.fetch({ user: "someone", baseUrl: "https://codeberg.org" }); // Gitea, Forgejo, Codeberg
const other = fromDays([{ date: "2026-03-02", count: 4 }]); // any other host, counted per day
```

GitHub's API needs a token, so run this on a server. A token with no extra permissions reads public work: a [fine-grained one](https://github.com/settings/personal-access-tokens/new) with public repositories only, or a classic one with no scopes. See [On a server](/guide/server) for ways to get the data to a page, and [Sources](/guide/sources) for GitLab, Gitea and fetching without a token.

## What you get

Plain JSON, safe to cache or send:

```js
{
  source: "github",
  user: "octocat",
  from: "2025-12-15",
  to: "2026-12-14",
  years: [2026, 2025, 2024],
  levels: 5,
  days: [
    {
      date: "2026-03-02",
      count: 7,
      level: 4,
      kinds: { commits: 5, pullRequests: 1, issues: 0, reviews: 0, other: 1 },
      repos: {
        "octocat/lamp": { count: 6, kinds: { commits: 5, pullRequests: 1, issues: 0, reviews: 0 } }
      }
    },
    // one entry for every day in the range
  ],
  repos: [
    {
      id: "octocat/lamp",
      name: "lamp",
      url: "https://github.com/octocat/lamp",
      language: { name: "JavaScript", color: "#f1e05a" },
      count: 412,
      kinds: { commits: 380, pullRequests: 30, issues: 2, reviews: 0 }
    }
  ],
  hidden: 34
}
```

- Dates are always `"YYYY-MM-DD"` strings, so no time zone can move a day.
- `level` runs from 0 (no contributions) to `levels - 1`.
- `kinds` add up to `count`. `other` is what GitHub counts but doesn't list, such as new repositories and private work.
- `hidden` is private work: counted in the days, but with no repo name.
- `kinds` and `repos` are only there when the source knows them.

## Shape it

```js
import { stats, layout, legend } from "contribution-grid";

const { total, streaks, busiestDay } = stats(data);
const grid = layout(data, { weekStart: 1 });
const key = legend(data);
```

`grid.weeks` holds seven slots per week, `null` outside the range. Draw the weeks as columns, as rows, or any other way. [Drawing the graph](/guide/drawing) has examples.
