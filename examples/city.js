import { cells, layout } from "contribution-grid";

/**
 * Every day as a tower on an isometric grid: the busier the day, the
 * taller the tower.
 */
export function city(data, { unit = 10, colors, ink = "#141414" } = {}) {
    const grid = layout(data, { weekStart: 1 });
    const busiest = Math.max(...data.days.map((day) => day.count));
    const top = unit * (2.5 + busiest * 0.42);
    const side = unit * 0.86;

    // Draw from the back so nearer towers cover the ones behind.
    const towers = cells(grid, { size: 1, gap: 0 }).cells.sort((a, b) => a.week + a.slot - (b.week + b.slot));

    const shapes = towers.map(({ day, week, slot }) => {
        const height = day.count ? unit * (0.6 + day.count * 0.42) : unit * 0.25;
        const x = (week - slot + 7) * unit;
        const y = (week + slot) * unit * 0.5 + top;
        const roof = [
            [x, y - height],
            [x + side, y - height + side / 2],
            [x, y - height + side],
            [x - side, y - height + side / 2],
        ];
        const left = [roof[3], roof[2], [x, y + side], [x - side, y + side / 2]];
        const right = [roof[1], roof[2], [x, y + side], [x + side, y + side / 2]];
        const color = colors[day.level];
        return [
            polygon(left, shade(color, 0.78), ink, unit),
            polygon(right, shade(color, 0.9), ink, unit),
            polygon(roof, color, ink, unit),
        ].join("");
    });

    const width = (grid.weeks.length + 7) * unit;
    const height = (grid.weeks.length + 7) * unit * 0.5 + top;
    return `<svg viewBox="0 0 ${width} ${height}" role="img">${shapes.join("")}</svg>`;
}

function polygon(points, fill, ink, unit) {
    const list = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    return `<polygon points="${list}" fill="${fill}" stroke="${ink}" stroke-width="${unit * 0.09}" stroke-linejoin="round"/>`;
}

function shade(hex, amount) {
    const value = parseInt(hex.slice(1), 16);
    const channels = [value >> 16, (value >> 8) & 255, value & 255].map((c) => Math.round(c * amount));
    return `rgb(${channels.join(",")})`;
}
