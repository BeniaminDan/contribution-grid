<script setup>
import { gallery } from "../gallery.js";

const props = defineProps({ id: { type: String, required: true } });
const item = gallery.find((entry) => entry.id === props.id);
</script>

<template>
    <figure class="cg-box example" v-html="item.large()" />
</template>
