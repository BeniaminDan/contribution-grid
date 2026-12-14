import { build } from "../contributions.js";
import { toTime } from "../dates.js";

/** @typedef {import("../contributions.js").Contributions} Contributions */

/**
 * Any daily counts: runs, pages written, songs played. Days that appear
 * twice are added up, and missing days count as 0.
 *
 * @param {{ date: string, count: number }[]} list
 * @param {{ from?: string, to?: string, source?: string, user?: string }} [options]
 * @returns {Contributions}
 */
export function fromDays(list, options = {}) {
    const days = new Map();
    for (const { date, count } of list) {
        toTime(date);
        if (!(count >= 0)) throw new TypeError(`Expected a count of 0 or more on ${date}, got ${count}`);
        days.set(date, { count: (days.get(date)?.count ?? 0) + count });
    }
    const dates = [...days.keys()].sort();
    const from = options.from ?? dates[0];
    const to = options.to ?? dates[dates.length - 1];
    if (!from || !to) throw new Error("No days, and no range to show");
    return build({ source: options.source ?? "custom", user: options.user, from, to, days });
}
