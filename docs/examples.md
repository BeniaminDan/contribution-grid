# Examples

Every picture on this page is drawn from the same data, with the code below it. Each one is a single function that returns SVG, so it works in any framework, on a server or in a plain page. Copy one and change it.

The data is a made-up year from `github.parse`, so the examples also show repos and kinds of work. The colours are five levels, from no contributions to the busiest days:

```js
const colors = ["#ffffff", "#ffd8bf", "#ffa66b", "#ff7a2f", "#2f5bff"];
```

## Classic squares {#squares}

The grid everyone knows. `cells` gives each day its position.

<Example id="squares" />

<<< @/../examples/squares.js

## A city of days {#city}

The same positions, turned into towers on an isometric grid. Busier days build taller towers.

<Example id="city" />

<<< @/../examples/city.js

## Dots that grow {#dots}

The level sets the size instead of the colour alone.

<Example id="dots" />

<<< @/../examples/dots.js

## Down for phones {#phone}

A year across is too wide for a phone. Run the weeks down the page instead:

```js
squares(data, { colors, direction: "down" });
```

<Example id="phone" />

## Month by month {#months}

One small calendar per month, from `layoutMonths`.

<Example id="months" />

<<< @/../examples/months.js

## Weekly totals {#weeks}

Not every graph needs a grid. `stats` adds up each week.

<Example id="weeks" />

<<< @/../examples/weeks.js

## Gold stars {#stars}

Draw each day however you like. Here the best days get a star.

<Example id="stars" />

<<< @/../examples/stars.js

## One project only {#project}

`filter` keeps one repo's work and fits the levels again.

```js
squares(filter(data, { repos: ["octocat/notes"] }), { colors });
```

<Example id="project" />

## Your own levels {#levels}

Fixed steps instead of quantiles: 1 to 5 contributions, 6 to 11, and 12 or more.

```js
squares(levels(data, thresholds([1, 6, 12])), { colors, radius: 7 });
```

<Example id="levels" />
