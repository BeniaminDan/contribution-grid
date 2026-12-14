/** @typedef {import("./contributions.js").Contributions} Contributions */

/**
 * Turns counts into levels. It sees every count in the data first, so it can
 * fit itself to them, then returns how many levels there are (0 included)
 * and the level for any count.
 *
 * @typedef {(counts: number[]) => { levels: number, level: (count: number) => number }} Scale
 */

/**
 * Sets every day's level with a scale. Every source starts with
 * `quantiles(4)`, the way GitHub sets its own.
 *
 * @param {Contributions} data
 * @param {Scale} scale
 * @returns {Contributions}
 */
export function levels(data, scale) {
    const fitted = scale(data.days.map((day) => day.count));
    const days = data.days.map((day) => ({ ...day, level: fitted.level(day.count) }));
    return { ...data, levels: fitted.levels, days };
}

/**
 * Equal shares of the active days per level, like GitHub's own graph.
 *
 * @param {number} [steps] Levels above 0.
 * @returns {Scale}
 */
export function quantiles(steps = 4) {
    return (counts) => {
        const active = counts.filter((count) => count > 0).sort((a, b) => a - b);
        const bounds = [];
        for (let i = 1; i < steps; i++) bounds.push(quantile(active, i / steps));
        return {
            levels: steps + 1,
            level: (count) => (count > 0 ? 1 + bounds.filter((bound) => count > bound).length : 0),
        };
    };
}

// Linear between the two nearest values, as spreadsheets do.
function quantile(sorted, fraction) {
    if (!sorted.length) return 0;
    const at = (sorted.length - 1) * fraction;
    const low = Math.floor(at);
    return sorted[low] + (sorted[Math.min(low + 1, sorted.length - 1)] - sorted[low]) * (at - low);
}

/**
 * Equal widths from 1 to the busiest day.
 *
 * @param {number} [steps] Levels above 0.
 * @returns {Scale}
 */
export function linear(steps = 4) {
    return (counts) => {
        const max = Math.max(0, ...counts);
        return {
            levels: steps + 1,
            level: (count) => (count > 0 ? Math.max(1, Math.ceil((count / max) * steps)) : 0),
        };
    };
}

/**
 * Like `linear`, on a log scale, so a few huge days don't flatten the rest.
 *
 * @param {number} [steps] Levels above 0.
 * @returns {Scale}
 */
export function log(steps = 4) {
    return (counts) => {
        const max = Math.log1p(Math.max(0, ...counts));
        return {
            levels: steps + 1,
            level: (count) => (count > 0 ? Math.max(1, Math.ceil((Math.log1p(count) / max) * steps)) : 0),
        };
    };
}

/**
 * Fixed counts where each level starts. `thresholds([1, 4, 8, 15])` puts
 * 1 to 3 in level 1, 4 to 7 in level 2 and so on.
 *
 * @param {number[]} starts In increasing order.
 * @returns {Scale}
 */
export function thresholds(starts) {
    return () => ({
        levels: starts.length + 1,
        level: (count) => starts.filter((start) => count >= start).length,
    });
}

/**
 * @typedef {object} LegendEntry
 * @property {number} level
 * @property {number | null} min Fewest contributions on a day at this level, or null when no day has it.
 * @property {number | null} max
 */

/**
 * One entry per level with the counts it really holds in this data, for a
 * "Less ... More" key.
 *
 * @param {Contributions} data
 * @returns {LegendEntry[]}
 */
export function legend(data) {
    const entries = Array.from({ length: data.levels }, (_, level) => ({ level, min: null, max: null }));
    for (const { level, count } of data.days) {
        const entry = entries[level];
        if (!entry) continue;
        entry.min = entry.min === null ? count : Math.min(entry.min, count);
        entry.max = entry.max === null ? count : Math.max(entry.max, count);
    }
    return entries;
}
