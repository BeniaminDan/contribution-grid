import assert from "node:assert/strict";
import test from "node:test";
import { github } from "../src/index.js";
import { fakeFetch, fixture } from "./helpers.js";

test("splits a year into windows of 90 days", () => {
    const list = github.requests({ user: "octo", from: "2025-12-15", to: "2026-12-14" });
    assert.equal(list.length, 5);
    assert.equal(list[0].variables.from, "2025-12-15T00:00:00Z");
    assert.equal(list[0].variables.to, "2026-03-14T23:59:59Z");
    assert.equal(list[1].variables.from, "2026-03-15T00:00:00Z");
    assert.equal(list[4].variables.to, "2026-12-14T23:59:59Z");
    assert.ok(list.every((request) => request.variables.login === "octo" && request.query.includes("$login")));
});

test("reads days, levels, kinds and repos", () => {
    const data = github.parse(fixture("github.json"));
    assert.equal(data.source, "github");
    assert.equal(data.user, "octo");
    assert.equal(data.from, "2026-03-01");
    assert.equal(data.to, "2026-03-07");
    assert.equal(data.levels, 5);
    assert.deepEqual(data.years, [2026, 2025]);
    assert.equal(data.hidden, 2);

    const day = data.days[1];
    assert.equal(day.date, "2026-03-02");
    assert.equal(day.count, 7);
    assert.equal(day.level, 4);
    assert.deepEqual(day.kinds, { commits: 5, pullRequests: 1, issues: 0, reviews: 0, other: 1 });
    assert.deepEqual(day.repos["octo/lamp"], {
        count: 6,
        kinds: { commits: 5, pullRequests: 1, issues: 0, reviews: 0 },
    });

    assert.deepEqual(data.days[0], {
        date: "2026-03-01",
        count: 0,
        level: 0,
        kinds: { ...day.kinds, ...zero() },
        repos: {},
    });
    assert.deepEqual(
        data.repos.map((repo) => [repo.id, repo.count]),
        [
            ["octo/lamp", 9],
            ["friend/kite", 2],
            ["octo/notes", 2],
        ],
    );
    assert.deepEqual(data.repos[0].language, { name: "JavaScript", color: "#f1e05a" });
    assert.equal(data.repos[2].language, null);
});

test("every day's kinds add up to its count", () => {
    for (const day of github.parse(fixture("github.json")).days) {
        const sum = Object.values(day.kinds).reduce((a, b) => a + b, 0);
        assert.equal(sum, day.count, day.date);
    }
});

test("places contributions on days in the given time zone", () => {
    const data = github.parse(fixture("github.json"), { timeZone: "Europe/Bucharest" });
    assert.equal(data.days[1].kinds.pullRequests, 0);
    assert.equal(data.days[2].kinds.pullRequests, 1);
});

test("commits stay on their own day in every time zone", () => {
    for (const timeZone of ["UTC", "Pacific/Honolulu", "America/Los_Angeles", "Asia/Tokyo", "Pacific/Kiritimati"]) {
        const data = github.parse(fixture("github.json"), { timeZone });
        assert.equal(data.days[1].kinds.commits, 5, timeZone);
        assert.equal(data.days[2].kinds.commits, 2, timeZone);
    }
});

test("cuts the calendar to the range asked for", () => {
    const data = github.parse(fixture("github.json"), { from: "2026-03-02", to: "2026-03-03" });
    assert.deepEqual(
        data.days.map((day) => day.date),
        ["2026-03-02", "2026-03-03"],
    );
    assert.equal(data.repos.find((repo) => repo.id === "octo/lamp").count, 6);
});

test("passes on GitHub's errors", () => {
    assert.throws(() => github.parse({ errors: [{ message: "Bad credentials" }] }), /GitHub: Bad credentials/);
    assert.throws(() => github.parse({ data: { user: null } }), /no such user/);
});

test("fetches every window with the token", async () => {
    const fetch = fakeFetch(() => ({ body: fixture("github.json") }));
    const data = await github.fetch({ user: "octo", token: "t", from: "2026-01-01", to: "2026-03-07", fetch });
    assert.equal(fetch.calls.length, 1);
    assert.equal(fetch.calls[0].url, "https://api.github.com/graphql");
    assert.equal(fetch.calls[0].init.headers.authorization, "bearer t");
    assert.equal(data.from, "2026-01-01");
    assert.equal(data.days.length, 66);
});

test("asks again in halves when a list may be cut short", async () => {
    const full = fixture("github.json");
    const nodes = Array.from({ length: 100 }, () => ({ occurredAt: "2026-03-02T12:00:00Z" }));
    full.data.user.contributionsCollection.pullRequestReviewContributionsByRepository[0] = {
        repository: {
            nameWithOwner: "octo/lamp",
            name: "lamp",
            url: "https://github.com/octo/lamp",
            primaryLanguage: null,
        },
        contributions: { nodes },
    };
    const fetch = fakeFetch((url, init, index) => ({ body: index === 0 ? full : fixture("github.json") }));
    await github.fetch({ user: "octo", token: "t", from: "2026-01-01", to: "2026-03-07", fetch });
    const ranges = fetch.calls.map((call) => JSON.parse(call.init.body).variables);
    assert.deepEqual(
        ranges.map(({ from, to }) => [from.slice(0, 10), to.slice(0, 10)]),
        [
            ["2026-01-01", "2026-03-07"],
            ["2026-01-01", "2026-02-02"],
            ["2026-02-03", "2026-03-07"],
        ],
    );
});

test("a full list for a single day is read as it is", async () => {
    const full = fixture("github.json");
    full.data.user.contributionsCollection.commitContributionsByRepository = Array.from({ length: 100 }, (_, i) => ({
        repository: {
            nameWithOwner: `octo/r${i}`,
            name: `r${i}`,
            url: `https://github.com/octo/r${i}`,
            primaryLanguage: null,
        },
        contributions: { nodes: [{ occurredAt: "2026-03-02T08:00:00Z", commitCount: 1 }] },
    }));
    const fetch = fakeFetch(() => ({ body: full }));
    const data = await github.fetch({ user: "octo", token: "t", from: "2026-03-02", to: "2026-03-02", fetch });
    assert.equal(fetch.calls.length, 1);
    assert.ok(data.repos.some((repo) => repo.id === "octo/r99"));
});

test("says why GitHub refused", async () => {
    const fetch = fakeFetch(() => ({ status: 401, body: { message: "Bad credentials" } }));
    await assert.rejects(
        github.fetch({ user: "octo", token: "t", fetch }),
        /api.github.com answered 401: Bad credentials/,
    );
    await assert.rejects(github.fetch({ user: "octo" }), /needs a token/);
});

function zero() {
    return { commits: 0, pullRequests: 0, issues: 0, reviews: 0, other: 0 };
}

test("a day in two answers is counted once", () => {
    const first = fixture("github.json");
    const second = fixture("github.json");
    for (const day of second.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays) {
        day.contributionCount = 0;
    }
    second.data.user.contributionsCollection.commitContributionsByRepository = [];
    second.data.user.contributionsCollection.pullRequestContributionsByRepository = [];
    second.data.user.contributionsCollection.issueContributionsByRepository = [];
    second.data.user.contributionsCollection.pullRequestReviewContributionsByRepository = [];
    const data = github.parse([first, second]);
    assert.equal(data.days[1].count, 7);
    assert.equal(data.days[1].repos["octo/lamp"].count, 6);
    assert.equal(data.hidden, 4);
});
