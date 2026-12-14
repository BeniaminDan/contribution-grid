# Sources

GitHub, GitLab, Gitea, Forgejo, Codeberg or any host you can get daily counts from: every source returns the same shape, so a graph built for one works for all. Each source has `fetch`, which does everything, and `parse`, which reads an answer you fetched yourself.

| Source       | Gives                       | Token | Range         |
| ------------ | --------------------------- | ----- | ------------- |
| `github`     | Counts, kinds, repos, years | Yes   | Any           |
| `githubPage` | Counts                      | No    | Any           |
| `gitlab`     | Counts                      | No    | The last year |
| `gitea`      | Counts                      | No    | The last year |
| `fromDays`   | Counts                      | -     | Any           |

Every source sets levels with `quantiles(4)` over the whole range, the same way GitHub sets its own. Change them with [`levels`](/api#levels-data-scale).

## GitHub

```js
const data = await github.fetch({
    user: "octocat",
    token: process.env.GITHUB_TOKEN,
    from: "2024-01-01",
    to: "2025-12-31",
    timeZone: "Europe/London",
});
```

`timeZone` puts each commit, pull request, issue and review on the right day. Use the one set on the person's GitHub profile. It is UTC when left out.

GitHub lists at most 100 entries per repo in one answer, so `fetch` asks for 90 days at a time. A year takes five requests.

For GitHub Enterprise, pass `endpoint`, such as `"https://github.example.com/api/graphql"`.

## GitHub without a token

```js
const data = await githubPage.fetch({ user: "octocat" });
```

Reads the calendar GitHub draws on profile pages. It isn't an API, so GitHub may change it at any time, and browsers block it: fetch it on a server. Counts only.

## GitLab

```js
const data = await gitlab.fetch({ user: "someone" });
const own = await gitlab.fetch({ user: "someone", baseUrl: "https://git.example.com" });
```

## Gitea, Forgejo and Codeberg

```js
const data = await gitea.fetch({ user: "someone", baseUrl: "https://codeberg.org" });
```

Pass `token` for a user whose activity isn't public, and `timeZone` to place each day.

## Any other host

Bitbucket, Sourcehut, an internal server: fetch its activity however it allows, count it per day, and pass the counts to `fromDays`. Everything else works the same. Pull requests for new sources are welcome.

## Your own data

```js
const runs = fromDays([
    { date: "2026-03-01", count: 5 },
    { date: "2026-03-03", count: 8 },
]);
```

Missing days count as 0, and a date listed twice is added up.

## More than one source

```js
const all = merge(await github.fetch(...), await gitlab.fetch(...));
```

Counts are added day by day, and levels are fitted again.
