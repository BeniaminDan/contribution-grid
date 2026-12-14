import { startOfWeek, weekday } from "./dates.js";

/** @typedef {import("./contributions.js").Contributions} Contributions */
/** @typedef {import("./contributions.js").Day} Day */

/**
 * @typedef {object} Week
 * @property {string} start The week's first date, even when that day is outside the range.
 * @property {(Day | null)[]} days Seven slots in weekday order from `weekStart`; null outside the range.
 */

/**
 * @typedef {object} MonthLabel
 * @property {string} month "YYYY-MM".
 * @property {string} label Short month name in the chosen locale.
 * @property {number} week Index of the week where the month starts.
 * @property {number} span Weeks until the next label. Hide labels with a small span to keep them apart.
 */

/**
 * @typedef {object} Grid
 * @property {Week[]} weeks
 * @property {MonthLabel[]} months
 * @property {string[]} weekdays Short weekday names, one per slot of a week.
 */

/**
 * @typedef {object} LayoutOptions
 * @property {number} [weekStart] 0 for Sunday (the default), 1 for Monday, up to 6 for Saturday.
 * @property {string} [locale] For month and weekday names. "en" when left out.
 */

/**
 * Places every day in a week and every week in order, like GitHub's graph.
 * Indexes only: draw the weeks as columns, as rows, or any way you like.
 *
 * @param {Contributions} data
 * @param {LayoutOptions} [options]
 * @returns {Grid}
 */
export function layout(data, options = {}) {
    const weekStart = options.weekStart ?? 0;
    const weeks = toWeeks(data.days, weekStart);
    const months = [];
    weeks.forEach((week, index) => {
        for (const day of week.days) {
            if (day && (day.date.endsWith("-01") || day === data.days[0])) {
                months.push({ month: day.date.slice(0, 7), label: monthName(day.date, options.locale), week: index });
            }
        }
    });
    return {
        weeks,
        months: months.map((month, i) => ({ ...month, span: (months[i + 1]?.week ?? weeks.length) - month.week })),
        weekdays: weekdayNames(weekStart, options.locale),
    };
}

/**
 * @typedef {object} MonthBlock
 * @property {string} month "YYYY-MM".
 * @property {string} label
 * @property {Week[]} weeks Only this month's days; the rest are null.
 */

/**
 * One small grid per month, for narrow screens or a calendar look.
 *
 * @param {Contributions} data
 * @param {LayoutOptions} [options]
 * @returns {MonthBlock[]}
 */
export function layoutMonths(data, options = {}) {
    const weekStart = options.weekStart ?? 0;
    const byMonth = new Map();
    for (const day of data.days) {
        const month = day.date.slice(0, 7);
        if (!byMonth.has(month)) byMonth.set(month, []);
        byMonth.get(month).push(day);
    }
    return [...byMonth].map(([month, days]) => ({
        month,
        label: monthName(days[0].date, options.locale),
        weeks: toWeeks(days, weekStart),
    }));
}

/**
 * @param {Day[]} days In order, without gaps.
 * @param {number} weekStart
 * @returns {Week[]}
 */
function toWeeks(days, weekStart) {
    if (!days.length) return [];
    const lead = (weekday(days[0].date) - weekStart + 7) % 7;
    const slots = [...Array(lead).fill(null), ...days];
    const weeks = [];
    for (let i = 0; i < slots.length; i += 7) {
        const week = slots.slice(i, i + 7);
        while (week.length < 7) week.push(null);
        weeks.push({ start: startOfWeek(days[Math.max(0, i - lead)].date, weekStart), days: week });
    }
    return weeks;
}

function monthName(date, locale = "en") {
    return new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function weekdayNames(weekStart, locale = "en") {
    const format = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => format.format(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7))));
}
