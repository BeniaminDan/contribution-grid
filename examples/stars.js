import { cells, layout } from "contribution-grid";

/** Gold stars for the best days, dots for the rest. */
export function stars(data, { size = 14, gap = 3, colors, ink = "#141414" } = {}) {
    const grid = cells(layout(data, { weekStart: 1 }), { size, gap });
    const half = size / 2;
    const top = data.levels - 2;
    const marks = grid.cells.map(({ day, x, y }) => {
        if (day.level >= top) return star(x + half, y + half, half + 1, colors[day.level], ink);
        if (day.level === 0) return `<circle cx="${x + half}" cy="${y + half}" r="1.6" fill="${ink}"/>`;
        return `<circle cx="${x + half}" cy="${y + half}" r="${half * 0.55}" fill="${colors[day.level]}" stroke="${ink}" stroke-width="1.2"/>`;
    });
    return `<svg viewBox="-2 -2 ${grid.width + 4} ${grid.height + 4}" role="img">${marks.join("")}</svg>`;
}

function star(cx, cy, radius, fill, ink) {
    const points = Array.from({ length: 10 }, (_, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? radius * 0.45 : radius;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
    });
    return `<polygon points="${points.join(" ")}" fill="${fill}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>`;
}
