// Dates are "YYYY-MM-DD" strings everywhere. They are turned into UTC
// midnights only to count days, so no time zone can move a day.

const DAY = 86_400_000;
const PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {string} date
 * @returns {number} UTC midnight in milliseconds.
 */
export function toTime(date) {
    const time = PATTERN.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
    if (Number.isNaN(time)) throw new TypeError(`Expected a date like "2026-03-02", got ${JSON.stringify(date)}`);
    return time;
}

/**
 * @param {number} time
 * @returns {string}
 */
export function fromTime(time) {
    return new Date(time).toISOString().slice(0, 10);
}

/**
 * @param {string} date
 * @param {number} days
 */
export function addDays(date, days) {
    return fromTime(toTime(date) + days * DAY);
}

/**
 * Days from `from` to `to`; 0 when they are the same day.
 *
 * @param {string} from
 * @param {string} to
 */
export function daysBetween(from, to) {
    return Math.round((toTime(to) - toTime(from)) / DAY);
}

/**
 * @param {string} date
 * @returns {number} 0 for Sunday to 6 for Saturday.
 */
export function weekday(date) {
    return new Date(toTime(date)).getUTCDay();
}

/**
 * The first day of the week that holds `date`.
 *
 * @param {string} date
 * @param {number} weekStart 0 for Sunday, 1 for Monday.
 */
export function startOfWeek(date, weekStart) {
    return addDays(date, -((weekday(date) - weekStart + 7) % 7));
}

/**
 * Every date from `from` to `to`, both included.
 *
 * @param {string} from
 * @param {string} to
 */
export function eachDate(from, to) {
    const dates = [];
    for (let time = toTime(from), end = toTime(to); time <= end; time += DAY) dates.push(fromTime(time));
    return dates;
}

/**
 * The calendar date of an instant in a time zone.
 *
 * @param {string | number | Date} instant
 * @param {string} [timeZone] An IANA name such as "Europe/London". UTC when left out.
 */
export function dateIn(instant, timeZone = "UTC") {
    const parts = formatter(timeZone).formatToParts(new Date(instant));
    const part = (type) => parts.find((p) => p.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
}

/**
 * The date whose UTC midnight is nearest to an instant, for timestamps that
 * stand for a whole day.
 *
 * @param {string | number | Date} instant
 */
export function nearestDate(instant) {
    return fromTime(Math.round(new Date(instant).getTime() / DAY) * DAY);
}

/** @param {string} [timeZone] */
export function today(timeZone) {
    return dateIn(Date.now(), timeZone);
}

/**
 * Same day of the month, one year earlier, plus a day: the range GitHub
 * shows as "the last year".
 *
 * @param {string} to
 */
export function yearBefore(to) {
    const [year, month, day] = to.split("-").map(Number);
    const time = Date.UTC(year - 1, month - 1, day);
    return fromTime(time + DAY);
}

/**
 * The last of some dates.
 *
 * @param {string[]} dates
 */
export function latest(dates) {
    return dates.reduce((a, b) => (b > a ? b : a));
}

const formatters = new Map();

function formatter(timeZone) {
    if (!formatters.has(timeZone)) {
        const format = new Intl.DateTimeFormat("en-US", {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        });
        formatters.set(timeZone, format);
    }
    return formatters.get(timeZone);
}
