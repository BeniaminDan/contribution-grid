export { github } from "./sources/github.js";
export { githubPage } from "./sources/github-page.js";
export { gitlab } from "./sources/gitlab.js";
export { gitea } from "./sources/gitea.js";
export { fromDays } from "./sources/days.js";
export { merge } from "./merge.js";
export { filter } from "./filter.js";
export { levels, quantiles, linear, log, thresholds, legend } from "./levels.js";
export { stats } from "./stats.js";
export { layout, layoutMonths } from "./layout.js";
export { cells } from "./cells.js";

/**
 * @typedef {import("./contributions.js").Contributions} Contributions
 * @typedef {import("./contributions.js").Day} Day
 * @typedef {import("./contributions.js").Repo} Repo
 * @typedef {import("./contributions.js").Kinds} Kinds
 * @typedef {import("./contributions.js").DayKinds} DayKinds
 * @typedef {import("./contributions.js").RepoCount} RepoCount
 * @typedef {import("./contributions.js").Language} Language
 * @typedef {import("./filter.js").FilterOptions} FilterOptions
 * @typedef {import("./levels.js").Scale} Scale
 * @typedef {import("./levels.js").LegendEntry} LegendEntry
 * @typedef {import("./stats.js").Stats} Stats
 * @typedef {import("./stats.js").Streak} Streak
 * @typedef {import("./layout.js").Grid} Grid
 * @typedef {import("./layout.js").Week} Week
 * @typedef {import("./layout.js").MonthLabel} MonthLabel
 * @typedef {import("./layout.js").MonthBlock} MonthBlock
 * @typedef {import("./layout.js").LayoutOptions} LayoutOptions
 * @typedef {import("./cells.js").Cell} Cell
 * @typedef {import("./cells.js").CellsOptions} CellsOptions
 */
