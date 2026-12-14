import { KINDS, build, noKinds, repoInfo } from "./contributions.js";

/** @typedef {import("./contributions.js").Contributions} Contributions */
/** @typedef {import("./contributions.js").Kinds} Kinds */

/**
 * @typedef {object} FilterOptions
 * @property {string} [from] First day to keep.
 * @property {string} [to] Last day to keep.
 * @property {string[]} [repos] Repo ids ("owner/name") to keep.
 * @property {(keyof Kinds | "other")[]} [kinds] Kinds to keep. "other" can't be split by repo.
 */

/**
 * Keeps part of the data and counts it again. A range alone keeps the
 * levels; repos or kinds fit them again with `quantiles(4)`. `hidden` is one
 * total for the whole range fetched, so a range keeps it as it is.
 *
 * @param {Contributions} data
 * @param {FilterOptions} options
 * @returns {Contributions}
 */
export function filter(data, options) {
    const from = options.from && options.from > data.from ? options.from : data.from;
    const to = options.to && options.to < data.to ? options.to : data.to;
    const repos = options.repos && new Set(options.repos);
    const kinds = options.kinds && new Set(options.kinds);
    const split = Boolean(repos || kinds);
    const detailed = data.days.some((day) => day.repos);
    if (split && !detailed) throw new Error(`${data.source} data has no repos or kinds to filter by`);

    const keepOther = !repos && (!kinds || kinds.has("other"));
    const days = new Map();
    for (const day of data.days) {
        if (day.date < from || day.date > to) continue;
        if (!split) {
            days.set(day.date, day);
            continue;
        }
        const kept = {};
        for (const [id, repo] of Object.entries(day.repos)) {
            if (repos && !repos.has(id)) continue;
            const counts = noKinds();
            for (const kind of KINDS) if (!kinds || kinds.has(kind)) counts[kind] = repo.kinds[kind];
            const count = KINDS.reduce((sum, kind) => sum + counts[kind], 0);
            if (count) kept[id] = { count, kinds: counts };
        }
        const count = Object.values(kept).reduce((sum, repo) => sum + repo.count, 0);
        days.set(day.date, { count: count + (keepOther ? day.kinds.other : 0), repos: kept });
    }

    return build({
        source: data.source,
        user: data.user,
        from,
        to,
        days,
        repos: detailed ? new Map(data.repos.map((repo) => [repo.id, repoInfo(repo)])) : undefined,
        years: data.years,
        levels: split ? undefined : data.levels,
        hidden: keepOther ? data.hidden : 0,
    });
}
