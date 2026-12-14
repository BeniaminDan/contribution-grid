import { stats } from "contribution-grid";

/** A bar per week; the busiest week stands out. */
export function weeks(data, { bar = 8, gap = 2, height = 90, colors, ink = "#141414" } = {}) {
    const totals = stats(data, { weekStart: 1 }).weeks;
    const most = Math.max(...totals.map((week) => week.total));
    const bars = totals.map((week, i) => {
        const h = 4 + (week.total / most) * (height - 6);
        const fill = week.total === most ? colors[colors.length - 1] : colors[colors.length - 2];
        return `<rect x="${i * (bar + gap) + 1}" y="${height - 1 - h}" width="${bar}" height="${h}" rx="2" fill="${fill}" stroke="${ink}" stroke-width="1.2"><title>${week.total} in the week of ${week.start}</title></rect>`;
    });
    return `<svg viewBox="0 0 ${totals.length * (bar + gap)} ${height}" role="img">${bars.join("")}</svg>`;
}
