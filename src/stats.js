import { KINDS, noKinds } from "./contributions.js";
import { daysBetween, startOfWeek, weekday } from "./dates.js";

/** @typedef {import("./contributions.js").Contributions} Contributions */
/** @typedef {import("./contributions.js").Kinds} Kinds */

/**
 * @typedef {object} Streak
 * @property {string} from
 * @property {string} to
 * @property {number} length Days.
 */

/**
 * @typedef {object} Stats
 * @property {number} total
 * @property {number} activeDays Days with at least one contribution.
 * @property {number} average Contributions per day over the whole range.
 * @property {{ current: Streak | null, longest: Streak | null }} streaks `current` ends on the last day, or the
 *   day before it, so a day not yet over doesn't break it.
 * @property {{ date: string, count: number } | null} busiestDay
 * @property {number[]} weekdays Totals from Sunday (0) to Saturday (6).
 * @property {number | null} busiestWeekday 0 for Sunday to 6 for Saturday.
 * @property {{ start: string, total: number }[]} weeks
 * @property {{ month: string, total: number }[]} months `month` is "YYYY-MM".
 * @property {Kinds & { other: number } | null} kinds Null when the source doesn't know them.
 */

/**
 * @param {Contributions} data
 * @param {{ weekStart?: number }} [options] `weekStart` is 0 for Sunday (the default) to 6 for Saturday.
 * @returns {Stats}
 */
export function stats(data, options = {}) {
    const weekStart = options.weekStart ?? 0;
    const weekdays = [0, 0, 0, 0, 0, 0, 0];
    const weeks = new Map();
    const months = new Map();
    const kinds = data.days.some((day) => day.kinds) ? { ...noKinds(), other: 0 } : null;
    let total = 0;
    let activeDays = 0;
    let busiestDay = null;

    for (const day of data.days) {
        total += day.count;
        if (day.count > 0) activeDays++;
        if (day.count > (busiestDay?.count ?? 0)) busiestDay = { date: day.date, count: day.count };
        weekdays[weekday(day.date)] += day.count;
        add(weeks, startOfWeek(day.date, weekStart), day.count);
        add(months, day.date.slice(0, 7), day.count);
        if (kinds && day.kinds) for (const kind of [...KINDS, "other"]) kinds[kind] += day.kinds[kind];
    }

    const busiestWeekday = total ? weekdays.indexOf(Math.max(...weekdays)) : null;
    return {
        total,
        activeDays,
        average: data.days.length ? total / data.days.length : 0,
        streaks: streaks(data),
        busiestDay,
        weekdays,
        busiestWeekday,
        weeks: [...weeks].map(([start, total]) => ({ start, total })),
        months: [...months].map(([month, total]) => ({ month, total })),
        kinds,
    };
}

/** @param {Contributions} data */
function streaks(data) {
    /** @type {Streak | null} */
    let longest = null;
    /** @type {Streak | null} */
    let last = null;
    let running = false;
    for (const day of data.days) {
        if (day.count === 0) {
            running = false;
            continue;
        }
        last = running
            ? { ...last, to: day.date, length: last.length + 1 }
            : { from: day.date, to: day.date, length: 1 };
        running = true;
        if (last.length > (longest?.length ?? 0)) longest = last;
    }
    const current = last && daysBetween(last.to, data.to) <= 1 ? last : null;
    return { current, longest };
}

function add(map, key, count) {
    map.set(key, (map.get(key) ?? 0) + count);
}
