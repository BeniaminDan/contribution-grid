import { github } from "contribution-grid";

// A made-up year of work, shaped like GitHub's answer so the docs run the
// real parser and every example has repos and kinds to show.

const REPOS = [
    {
        nameWithOwner: "octocat/lamp",
        name: "lamp",
        url: "https://github.com/octocat/lamp",
        primaryLanguage: { name: "JavaScript", color: "#f1e05a" },
    },
    {
        nameWithOwner: "octocat/notes",
        name: "notes",
        url: "https://github.com/octocat/notes",
        primaryLanguage: { name: "Go", color: "#00ADD8" },
    },
    {
        nameWithOwner: "friends/kite",
        name: "kite",
        url: "https://github.com/friends/kite",
        primaryLanguage: { name: "Rust", color: "#dea584" },
    },
];

export const FROM = "2025-12-15";
export const TO = "2026-12-14";

export const sample = github.parse(answer(), { from: FROM, to: TO });

function answer() {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const days = [];
    const lists = { commits: new Map(), pullRequests: new Map(), reviews: new Map() };
    const add = (list, repo, node) => {
        if (!list.has(repo)) list.set(repo, []);
        list.get(repo).push(node);
    };

    for (let i = 0; i < 365; i++) {
        const date = new Date(Date.UTC(2025, 11, 15 + i)).toISOString().slice(0, 10);
        const weekend = [0, 6].includes(new Date(date).getUTCDay());
        const spell = Math.sin(i / 23) + Math.sin(i / 61) > 0.6 ? 2.4 : 1;
        const active = random() < (weekend ? 0.35 : 0.8);
        const count = active ? Math.round(random() * random() * 14 * spell) : 0;
        days.push({ date, contributionCount: count });

        // Most of a day is commits, stamped at midnight Pacific as GitHub does;
        // some days add a pull request or a review.
        const at = `${date}T12:00:00Z`;
        let left = count;
        if (left > 2 && random() < 0.3) {
            add(lists.pullRequests, REPOS[0], { occurredAt: at });
            left--;
        }
        if (left > 2 && random() < 0.2) {
            add(lists.reviews, REPOS[2], { occurredAt: at });
            left--;
        }
        if (left > 0)
            add(lists.commits, i % 9 < 6 ? REPOS[0] : REPOS[1], { occurredAt: `${date}T08:00:00Z`, commitCount: left });
    }

    const byRepo = (list) => [...list].map(([repository, nodes]) => ({ repository, contributions: { nodes } }));
    return {
        data: {
            user: {
                login: "octocat",
                contributionsCollection: {
                    contributionYears: [2026, 2025],
                    restrictedContributionsCount: 0,
                    contributionCalendar: { weeks: [{ contributionDays: days }] },
                    commitContributionsByRepository: byRepo(lists.commits),
                    pullRequestContributionsByRepository: byRepo(lists.pullRequests),
                    issueContributionsByRepository: [],
                    pullRequestReviewContributionsByRepository: byRepo(lists.reviews),
                },
            },
        },
    };
}
