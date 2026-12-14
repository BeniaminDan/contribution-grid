import { build } from "../contributions.js";
import { today, yearBefore } from "../dates.js";
import { request } from "./request.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

// The calendar GitHub draws on profile pages. It needs no token, but it is
// not an API: GitHub can change it at any time, and browsers block it, so
// read it on a server. Counts only; levels come from `quantiles(4)`, since
// GitHub sets its own per page.

/**
 * Reads the calendar's HTML.
 *
 * @param {string | string[]} pages One page per year when the range spans more than one.
 * @param {{ user?: string, from?: string, to?: string }} [options] `from` and `to` cut the days to a range.
 * @returns {Contributions}
 */
function parse(pages, options = {}) {
    const days = new Map();
    for (const html of [pages].flat()) {
        const counts = new Map();
        for (const tip of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
            const target = attributes(tip[1]).for;
            const count = tip[2].match(/^\s*([\d,]+) contributions?/);
            if (target) counts.set(target, count ? Number(count[1].replaceAll(",", "")) : 0);
        }
        for (const cell of html.matchAll(/<td\b([^>]*\bdata-date="[^"]*"[^>]*)>/g)) {
            const { "data-date": date, id } = attributes(cell[1]);
            days.set(date, { count: counts.get(id) ?? 0 });
        }
    }
    if (!days.size) throw new Error("GitHub page: no calendar found");

    const dates = [...days.keys()].sort();
    return build({
        source: "github",
        user: options.user,
        from: options.from ?? dates[0],
        to: options.to ?? dates[dates.length - 1],
        days,
    });
}

/**
 * @typedef {object} FetchOptions
 * @property {string} user GitHub login.
 * @property {string} [from] First day, "YYYY-MM-DD". A year before `to` when left out.
 * @property {string} [to] Last day, "YYYY-MM-DD". Today when left out.
 * @property {string} [baseUrl] For GitHub Enterprise. "https://github.com" when left out.
 * @property {typeof fetch} [fetch]
 * @property {AbortSignal} [signal]
 */

/**
 * @param {FetchOptions} options
 * @returns {Promise<Contributions>}
 */
async function fetchContributions(options) {
    const to = options.to ?? today();
    const from = options.from ?? yearBefore(to);
    const base = options.baseUrl ?? "https://github.com";
    const pages = [];
    for (const [start, end] of byYear(from, to)) {
        const url = `${base}/users/${encodeURIComponent(options.user)}/contributions?from=${start}&to=${end}`;
        const response = await request(url, { fetch: options.fetch, signal: options.signal });
        pages.push(await response.text());
    }
    return parse(pages, { user: options.user, from, to });
}

function byYear(from, to) {
    const ranges = [];
    for (let year = Number(from.slice(0, 4)); year <= Number(to.slice(0, 4)); year++) {
        const start = `${year}-01-01` < from ? from : `${year}-01-01`;
        const end = `${year}-12-31` > to ? to : `${year}-12-31`;
        ranges.push([start, end]);
    }
    return ranges;
}

function attributes(source) {
    const found = {};
    for (const [, name, value] of source.matchAll(/([\w-]+)="([^"]*)"/g)) found[name] = value;
    return found;
}

export const githubPage = { parse, fetch: fetchContributions };
