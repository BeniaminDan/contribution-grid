import { build, noKinds } from "../contributions.js";
import { addDays, dateIn, daysBetween, nearestDate, today, yearBefore } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */
/** @typedef {import("../contributions.js").RepoCount} RepoCount */

const ENDPOINT = "https://api.github.com/graphql";

// A repo's list returns at most 100 entries. Commits come one entry per day,
// so 90 days always fit; a list of pull requests, issues or reviews can fill
// up, and then `fetch` asks again in halves.
const WINDOW = 90;
const PAGE = 100;

const REPO = "repository { nameWithOwner name url primaryLanguage { name color } }";

const QUERY = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionYears
      restrictedContributionsCount
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        ${REPO}
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
      pullRequestContributionsByRepository(maxRepositories: 100) {
        ${REPO}
        contributions(first: 100) { nodes { occurredAt } }
      }
      issueContributionsByRepository(maxRepositories: 100) {
        ${REPO}
        contributions(first: 100) { nodes { occurredAt } }
      }
      pullRequestReviewContributionsByRepository(maxRepositories: 100) {
        ${REPO}
        contributions(first: 100) { nodes { occurredAt } }
      }
    }
  }
}`;

const LISTS = {
    commits: "commitContributionsByRepository",
    pullRequests: "pullRequestContributionsByRepository",
    issues: "issueContributionsByRepository",
    reviews: "pullRequestReviewContributionsByRepository",
};

/**
 * @typedef {object} RangeOptions
 * @property {string} user GitHub login.
 * @property {string} [from] First day, "YYYY-MM-DD". A year before `to` when left out.
 * @property {string} [to] Last day, "YYYY-MM-DD". Today when left out.
 * @property {string} [timeZone] Where the person works, as an IANA name such as "Europe/London": sets today and
 *   places pull requests, issues and reviews on days. UTC when left out.
 */

/**
 * @typedef {object} GraphQLRequest
 * @property {string} query
 * @property {{ login: string, from: string, to: string }} variables
 */

/**
 * The GraphQL requests for a range, one per 90 days. Send them from any
 * server, in any language, then hand the answers to `parse`. When a repo's
 * list in an answer holds 100 entries, there may be more: ask for that range
 * again in two halves, as `fetch` does.
 *
 * @param {RangeOptions} options
 * @returns {GraphQLRequest[]}
 */
function requests(options) {
    const { from, to } = range(options);
    const list = [];
    for (let start = from; daysBetween(start, to) >= 0; start = addDays(start, WINDOW)) {
        const end = daysBetween(addDays(start, WINDOW - 1), to) < 0 ? to : addDays(start, WINDOW - 1);
        list.push(rangeRequest(options.user, start, end));
    }
    return list;
}

/**
 * @param {string} login
 * @param {string} start
 * @param {string} end
 * @returns {GraphQLRequest}
 */
function rangeRequest(login, start, end) {
    return { query: QUERY, variables: { login, from: `${start}T00:00:00Z`, to: `${end}T23:59:59Z` } };
}

/**
 * Reads GitHub's answers to `requests`. Levels come from `quantiles(4)`
 * over the whole range: GitHub sets its own per answer, so they would jump
 * from one window to the next.
 *
 * @param {object | object[]} answers The JSON bodies, as GitHub sent them.
 * @param {{ from?: string, to?: string, timeZone?: string }} [options] `from` and `to` set the range; the
 *   first and last day in the answers when left out. `timeZone` places pull requests, issues and reviews.
 * @returns {Contributions}
 */
function parse(answers, options = {}) {
    const list = [answers].flat();
    if (!list.length) throw new Error("No GitHub answers to read");

    const days = new Map();
    const repos = new Map();
    const years = new Set();
    let user;
    let hidden = 0;

    for (const answer of list) {
        if (answer?.errors?.length) throw new Error(`GitHub: ${answer.errors[0].message}`);
        const found = answer?.data?.user;
        if (!found) throw new Error("GitHub: no such user");
        user = found.login;

        const collection = found.contributionsCollection;
        hidden += collection.restrictedContributionsCount;
        for (const year of collection.contributionYears) years.add(year);
        for (const week of collection.contributionCalendar.weeks) {
            for (const { date, contributionCount } of week.contributionDays) {
                // Another answer may already have put work on this day.
                const day = days.get(date) ?? { count: 0 };
                day.count = Math.max(day.count, contributionCount);
                days.set(date, day);
            }
        }

        for (const [kind, field] of Object.entries(LISTS)) {
            for (const { repository, contributions } of collection[field]) {
                const id = repository.nameWithOwner;
                repos.set(id, {
                    id,
                    name: repository.name,
                    url: repository.url,
                    language: repository.primaryLanguage,
                });
                for (const node of contributions.nodes) {
                    // A commit entry stands for a whole day and is stamped at
                    // midnight in GitHub's own time zone, US Pacific.
                    const date =
                        kind === "commits" ? nearestDate(node.occurredAt) : dateIn(node.occurredAt, options.timeZone);
                    const day = days.get(date) ?? { count: 0 };
                    day.repos ??= {};
                    /** @type {RepoCount} */
                    const repo = (day.repos[id] ??= { count: 0, kinds: noKinds() });
                    const count = node.commitCount ?? 1;
                    repo.kinds[kind] += count;
                    repo.count += count;
                    days.set(date, day);
                }
            }
        }
    }

    const dates = [...days.keys()].sort();
    return build({
        source: "github",
        user,
        from: options.from ?? dates[0],
        to: options.to ?? dates[dates.length - 1],
        days,
        repos,
        years: [...years].sort((a, b) => b - a),
        hidden,
    });
}

/**
 * @typedef {RangeOptions & {
 *   token: string,
 *   endpoint?: string,
 *   fetch?: typeof fetch,
 *   signal?: AbortSignal,
 * }} FetchOptions
 */

/**
 * Asks GitHub for a range and reads the answers. Needs a token, so run it on
 * a server: a token with no extra permissions reads public work.
 *
 * @param {FetchOptions} options
 * @returns {Promise<Contributions>}
 */
async function fetchContributions(options) {
    if (!options.token) throw new Error("GitHub needs a token; githubPage works without one");
    const answers = [];
    const queue = requests(options);
    while (queue.length) {
        const body = queue.shift();
        const response = await request(options.endpoint ?? ENDPOINT, {
            method: "POST",
            headers: { authorization: `bearer ${options.token}`, "content-type": "application/json" },
            body: JSON.stringify(body),
            fetch: options.fetch,
            signal: options.signal,
        });
        const answer = await response.json();
        const halves = full(answer) ? split(body) : [];
        if (halves.length) queue.unshift(...halves);
        else answers.push(answer);
    }
    return parse(answers, { ...range(options), timeZone: options.timeZone });
}

/** Whether a list in the answer may have been cut short. */
function full(answer) {
    const collection = answer?.data?.user?.contributionsCollection;
    if (!collection) return false;
    return Object.values(LISTS).some(
        (field) =>
            collection[field].length >= PAGE ||
            collection[field].some((repo) => repo.contributions.nodes.length >= PAGE),
    );
}

/**
 * The same request as two halves of its range, or none for a single day.
 *
 * @param {GraphQLRequest} body
 * @returns {GraphQLRequest[]}
 */
function split(body) {
    const start = body.variables.from.slice(0, 10);
    const end = body.variables.to.slice(0, 10);
    const days = daysBetween(start, end) + 1;
    if (days < 2) return [];
    const middle = addDays(start, Math.floor(days / 2) - 1);
    return [
        rangeRequest(body.variables.login, start, middle),
        rangeRequest(body.variables.login, addDays(middle, 1), end),
    ];
}

/** @param {RangeOptions} options */
function range(options) {
    const to = options.to ?? today(options.timeZone);
    return { from: options.from ?? yearBefore(to), to };
}

export const github = { requests, parse, fetch: fetchContributions };
