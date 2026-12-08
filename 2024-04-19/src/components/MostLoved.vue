<script lang="ts" setup>
import type { Question, SelectData } from 'slidev-addon-inalia'
import type { DeepReadonly } from 'vue'
import { useAutoAnimate } from '@formkit/auto-animate/vue'
import { computed } from 'vue'

const props = defineProps<{
  question: DeepReadonly<Question>
  data: DeepReadonly<SelectData>
}>()

const [parent] = useAutoAnimate()

const items = computed(() => {
  return [...props.data].sort((a, b) => b.count - a.count)
})
</script>

<template>
  <div ref="parent" flex="~ row wrap gap-4 justify-center items-center">
    <div v-for="item in items" :key="item.count" flex="~ col items-center" gap-1>
      <img :src="`https://unjs.io/assets/logos/${item.label}.svg`" h-6 w-6>
      <div flex="~ row" gap-1 text="xs gray-400">
        <span>{{ item.label }}</span>
        <span>({{ item.count }})</span>
      </div>
    </div>
  </div>
</template>
