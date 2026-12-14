import { cells, layout } from "contribution-grid";

/**
 * The classic grid. With `direction: "down"`, weeks run down the page,
 * which fits a phone.
 */
export function squares(data, { size = 10, gap = 3, radius = 2, direction = "across", colors, ink = "#141414" } = {}) {
    const grid = cells(layout(data, { weekStart: 1 }), { size, gap, direction });
    const rects = grid.cells.map(
        ({ day, x, y }) =>
            `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" fill="${colors[day.level]}" stroke="${ink}" stroke-width="1.2"><title>${day.count} on ${day.date}</title></rect>`,
    );
    return `<svg viewBox="-1 -1 ${grid.width + 2} ${grid.height + 2}" role="img">${rects.join("")}</svg>`;
}
