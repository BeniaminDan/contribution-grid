import { KINDS, build, noKinds, repoInfo } from "./contributions.js";

/** @typedef {import("./contributions.js").Contributions} Contributions */
/** @typedef {import("./contributions.js").RepoCount} RepoCount */

/**
 * Adds several sources together, such as GitHub and GitLab for someone who
 * works on both. Levels are fitted again with `quantiles(4)`.
 *
 * @param {...Contributions} sets
 * @returns {Contributions}
 */
export function merge(...sets) {
    if (!sets.length) throw new Error("Nothing to merge");
    const days = new Map();
    const repos = new Map();
    const detailed = sets.some((set) => set.days.some((day) => day.repos));

    for (const set of sets) {
        for (const repo of set.repos) repos.set(repo.id, repoInfo(repo));
        for (const day of set.days) {
            const merged = days.get(day.date) ?? { count: 0, repos: {} };
            merged.count += day.count;
            for (const [id, repo] of Object.entries(day.repos ?? {})) {
                const into = (merged.repos[id] ??= { count: 0, kinds: noKinds() });
                into.count += repo.count;
                for (const kind of KINDS) into.kinds[kind] += repo.kinds[kind];
            }
            days.set(day.date, merged);
        }
    }

    const users = new Set(sets.map((set) => set.user));
    const years = new Set(sets.flatMap((set) => set.years));
    return build({
        source: [...new Set(sets.map((set) => set.source))].join("+"),
        user: users.size === 1 ? [...users][0] : undefined,
        from: sets.map((set) => set.from).sort()[0],
        to: sets
            .map((set) => set.to)
            .sort()
            .pop(),
        days,
        repos: detailed ? repos : undefined,
        years: [...years].sort((a, b) => b - a),
        hidden: sets.reduce((sum, set) => sum + set.hidden, 0),
    });
}
