# API

Everything is a named export of `contribution-grid`. Every function returns new data and never changes what it is given.

## Data

### `Contributions`

| Field    | Type       | Notes                                                              |
| -------- | ---------- | ------------------------------------------------------------------ |
| `source` | `string`   | `"github"`, `"gitlab"`, `"gitea"`, `"custom"`, or joined with `+`. |
| `user`   | `string?`  |                                                                    |
| `from`   | `string`   | First day, `"YYYY-MM-DD"`.                                         |
| `to`     | `string`   | Last day.                                                          |
| `years`  | `number[]` | Years with contributions, newest first. GitHub lists every year.   |
| `levels` | `number`   | How many levels, 0 included.                                       |
| `days`   | `Day[]`    | One per date from `from` to `to`, in order.                        |
| `repos`  | `Repo[]`   | Busiest first. Empty when the source doesn't know them.            |
| `hidden` | `number`   | Private contributions with no repo name.                           |

### `Day`

| Field   | Type                         | Notes                                  |
| ------- | ---------------------------- | -------------------------------------- |
| `date`  | `string`                     | `"YYYY-MM-DD"`.                        |
| `count` | `number`                     |                                        |
| `level` | `number`                     | 0 to `levels - 1`.                     |
| `kinds` | `Kinds & { other }`          | Adds up to `count`. GitHub only.       |
| `repos` | `{ [id]: { count, kinds } }` | Repos worked on that day. GitHub only. |

### `Repo`

| Field      | Type                      | Notes           |
| ---------- | ------------------------- | --------------- |
| `id`       | `string`                  | `"owner/name"`. |
| `name`     | `string`                  |                 |
| `url`      | `string`                  |                 |
| `language` | `{ name, color } \| null` | Main language.  |
| `count`    | `number`                  | In the range.   |
| `kinds`    | `Kinds`                   |                 |

### `Kinds`

`{ commits, pullRequests, issues, reviews }`, all numbers.

## Sources

### `github.fetch(options)`

Returns `Promise<Contributions>`.

| Option     | Default                            | Notes                                           |
| ---------- | ---------------------------------- | ----------------------------------------------- |
| `user`     |                                    | GitHub login. Required.                         |
| `token`    |                                    | Required. No extra permissions needed.          |
| `from`     | A year before `to`                 | `"YYYY-MM-DD"`.                                 |
| `to`       | Today                              |                                                 |
| `timeZone` | `"UTC"`                            | Where the person works, such as `"Asia/Tokyo"`. |
| `endpoint` | `"https://api.github.com/graphql"` | For GitHub Enterprise.                          |
| `fetch`    | `globalThis.fetch`                 |                                                 |
| `signal`   |                                    | An `AbortSignal`.                               |

### `github.requests(options)`

The GraphQL requests for a range, as `{ query, variables }[]`, one per 90 days. Takes `user`, `from`, `to` and `timeZone`. When a repo's list in an answer holds 100 entries, ask for that range again in two halves, as `fetch` does.

### `github.parse(answers, options?)`

Reads GitHub's answers, one or an array. `options.from` and `options.to` cut the days to a range, and `options.timeZone` places pull requests, issues and reviews on days.

### `githubPage.fetch(options)` and `githubPage.parse(pages, options?)`

GitHub's public profile calendar. Options: `user`, `from`, `to`, `baseUrl`, `fetch`, `signal`. Counts only. Server only.

### `gitlab.fetch(options)` and `gitlab.parse(calendar, options?)`

Options: `user`, `baseUrl` (default `"https://gitlab.com"`), `from`, `to`, `timeZone`, `fetch`, `signal`. Counts only. GitLab shares the last year, so the range defaults to a year ago until today.

### `gitea.fetch(options)` and `gitea.parse(heatmap, options?)`

Options: `user`, `baseUrl` (required), `token`, `from`, `to`, `timeZone`, `fetch`, `signal`. Counts only. The range defaults to a year ago until today.

### `fromDays(list, options?)`

`list` is `{ date, count }[]`. Options: `from`, `to`, `source` (default `"custom"`), `user`.

### `merge(...sets)`

Adds sources together day by day. Levels are fitted again with `quantiles(4)`.

## Shaping

### `filter(data, options)`

| Option  | Notes                                                              |
| ------- | ------------------------------------------------------------------ |
| `from`  | First day to keep.                                                 |
| `to`    | Last day to keep.                                                  |
| `repos` | Repo ids to keep.                                                  |
| `kinds` | `"commits"`, `"pullRequests"`, `"issues"`, `"reviews"`, `"other"`. |

A range alone keeps the levels. Repos or kinds count every day again and fit levels with `quantiles(4)`.

### `levels(data, scale)`

Sets every day's level. Every source starts with `quantiles(4)`. Scales:

| Scale                  | Levels       | How                                                   |
| ---------------------- | ------------ | ----------------------------------------------------- |
| `quantiles(steps = 4)` | `steps + 1`  | An equal share of active days per level, like GitHub. |
| `linear(steps = 4)`    | `steps + 1`  | Equal widths up to the busiest day.                   |
| `log(steps = 4)`       | `steps + 1`  | Equal widths on a log scale.                          |
| `thresholds(starts)`   | `starts + 1` | Fixed counts where each level starts.                 |

A scale is any function `(counts) => ({ levels, level: (count) => number })`.

### `legend(data)`

`{ level, min, max }[]`: the fewest and most contributions on a day at each level, or `null` for a level no day has.

### `stats(data, options?)`

`options.weekStart`: 0 for Sunday (the default), 1 for Monday, up to 6 for Saturday.

| Field            | Notes                                                          |
| ---------------- | -------------------------------------------------------------- |
| `total`          |                                                                |
| `activeDays`     | Days with at least one contribution.                           |
| `average`        | Per day, over the whole range.                                 |
| `streaks`        | `{ current, longest }`, each `{ from, to, length }` or `null`. |
| `busiestDay`     | `{ date, count }` or `null`.                                   |
| `weekdays`       | Seven totals, Sunday first.                                    |
| `busiestWeekday` | 0 for Sunday to 6 for Saturday, or `null`.                     |
| `weeks`          | `{ start, total }[]`.                                          |
| `months`         | `{ month: "YYYY-MM", total }[]`.                               |
| `kinds`          | Totals by kind, or `null` when the source doesn't know them.   |

The current streak ends on the last day, or the day before it, so a day that isn't over yet doesn't break it.

## Layout

### `layout(data, options?)`

Options: `weekStart` (0 for Sunday to 6 for Saturday), `locale` (default `"en"`).

| Field      | Notes                                                                         |
| ---------- | ----------------------------------------------------------------------------- |
| `weeks`    | `{ start, days }[]`. `days` has seven slots from `weekStart`, `null` outside. |
| `months`   | `{ month, label, week, span }[]`: where each month starts and how many weeks. |
| `weekdays` | Seven short names in slot order.                                              |

### `layoutMonths(data, options?)`

`{ month, label, weeks }[]`: one small grid per month.

### `cells(grid, options?)`

| Option      | Default    | Notes                                   |
| ----------- | ---------- | --------------------------------------- |
| `size`      | `10`       | Side of a square.                       |
| `gap`       | `2`        | Space between squares.                  |
| `direction` | `"across"` | Weeks as columns, or `"down"` for rows. |

Returns `{ width, height, cells, months }`. Each cell is `{ day, week, slot, x, y }`. Each month adds `offset`, its position along the weeks.
