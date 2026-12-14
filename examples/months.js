import { cells, layoutMonths } from "contribution-grid";

/** One small calendar per month, three to a row. */
export function months(data, { size = 7, gap = 2, perRow = 3, colors, ink = "#141414" } = {}) {
    const step = size + gap;
    const blockWidth = 7 * step;
    const blockHeight = 6 * step + 16;

    const blocks = layoutMonths(data, { weekStart: 1 }).map((month, i) => {
        const left = (i % perRow) * (blockWidth + 12);
        const top = Math.floor(i / perRow) * (blockHeight + 10);
        const days = cells(month, { size, gap, direction: "down" }).cells.map(
            ({ day, x, y }) =>
                `<rect x="${left + x}" y="${top + 14 + y}" width="${size}" height="${size}" rx="1.5" fill="${colors[day.level]}" stroke="${ink}" stroke-width="0.9"/>`,
        );
        return `<text x="${left}" y="${top + 9}" font-size="9" font-weight="600" fill="${ink}">${month.label}</text>${days.join("")}`;
    });

    const rows = Math.ceil(blocks.length / perRow);
    const width = perRow * (blockWidth + 12) - 12;
    return `<svg viewBox="0 0 ${width} ${rows * (blockHeight + 10)}" role="img">${blocks.join("")}</svg>`;
}
