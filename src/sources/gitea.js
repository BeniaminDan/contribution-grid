import { build } from "../contributions.js";
import { addDays, dateIn, today } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

// Gitea's heatmap API, also served by Forgejo and Codeberg. Counts only;
// levels come from `quantiles(4)`.

/**
 * @param {{ timestamp: number, contributions: number }[]} heatmap The API's answer.
 * @param {{ user?: string, from?: string, to?: string, timeZone?: string }} [options] `timeZone` places
 *   each timestamp on a day; UTC when left out.
 * @returns {Contributions}
 */
function parse(heatmap, options = {}) {
    const days = new Map();
    for (const { timestamp, contributions } of heatmap) {
        const date = dateIn(timestamp * 1000, options.timeZone);
        days.set(date, { count: (days.get(date)?.count ?? 0) + contributions });
    }
    const to = options.to ?? today(options.timeZone);
    return build({ source: "gitea", user: options.user, from: options.from ?? addDays(to, -364), to, days });
}

/**
 * @typedef {object} FetchOptions
 * @property {string} user
 * @property {string} baseUrl The instance, such as "https://codeberg.org".
 * @property {string} [token] Only for users whose activity isn't public.
 * @property {string} [timeZone]
 * @property {typeof fetch} [fetch]
 * @property {AbortSignal} [signal]
 */

/**
 * @param {FetchOptions} options
 * @returns {Promise<Contributions>}
 */
async function fetchContributions(options) {
    if (!options.baseUrl) throw new Error('Gitea needs a baseUrl, such as "https://codeberg.org"');
    const url = `${options.baseUrl}/api/v1/users/${encodeURIComponent(options.user)}/heatmap`;
    const response = await request(url, {
        headers: options.token ? { authorization: `token ${options.token}` } : {},
        fetch: options.fetch,
        signal: options.signal,
    });
    return parse(await response.json(), { user: options.user, timeZone: options.timeZone });
}

export const gitea = { parse, fetch: fetchContributions };
