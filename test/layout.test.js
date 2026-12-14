import assert from "node:assert/strict";
import test from "node:test";
import { cells, fromDays, layout, layoutMonths } from "../src/index.js";

// Wednesday 2026-01-28 to Tuesday 2026-02-10.
const data = fromDays([], { from: "2026-01-28", to: "2026-02-10" });
const dates = (week) => week.days.map((day) => day?.date.slice(5) ?? null);

test("weeks start on Sunday and pad outside the range", () => {
    const grid = layout(data);
    assert.equal(grid.weeks.length, 3);
    assert.equal(grid.weeks[0].start, "2026-01-25");
    assert.deepEqual(dates(grid.weeks[0]), [null, null, null, "01-28", "01-29", "01-30", "01-31"]);
    assert.deepEqual(dates(grid.weeks[2]), ["02-08", "02-09", "02-10", null, null, null, null]);
    assert.deepEqual(grid.weekdays, ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
});

test("weeks can start on Monday", () => {
    const grid = layout(data, { weekStart: 1 });
    assert.equal(grid.weeks[0].start, "2026-01-26");
    assert.deepEqual(dates(grid.weeks[0]), [null, null, "01-28", "01-29", "01-30", "01-31", "02-01"]);
    assert.equal(grid.weekdays[0], "Mon");
});

test("month labels sit on the week each month starts", () => {
    assert.deepEqual(layout(data).months, [
        { month: "2026-01", label: "Jan", week: 0, span: 1 },
        { month: "2026-02", label: "Feb", week: 1, span: 2 },
    ]);
    assert.equal(layout(data, { locale: "fr" }).months[1].label, "févr.");
});

test("one block per month", () => {
    const blocks = layoutMonths(data);
    assert.deepEqual(
        blocks.map((block) => [block.month, block.weeks.length]),
        [
            ["2026-01", 1],
            ["2026-02", 2],
        ],
    );
    assert.deepEqual(dates(blocks[1].weeks[0]), ["02-01", "02-02", "02-03", "02-04", "02-05", "02-06", "02-07"]);
});

test("cells across and down", () => {
    const grid = layout(data);
    const across = cells(grid, { size: 10, gap: 2 });
    assert.equal(across.width, 34);
    assert.equal(across.height, 82);
    assert.equal(across.cells.length, 14);
    assert.deepEqual(pick(across.cells[0]), { date: "2026-01-28", week: 0, slot: 3, x: 0, y: 36 });
    assert.deepEqual(across.months[1].offset, 12);

    const down = cells(grid, { size: 10, gap: 2, direction: "down" });
    assert.equal(down.width, 82);
    assert.equal(down.height, 34);
    assert.deepEqual(pick(down.cells[0]), { date: "2026-01-28", week: 0, slot: 3, x: 36, y: 0 });
});

function pick({ day, week, slot, x, y }) {
    return { date: day.date, week, slot, x, y };
}
