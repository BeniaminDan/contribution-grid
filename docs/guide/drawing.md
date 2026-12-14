# Drawing the graph

contribution-grid draws nothing, so these are starting points, not components. Each one uses the same `data`.

## Plain HTML

```js
import { layout } from "contribution-grid";

const grid = layout(data);
const graph = document.querySelector("#graph");
graph.style.cssText = "display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, 10px); gap: 3px";

for (const week of grid.weeks) {
    for (const day of week.days) {
        const square = document.createElement("span");
        if (day) {
            square.className = `level-${day.level}`;
            square.title = `${day.count} on ${day.date}`;
        }
        graph.append(square);
    }
}
```

## SVG

`cells` gives every square a position.

```js
import { layout, cells } from "contribution-grid";

const { width, height, cells: squares } = cells(layout(data), { size: 10, gap: 3 });
const colors = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

const svg = `<svg viewBox="0 0 ${width} ${height}">${squares
    .map(({ day, x, y }) => `<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="${colors[day.level]}"/>`)
    .join("")}</svg>`;
```

## Canvas

```js
const { width, height, cells: squares } = cells(layout(data), { size: 12, gap: 2 });
canvas.width = width;
canvas.height = height;
const context = canvas.getContext("2d");
for (const { day, x, y } of squares) {
    context.fillStyle = colors[day.level];
    context.fillRect(x, y, 12, 12);
}
```

## React

```jsx
function Graph({ data }) {
    const { weeks, months } = layout(data);
    return (
        <div className="graph">
            {months
                .filter((month) => month.span > 1)
                .map((month) => (
                    <span key={month.month} style={{ gridColumn: month.week + 1 }}>
                        {month.label}
                    </span>
                ))}
            {weeks.map((week) =>
                week.days.map((day, slot) =>
                    day ? (
                        <span key={day.date} className={`level-${day.level}`} title={day.date} />
                    ) : (
                        <span key={`${week.start}-${slot}`} />
                    ),
                ),
            )}
        </div>
    );
}
```

## Phones

Weeks down instead of across keeps a full year readable on a narrow screen:

```js
const { width, height, cells: squares } = cells(layout(data, { weekStart: 1 }), { direction: "down" });
```

Or one small block per month:

```js
for (const month of layoutMonths(data)) {
    // month.label, month.weeks
}
```

## Levels

```js
import { levels, quantiles, linear, log, thresholds } from "contribution-grid";

levels(data, quantiles(6)); // seven levels, each with an equal share of active days
levels(data, log(4)); // a few huge days don't flatten the rest
levels(data, thresholds([1, 5, 10, 20])); // fixed counts
levels(data, () => ({ levels: 2, level: (count) => (count ? 1 : 0) })); // your own
```

`legend(data)` returns the counts each level really holds, for a key with numbers:

```js
legend(data); // [{ level: 0, min: 0, max: 0 }, { level: 1, min: 1, max: 3 }, ...]
```

## One project

```js
const lamp = filter(data, { repos: ["octocat/lamp"] });
const reviews = filter(data, { kinds: ["reviews"] });
```

## Labels

```js
const { months, weekdays } = layout(data, { locale: "de" });
```

Month labels say which week they start on and how many weeks they span. Hide those with a span below 2 so they don't overlap.
