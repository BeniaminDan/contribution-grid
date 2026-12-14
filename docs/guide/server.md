# On a server

GitHub's API needs a token, and a token must never reach the browser. Fetch on a server, then send the result to the page.

## Node, Deno, Bun or an edge function

```js
import { github } from "contribution-grid";

let cached;
let cachedAt = 0;

export async function GET() {
    if (Date.now() - cachedAt > 6 * 60 * 60 * 1000) {
        cached = await github.fetch({ user: "octocat", token: process.env.GITHUB_TOKEN });
        cachedAt = Date.now();
    }
    return Response.json(cached);
}
```

The data is plain JSON, so any cache works: memory, a file, a database, a CDN.

## Any other language

`github.requests` returns the GraphQL requests for a range. Send them from Go, Python, PHP or anything else, and return GitHub's answers unchanged as a JSON array. The page reads them:

```js
const answers = await fetch("/api/contributions").then((response) => response.json());
const data = github.parse(answers, { from: "2025-12-15", to: "2026-12-14" });
```

To see the requests your server should send:

```sh
node -e 'import("contribution-grid").then(({ github }) => console.log(JSON.stringify(github.requests({ user: "octocat" }), null, 2)))'
```

Each request covers at most 90 days. Post each one to `https://api.github.com/graphql` with the header `Authorization: bearer <token>`. If a repo's list in an answer holds 100 entries, there may be more: send the same query again for each half of that range, and return those answers instead.

## Static sites

Fetch at build time and save the JSON with the site. Rebuild on a schedule to keep it fresh.
