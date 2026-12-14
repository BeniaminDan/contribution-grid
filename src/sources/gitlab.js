import { build } from "../contributions.js";
import { addDays } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

// The JSON behind GitLab profile calendars. It needs no token and covers
// the last year only. Counts only; levels come from `quantiles(4)`.

/**
 * @param {Record<string, number>} calendar GitLab's `calendar.json`: counts keyed by date.
 * @param {{ user?: string, from?: string, to?: string }} [options] `from` and `to` set the range;
 *   GitLab leaves out days without contributions, so they are the only way to know where it starts.
 * @returns {Contributions}
 */
function parse(calendar, options = {}) {
    const days = new Map(Object.entries(calendar).map(([date, count]) => [date, { count }]));
    const dates = [...days.keys()].sort();
    const to = options.to ?? dates[dates.length - 1];
    if (!to) throw new Error("GitLab: no contributions and no range to show");
    return build({ source: "gitlab", user: options.user, from: options.from ?? addDays(to, -364), to, days });
}

/**
 * @typedef {object} FetchOptions
 * @property {string} user GitLab username.
 * @property {string} [baseUrl] For your own GitLab. "https://gitlab.com" when left out.
 * @property {typeof fetch} [fetch]
 * @property {AbortSignal} [signal]
 */

/**
 * @param {FetchOptions} options
 * @returns {Promise<Contributions>}
 */
async function fetchContributions(options) {
    const base = options.baseUrl ?? "https://gitlab.com";
    const response = await request(`${base}/users/${encodeURIComponent(options.user)}/calendar.json`, {
        fetch: options.fetch,
        signal: options.signal,
    });
    return parse(await response.json(), { user: options.user });
}

export const gitlab = { parse, fetch: fetchContributions };
