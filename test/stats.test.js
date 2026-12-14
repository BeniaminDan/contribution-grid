import assert from "node:assert/strict";
import test from "node:test";
import { fromDays, github, stats } from "../src/index.js";
import { fixture } from "./helpers.js";

// 2026-03-01 is a Sunday.
const data = fromDays(
    [0, 2, 1, 0, 5, 5, 1, 1, 0, 3].map((count, i) => ({ date: `2026-03-${String(i + 1).padStart(2, "0")}`, count })),
);

test("totals and the busiest days", () => {
    const result = stats(data);
    assert.equal(result.total, 18);
    assert.equal(result.activeDays, 7);
    assert.equal(result.average, 1.8);
    assert.deepEqual(result.busiestDay, { date: "2026-03-05", count: 5 });
    assert.deepEqual(result.weekdays, [1, 2, 4, 0, 5, 5, 1]);
    assert.equal(result.busiestWeekday, 4);
    assert.equal(result.kinds, null);
});

test("streaks", () => {
    const { streaks } = stats(data);
    assert.deepEqual(streaks.longest, { from: "2026-03-05", to: "2026-03-08", length: 4 });
    assert.deepEqual(streaks.current, { from: "2026-03-10", to: "2026-03-10", length: 1 });
});

test("a streak that ended yesterday still counts as current", () => {
    const quietToday = fromDays([...data.days.slice(0, 8), { date: "2026-03-09", count: 0 }]);
    assert.deepEqual(stats(quietToday).streaks.current, { from: "2026-03-05", to: "2026-03-08", length: 4 });
    const quietTwoDays = fromDays([...data.days.slice(0, 8)], { to: "2026-03-10" });
    assert.equal(stats(quietTwoDays).streaks.current, null);
});

test("sums by week and month", () => {
    const sunday = stats(data);
    assert.deepEqual(sunday.weeks, [
        { start: "2026-03-01", total: 14 },
        { start: "2026-03-08", total: 4 },
    ]);
    const monday = stats(data, { weekStart: 1 });
    assert.deepEqual(
        monday.weeks.map((week) => week.start),
        ["2026-02-23", "2026-03-02", "2026-03-09"],
    );
    assert.deepEqual(sunday.months, [{ month: "2026-03", total: 18 }]);
});

test("adds up kinds when the source has them", () => {
    const { kinds } = stats(github.parse(fixture("github.json")));
    assert.deepEqual(kinds, { commits: 10, pullRequests: 1, issues: 1, reviews: 1, other: 4 });
});

test("nothing to count", () => {
    const empty = stats(fromDays([], { from: "2026-03-01", to: "2026-03-03" }));
    assert.equal(empty.total, 0);
    assert.equal(empty.busiestDay, null);
    assert.equal(empty.busiestWeekday, null);
    assert.deepEqual(empty.streaks, { current: null, longest: null });
});
