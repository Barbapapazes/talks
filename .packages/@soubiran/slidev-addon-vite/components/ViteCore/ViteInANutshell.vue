<script lang="ts" setup>
import ProgressiveList from 'slidev-theme-personal/components/ProgressiveList.vue'

const items = [
  { label: '<span class="text-primary">Web Server</span>' },
  { label: 'Based on <span class="text-primary">ECMAScript Modules</span>' },
  { label: 'Transform Files <span class="text-primary">On-Demand</span>' },
  { label: 'Extensible using <span class="text-primary">Plugins</span>' },
]
</script>

<template>
  <ProgressiveList
    :items="items"
  />
</template>
