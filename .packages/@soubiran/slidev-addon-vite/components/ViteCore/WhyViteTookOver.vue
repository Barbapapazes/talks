<script lang="ts" setup>
import ProgressiveList from 'slidev-theme-personal/components/ProgressiveList.vue'

const items = [
  { label: '<span class="text-primary">Native ESM</span> instead of bundling-first' },
  { label: 'Dev server <span class="text-primary">performance</span>' },
  { label: '<span class="text-primary">On-demand</span> transformation' },
  { label: '<span class="text-primary">Simpler</span> configuration' },
  { label: 'Ecosystem <span class="text-primary">alignment</span>' },
]
</script>

<template>
  <ProgressiveList
    :items="items"
  />
</template>
