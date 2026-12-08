<script setup lang="ts">
const inputs = [130, 190, 250, 310]
const hidden = [80, 120, 160, 200, 240, 280, 320, 360]
const highlighted = 3
</script>

<template>
  <svg viewBox="0 0 880 440" role="img" aria-label="A simplified MLP expands four input values into eight hidden neurons, then projects back to four output values. One hidden neuron and its incoming weights are highlighted." class="network">
    <text x="140" y="28">Input</text>
    <text x="440" y="28">Hidden neurons</text>
    <text x="740" y="28">Output</text>
    <g v-for="(y, index) in hidden" :key="index">
      <line v-for="input in inputs" :key="`in-${input}`" x1="140" :y1="input" x2="440" :y2="y" class="connection" />
      <line v-for="output in inputs" :key="`out-${output}`" x1="440" :y1="y" x2="740" :y2="output" class="connection" />
    </g>
    <line v-for="input in inputs" :key="input" x1="140" :y1="input" x2="440" :y2="hidden[highlighted]" class="weight" />
    <circle v-for="y in inputs" :key="`input-${y}`" cx="140" :cy="y" r="14" class="node" />
    <circle v-for="(y, index) in hidden" :key="`hidden-${index}`" cx="440" :cy="y" r="14" class="node" :class="{ selected: index === highlighted }" />
    <circle v-for="y in inputs" :key="`output-${y}`" cx="740" :cy="y" r="14" class="node" />
    <text x="140" y="408" class="dimension">d</text>
    <text x="440" y="408" class="dimension">Expand + activate</text>
    <text x="740" y="408" class="dimension">d</text>
  </svg>
</template>

<style scoped>
.network { display: block; width: 820px; }
text { fill: currentColor; font-family: inherit; font-size: 20px; text-anchor: middle; }
.connection { stroke-width: 1.5; --at-apply: stroke-neutral-300/60; }
.weight { stroke-width: 2.5; --at-apply: stroke-primary; }
.node { stroke-width: 2; --at-apply: fill-neutral-100 stroke-neutral-400; }
.selected { --at-apply: fill-primary stroke-primary; }
.dimension { font-size: 16px; --at-apply: text-neutral-500; }
</style>
