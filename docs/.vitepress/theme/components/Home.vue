<script setup>
import { stats } from "contribution-grid";
import { withBase } from "vitepress";
import { city } from "../../../../examples/city.js";
import { COLORS, INK, gallery, recent } from "../gallery.js";
import { sample } from "../sample.js";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HOSTS = ["GitHub", "GitLab", "Gitea", "Forgejo", "Codeberg", "Any other host"];

const year = stats(sample, { weekStart: 1 });
const skyline = city(recent(26), { colors: COLORS, ink: INK });
const figures = [
    { value: year.total.toLocaleString("en"), label: "contributions", tone: "orange" },
    { value: `${year.streaks.longest.length} days`, label: "longest streak", tone: "yellow" },
    { value: year.busiestDay.count, label: "busiest day", tone: "white" },
    { value: DAYS[year.busiestWeekday].slice(0, 3), label: "busiest weekday", tone: "peach" },
];
</script>

<template>
    <div class="home">
        <section class="hero">
            <div>
                <h1>Draw your <mark>commits</mark> any way.</h1>
                <p class="lead">
                    Headless data for contribution graphs. Get every day, level, streak and position from your git host,
                    then draw squares, dots, a city, anything.
                </p>
                <div class="actions">
                    <a class="cg-button blue" :href="withBase('/guide/getting-started')">Get started</a>
                    <code class="cg-button">npm i contribution-grid</code>
                </div>
            </div>
            <figure class="cg-box skyline">
                <span class="cg-tag">six months, as a city</span>
                <div v-html="skyline" />
            </figure>
        </section>

        <div class="hosts">
            <b>Works with</b>
            <a v-for="host in HOSTS" :key="host" class="cg-tag" :href="withBase('/guide/sources')">{{ host }}</a>
        </div>

        <div class="figures">
            <div v-for="figure in figures" :key="figure.label" class="cg-box" :class="figure.tone">
                <b>{{ figure.value }}</b>
                <span>{{ figure.label }}</span>
            </div>
        </div>

        <h2>Make it yours</h2>
        <p class="sub">
            Same data, nine pictures. Each one is a few lines on top of the API: open one to see its code.
        </p>
        <div class="gallery">
            <a v-for="item in gallery" :key="item.id" class="cg-box cg-card" :href="withBase(`/examples#${item.id}`)">
                <div class="picture" v-html="item.small()" />
                <h3>{{ item.title }}</h3>
                <code>{{ item.call }}</code>
            </a>
        </div>
    </div>
</template>
