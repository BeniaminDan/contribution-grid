import assert from "node:assert/strict";
import test from "node:test";
import {
    filter,
    fromDays,
    github,
    gitlab,
    legend,
    levels,
    linear,
    log,
    merge,
    quantiles,
    thresholds,
} from "../src/index.js";
import { fixture } from "./helpers.js";

const counts = (data) => data.days.map((day) => day.count);
const levelsOf = (data) => data.days.map((day) => day.level);

test("quantiles split the active days evenly", () => {
    const data = levels(fromDays(days([0, 1, 2, 3, 4, 5, 6, 7, 8])), quantiles(4));
    assert.equal(data.levels, 5);
    assert.deepEqual(levelsOf(data), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test("equal days share the lowest level", () => {
    assert.deepEqual(levelsOf(levels(fromDays(days([0, 3, 3])), quantiles(4))), [0, 1, 1]);
});

test("linear, log and thresholds", () => {
    const data = fromDays(days([0, 1, 10, 50, 100]));
    assert.deepEqual(levelsOf(levels(data, linear(4))), [0, 1, 1, 2, 4]);
    assert.deepEqual(levelsOf(levels(data, log(4))), [0, 1, 3, 4, 4]);
    assert.deepEqual(levelsOf(levels(data, thresholds([1, 20, 60]))), [0, 1, 1, 2, 3]);
    assert.equal(levels(data, thresholds([1, 20, 60])).levels, 4);
});

test("any function can be a scale", () => {
    const even = () => ({ levels: 2, level: (count) => (count % 2 === 0 ? 0 : 1) });
    assert.deepEqual(levelsOf(levels(fromDays(days([1, 2, 3])), even)), [1, 0, 1]);
});

test("legend gives the counts each level holds", () => {
    const data = levels(fromDays(days([0, 1, 2, 9])), thresholds([1, 5, 10]));
    assert.deepEqual(legend(data), [
        { level: 0, min: 0, max: 0 },
        { level: 1, min: 1, max: 2 },
        { level: 2, min: 9, max: 9 },
        { level: 3, min: null, max: null },
    ]);
});

test("merges sources day by day", () => {
    const hub = github.parse(fixture("github.json"));
    const lab = gitlab.parse({ "2026-03-02": 3, "2026-03-09": 1 }, { from: "2026-03-02", to: "2026-03-09" });
    const both = merge(hub, lab);
    assert.equal(both.source, "github+gitlab");
    assert.equal(both.from, "2026-03-01");
    assert.equal(both.to, "2026-03-09");
    assert.equal(both.days[1].count, 10);
    assert.equal(both.days[1].kinds.other, 4);
    assert.equal(both.days[8].count, 1);
    assert.equal(both.hidden, 2);
    assert.equal(both.repos[0].count, 9);
});

test("filters by repo", () => {
    const data = filter(github.parse(fixture("github.json")), { repos: ["octo/lamp"] });
    assert.deepEqual(counts(data), [0, 6, 0, 0, 0, 3, 0]);
    assert.deepEqual(
        data.repos.map((repo) => repo.id),
        ["octo/lamp"],
    );
    assert.equal(data.hidden, 0);
    assert.equal(data.days[1].kinds.other, 0);
});

test("filters by kind", () => {
    const data = filter(github.parse(fixture("github.json")), { kinds: ["commits"] });
    assert.deepEqual(counts(data), [0, 5, 2, 0, 0, 3, 0]);
    const withOther = filter(github.parse(fixture("github.json")), { kinds: ["reviews", "other"] });
    assert.deepEqual(counts(withOther), [0, 1, 1, 0, 0, 1, 2]);
    assert.equal(withOther.hidden, 2);
});

test("filters by range and keeps the source's levels", () => {
    const data = filter(github.parse(fixture("github.json")), { from: "2026-03-02", to: "2026-03-03" });
    assert.deepEqual(levelsOf(data), [4, 2]);
    assert.equal(data.repos.find((repo) => repo.id === "octo/lamp").count, 6);
});

test("can't filter by repo without repos", () => {
    assert.throws(() => filter(fromDays(days([1])), { repos: ["a/b"] }), /no repos or kinds/);
});

function days(list) {
    return list.map((count, i) => ({ date: `2026-03-${String(i + 1).padStart(2, "0")}`, count }));
}
