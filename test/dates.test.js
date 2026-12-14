import assert from "node:assert/strict";
import test from "node:test";
import { addDays, dateIn, daysBetween, eachDate, startOfWeek, toTime, weekday, yearBefore } from "../src/dates.js";

test("counts days across months and years", () => {
    assert.equal(addDays("2026-02-28", 1), "2026-03-01");
    assert.equal(addDays("2026-01-01", -1), "2025-12-31");
    assert.equal(daysBetween("2025-12-15", "2026-12-14"), 364);
    assert.deepEqual(eachDate("2026-02-27", "2026-03-01"), ["2026-02-27", "2026-02-28", "2026-03-01"]);
});

test("knows weekdays and week starts", () => {
    assert.equal(weekday("2026-03-01"), 0);
    assert.equal(startOfWeek("2026-03-04", 0), "2026-03-01");
    assert.equal(startOfWeek("2026-03-01", 1), "2026-02-23");
});

test("places an instant on its local day", () => {
    assert.equal(dateIn("2026-03-02T23:30:00Z"), "2026-03-02");
    assert.equal(dateIn("2026-03-02T23:30:00Z", "Europe/Bucharest"), "2026-03-03");
    assert.equal(dateIn("2026-03-02T03:00:00Z", "America/Los_Angeles"), "2026-03-01");
});

test("a year back starts the day after the same date", () => {
    assert.equal(yearBefore("2026-12-14"), "2025-12-15");
});

test("refuses dates in other shapes", () => {
    assert.throws(() => toTime("2026-3-2"), /Expected a date/);
    assert.throws(() => toTime("2026-02-30T00:00"), /Expected a date/);
});
