import { filter, levels, thresholds } from "contribution-grid";
import { city } from "../../../examples/city.js";
import { dots } from "../../../examples/dots.js";
import { months } from "../../../examples/months.js";
import { squares } from "../../../examples/squares.js";
import { stars } from "../../../examples/stars.js";
import { weeks } from "../../../examples/weeks.js";
import { TO, sample } from "./sample.js";

export const INK = "#141414";
export const COLORS = ["#ffffff", "#ffd8bf", "#ffa66b", "#ff7a2f", "#2f5bff"];

const style = { colors: COLORS, ink: INK };
const DAY = 86_400_000;
export const recent = (weeks) =>
    filter(sample, { from: new Date(Date.parse(TO) - (7 * weeks - 1) * DAY).toISOString().slice(0, 10) });

/** Every example, drawn small for the home page and large on the examples page. */
export const gallery = [
    {
        id: "squares",
        title: "Classic squares",
        call: "squares(data)",
        small: () => squares(recent(22), style),
        large: () => squares(sample, { ...style, size: 12 }),
    },
    {
        id: "city",
        title: "A city of days",
        call: "city(data)",
        small: () => city(recent(14), style),
        large: () => city(recent(26), style),
    },
    {
        id: "dots",
        title: "Dots that grow",
        call: "dots(data)",
        small: () => dots(recent(22), style),
        large: () => dots(sample, { ...style, step: 14 }),
    },
    {
        id: "phone",
        title: "Down for phones",
        call: '{ direction: "down" }',
        small: () => squares(recent(12), { ...style, size: 11, direction: "down" }),
        large: () => squares(recent(26), { ...style, size: 16, gap: 4, direction: "down" }),
    },
    {
        id: "months",
        title: "Month by month",
        call: "months(data)",
        small: () => months(filter(sample, { from: "2026-07-01" }), style),
        large: () => months(filter(sample, { from: "2026-01-01" }), { ...style, perRow: 4 }),
    },
    {
        id: "weeks",
        title: "Weekly totals",
        call: "weeks(data)",
        small: () => weeks(recent(26), style),
        large: () => weeks(sample, style),
    },
    {
        id: "stars",
        title: "Gold stars",
        call: "stars(data)",
        small: () => stars(recent(13), style),
        large: () => stars(recent(26), { ...style, size: 18 }),
    },
    {
        id: "project",
        title: "One project only",
        call: 'filter(data, { repos: ["octocat/notes"] })',
        small: () => squares(filter(recent(22), { repos: ["octocat/notes"] }), style),
        large: () => squares(filter(sample, { repos: ["octocat/notes"] }), { ...style, size: 12 }),
    },
    {
        id: "levels",
        title: "Your own levels",
        call: "levels(data, thresholds([1, 6, 12]))",
        small: () => squares(levels(recent(22), thresholds([1, 6, 12])), { ...style, radius: 6 }),
        large: () => squares(levels(sample, thresholds([1, 6, 12])), { ...style, size: 12, radius: 7 }),
    },
];
