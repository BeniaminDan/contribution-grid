import { build } from "../contributions.js";
import { latest, today, yearBefore } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

// The JSON behind GitLab profile calendars. It needs no token and covers
// the last year only. Counts only; levels come from `quantiles(4)`.

/**
 * @param {Record<string, number>} calendar GitLab's `calendar.json`: counts keyed by date.
 * @param {{ user?: string, from?: string, to?: string, timeZone?: string }} [options] The year up to today
 *   when `from` and `to` are left out; `timeZone` sets what today is.
 * @returns {Contributions}
 */
function parse(calendar, options = {}) {
    const days = new Map(Object.entries(calendar).map(([date, count]) => [date, { count }]));
    const to = options.to ?? latest([...days.keys(), today(options.timeZone)]);
    return build({ source: "gitlab", user: options.user, from: options.from ?? yearBefore(to), to, days });
}

/**
 * @typedef {object} FetchOptions
 * @property {string} user GitLab username.
 * @property {string} [baseUrl] For your own GitLab. "https://gitlab.com" when left out.
 * @property {string} [from] First day to keep, "YYYY-MM-DD". GitLab has the last year only.
 * @property {string} [to] Last day to keep. Today when left out.
 * @property {string} [timeZone] IANA name for "today". UTC when left out.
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
    const { user, from, to, timeZone } = options;
    return parse(await response.json(), { user, from, to, timeZone });
}

export const gitlab = { parse, fetch: fetchContributions };
