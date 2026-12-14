/** @typedef {import("./contributions.js").Day} Day */
/** @typedef {import("./layout.js").Week} Week */
/** @typedef {import("./layout.js").MonthLabel} MonthLabel */

/**
 * @typedef {object} Cell
 * @property {Day} day
 * @property {number} week Index of the week.
 * @property {number} slot Index of the day within its week.
 * @property {number} x Left edge.
 * @property {number} y Top edge.
 */

/**
 * @typedef {object} CellsOptions
 * @property {number} [size] Side of a square. 10 when left out.
 * @property {number} [gap] Space between squares. 2 when left out.
 * @property {"across" | "down"} [direction] Weeks as columns ("across", the default) or as rows ("down").
 */

/**
 * Pixel positions for SVG, canvas or absolute positioning. Days outside the
 * range get no cell.
 *
 * @param {{ weeks: Week[], months?: MonthLabel[] }} grid From `layout`, or one block from `layoutMonths`.
 * @param {CellsOptions} [options]
 * @returns {{ width: number, height: number, cells: Cell[], months: (MonthLabel & { offset: number })[] }}
 *   `offset` is where a month's label goes along the weeks.
 */
export function cells(grid, options = {}) {
    const size = options.size ?? 10;
    const step = size + (options.gap ?? 2);
    const down = options.direction === "down";
    const along = Math.max(0, grid.weeks.length * step - (step - size));
    const across = 7 * step - (step - size);

    const list = [];
    grid.weeks.forEach((week, w) => {
        week.days.forEach((day, slot) => {
            if (!day) return;
            list.push({ day, week: w, slot, x: (down ? slot : w) * step, y: (down ? w : slot) * step });
        });
    });

    return {
        width: down ? across : along,
        height: down ? along : across,
        cells: list,
        months: (grid.months ?? []).map((month) => ({ ...month, offset: month.week * step })),
    };
}
