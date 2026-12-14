import { eachDate, toTime } from "./dates.js";
import { levels, quantiles } from "./levels.js";

/**
 * Contributions by kind, as GitHub reports them.
 *
 * @typedef {object} Kinds
 * @property {number} commits
 * @property {number} pullRequests
 * @property {number} issues
 * @property {number} reviews
 */

/**
 * A day's kinds. `other` is what the day's count holds beyond the four
 * kinds, such as new repositories, so the kinds always add up to `count`.
 *
 * @typedef {Kinds & { other: number }} DayKinds
 */

/**
 * @typedef {object} RepoCount
 * @property {number} count
 * @property {Kinds} kinds
 */

/**
 * @typedef {object} Day
 * @property {string} date "YYYY-MM-DD".
 * @property {number} count
 * @property {number} level 0 for no contributions, up to `levels - 1`.
 * @property {DayKinds} [kinds] Only from sources that know them.
 * @property {Record<string, RepoCount>} [repos] Keyed by repo id. Only from sources that know them.
 */

/**
 * @typedef {object} Language
 * @property {string} name
 * @property {string | null} color
 */

/**
 * @typedef {object} Repo
 * @property {string} id "owner/name".
 * @property {string} name
 * @property {string} url
 * @property {Language | null} language
 * @property {number} count
 * @property {Kinds} kinds
 */

/**
 * Plain JSON: safe to cache, store or send.
 *
 * @typedef {object} Contributions
 * @property {string} source Where the data came from, such as "github" or "github+gitlab".
 * @property {string} [user]
 * @property {string} from First day, "YYYY-MM-DD".
 * @property {string} to Last day, "YYYY-MM-DD".
 * @property {number[]} years Years with contributions, newest first. GitHub lists every year, not just the range.
 * @property {number} levels How many levels there are, 0 included.
 * @property {Day[]} days One per date from `from` to `to`, in order.
 * @property {Repo[]} repos Busiest first. Empty when the source doesn't know them.
 * @property {number} hidden Private contributions counted in the days but not in any repo.
 */

/** @type {(keyof Kinds)[]} */
export const KINDS = ["commits", "pullRequests", "issues", "reviews"];

/** @returns {Kinds} */
export function noKinds() {
    return { commits: 0, pullRequests: 0, issues: 0, reviews: 0 };
}

/**
 * A repo without its counts.
 *
 * @param {Repo} repo
 */
export function repoInfo({ id, name, url, language }) {
    return { id, name, url, language };
}

/** @param {Partial<Kinds>} kinds */
export function sumKinds(kinds) {
    return KINDS.reduce((sum, kind) => sum + (kinds[kind] ?? 0), 0);
}

/**
 * @typedef {object} Parts
 * @property {string} source
 * @property {string} [user]
 * @property {string} from
 * @property {string} to
 * @property {Map<string, { count: number, level?: number, repos?: Record<string, RepoCount> }>} days
 * @property {Map<string, Omit<Repo, "count" | "kinds">>} [repos] Known repos; turns on kinds and repos per day.
 * @property {number[]} [years]
 * @property {number} [levels] Keeps the levels already on the days instead of fitting `quantiles(4)`.
 * @property {number} [hidden]
 */

/**
 * Fills every date in the range and adds up kinds and repos, so every
 * source ends in the same shape.
 *
 * @param {Parts} parts
 * @returns {Contributions}
 */
export function build(parts) {
    if (toTime(parts.from) > toTime(parts.to)) {
        throw new RangeError(`The range starts after it ends: ${parts.from} to ${parts.to}`);
    }
    const detailed = Boolean(parts.repos);
    const totals = new Map();

    const days = eachDate(parts.from, parts.to).map((date) => {
        const found = parts.days.get(date);
        /** @type {Day} */
        const day = { date, count: found?.count ?? 0, level: found?.level ?? 0 };
        if (!detailed) return day;

        const repos = found?.repos ?? {};
        const kinds = noKinds();
        for (const [id, repo] of Object.entries(repos)) {
            const total = totals.get(id) ?? { count: 0, kinds: noKinds() };
            for (const kind of KINDS) {
                kinds[kind] += repo.kinds[kind];
                total.kinds[kind] += repo.kinds[kind];
            }
            total.count += repo.count;
            totals.set(id, total);
        }
        day.count = Math.max(day.count, sumKinds(kinds));
        day.kinds = { ...kinds, other: day.count - sumKinds(kinds) };
        day.repos = repos;
        return day;
    });

    const repos = [...totals].map(([id, total]) => ({ id, ...parts.repos.get(id), ...total }));
    repos.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));

    const data = {
        source: parts.source,
        ...(parts.user && { user: parts.user }),
        from: parts.from,
        to: parts.to,
        years: parts.years ?? yearsWithContributions(days),
        levels: parts.levels ?? 0,
        days,
        repos,
        hidden: parts.hidden ?? 0,
    };
    return parts.levels ? data : levels(data, quantiles(4));
}

/** @param {Day[]} days */
function yearsWithContributions(days) {
    const years = new Set(days.filter((day) => day.count > 0).map((day) => Number(day.date.slice(0, 4))));
    return [...years].sort((a, b) => b - a);
}
