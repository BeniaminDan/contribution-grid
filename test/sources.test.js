import assert from "node:assert/strict";
import test from "node:test";
import { fromDays, gitea, githubPage, gitlab } from "../src/index.js";
import { today, yearBefore } from "../src/dates.js";
import { fakeFetch, fixture } from "./helpers.js";

test("reads GitHub's profile calendar", () => {
    const data = githubPage.parse(fixture("github-page.html"), { user: "octo" });
    assert.equal(data.from, "2026-03-01");
    assert.equal(data.to, "2026-03-08");
    assert.equal(data.levels, 5);
    assert.deepEqual(data.days[1], { date: "2026-03-02", count: 1, level: 1 });
    assert.deepEqual(data.days[7], { date: "2026-03-08", count: 1204, level: 4 });
    assert.equal(data.days[3].count, 0);
    assert.deepEqual(data.repos, []);
});

test("fetches GitHub's profile calendar one year at a time", async () => {
    const fetch = fakeFetch(() => ({ body: fixture("github-page.html") }));
    await githubPage.fetch({ user: "octo", from: "2025-12-01", to: "2026-03-08", fetch });
    assert.deepEqual(
        fetch.calls.map((call) => call.url),
        [
            "https://github.com/users/octo/contributions?from=2025-12-01&to=2025-12-31",
            "https://github.com/users/octo/contributions?from=2026-01-01&to=2026-03-08",
        ],
    );
});

test("reads GitLab's calendar and fits levels", () => {
    const data = gitlab.parse({ "2026-03-02": 4, "2026-03-05": 1 }, { from: "2026-03-01", to: "2026-03-07" });
    assert.equal(data.source, "gitlab");
    assert.equal(data.days.length, 7);
    assert.equal(data.days[1].count, 4);
    assert.equal(data.days[1].level, 4);
    assert.equal(data.days[4].level, 1);
    assert.equal(data.levels, 5);
});

test("GitLab and Gitea show the year up to today", () => {
    const end = today();
    for (const data of [gitlab.parse({ "2025-03-02": 4 }), gitea.parse([{ timestamp: 1, contributions: 1 }])]) {
        assert.equal(data.to, end);
        assert.equal(data.from, yearBefore(end));
    }
});

test("a range can't end before it starts", () => {
    assert.throws(() => fromDays([], { from: "2026-03-02", to: "2026-03-01" }), RangeError);
});

test("fetches GitLab from your own server", async () => {
    const fetch = fakeFetch(() => ({ body: { "2026-03-02": 4 } }));
    await gitlab.fetch({ user: "octo", baseUrl: "https://git.example.com", fetch });
    assert.equal(fetch.calls[0].url, "https://git.example.com/users/octo/calendar.json");
});

test("adds up Gitea's timestamps per day", () => {
    const heatmap = [
        { timestamp: Date.parse("2026-03-02T09:00:00Z") / 1000, contributions: 2 },
        { timestamp: Date.parse("2026-03-02T22:15:00Z") / 1000, contributions: 3 },
    ];
    const utc = gitea.parse(heatmap, { from: "2026-03-01", to: "2026-03-03" });
    assert.deepEqual(
        utc.days.map((day) => day.count),
        [0, 5, 0],
    );
    const local = gitea.parse(heatmap, { from: "2026-03-01", to: "2026-03-03", timeZone: "Europe/Bucharest" });
    assert.deepEqual(
        local.days.map((day) => day.count),
        [0, 2, 3],
    );
});

test("Gitea needs an instance", async () => {
    await assert.rejects(gitea.fetch({ user: "octo" }), /needs a baseUrl/);
});

test("takes any daily counts", () => {
    const data = fromDays([
        { date: "2026-03-03", count: 2 },
        { date: "2026-03-01", count: 1 },
        { date: "2026-03-03", count: 1 },
    ]);
    assert.equal(data.source, "custom");
    assert.deepEqual(
        data.days.map((day) => [day.date, day.count]),
        [
            ["2026-03-01", 1],
            ["2026-03-02", 0],
            ["2026-03-03", 3],
        ],
    );
    assert.deepEqual(data.years, [2026]);
    assert.throws(() => fromDays([{ date: "2026-03-01", count: -1 }]), /count of 0 or more/);
    assert.throws(() => fromDays([]), /No days/);
});
