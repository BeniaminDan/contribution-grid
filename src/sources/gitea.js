import { build } from "../contributions.js";
import { dateIn, latest, today, yearBefore } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

// Gitea's heatmap API, also served by Forgejo and Codeberg. Counts only;
// levels come from `quantiles(4)`.

/**
 * @param {{ timestamp: number, contributions: number }[]} heatmap The API's answer.
 * @param {{ user?: string, from?: string, to?: string, timeZone?: string }} [options] The year up to today
 *   when `from` and `to` are left out. `timeZone` places each timestamp on a day; UTC when left out.
 * @returns {Contributions}
 */
function parse(heatmap, options = {}) {
    const days = new Map();
    for (const { timestamp, contributions } of heatmap) {
        const date = dateIn(timestamp * 1000, options.timeZone);
        days.set(date, { count: (days.get(date)?.count ?? 0) + contributions });
    }
    const to = options.to ?? latest([...days.keys(), today(options.timeZone)]);
    return build({ source: "gitea", user: options.user, from: options.from ?? yearBefore(to), to, days });
}

/**
 * @typedef {object} FetchOptions
 * @property {string} user
 * @property {string} baseUrl The instance, such as "https://codeberg.org".
 * @property {string} [token] Only for users whose activity isn't public.
 * @property {string} [from] First day to keep, "YYYY-MM-DD". Gitea has the last year only.
 * @property {string} [to] Last day to keep. Today when left out.
 * @property {string} [timeZone] IANA name for placing each day. UTC when left out.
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
    const { user, from, to, timeZone } = options;
    return parse(await response.json(), { user, from, to, timeZone });
}

export const gitea = { parse, fetch: fetchContributions };
