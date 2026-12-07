<script lang="ts" setup>
import { useSlideContext } from '@slidev/client'
import { InaliaQR, InaliaShortUrl } from 'slidev-addon-inalia'
import { computed } from 'vue'

const props = defineProps<{ label?: string, url?: string }>()

const { $frontmatter } = useSlideContext()
const url = computed(() => props.url ?? $frontmatter.additionalContentUrl)
</script>

<template>
  <div v-if="url" class="flex justify-center items-center flex-col space-y-2">
    <div>
      {{ label ?? '🎁 Contenu additionnel 🎁' }}
    </div>

    <div
      class="shrink-0 inalia rounded-lg size-40"
    >
      <InaliaQR
        :url="url" class="block border-0!"
      />
    </div>
    <InaliaShortUrl :url="url" class="border-0! text-xs mx-auto" />
  </div>
</template>
