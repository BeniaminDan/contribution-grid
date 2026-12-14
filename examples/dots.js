import { cells, layout } from "contribution-grid";

/** Busier days are bigger dots. */
export function dots(data, { step = 10, colors, ink = "#141414" } = {}) {
    const grid = cells(layout(data, { weekStart: 1 }), { size: step, gap: 0 });
    const radius = (level) => (step / 2) * (0.2 + (0.8 * level) / (data.levels - 1));
    const circles = grid.cells.map(({ day, x, y }) => {
        const outline = day.level ? `stroke="${ink}" stroke-width="1"` : "";
        const fill = day.level ? colors[day.level] : ink;
        return `<circle cx="${x + step / 2}" cy="${y + step / 2}" r="${radius(day.level)}" fill="${fill}" ${outline}/>`;
    });
    return `<svg viewBox="0 0 ${grid.width} ${grid.height}" role="img">${circles.join("")}</svg>`;
}
