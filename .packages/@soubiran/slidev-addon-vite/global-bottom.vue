<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import ChooseNextSlideJumpIndicator from 'slidev-theme-personal/components/ChooseNextSlideJumpIndicator.vue'
import ChooseNextSlideOverlay from 'slidev-theme-personal/components/ChooseNextSlideOverlay.vue'
import ChooseTheme from 'slidev-theme-personal/components/ChooseTheme.vue'

const { $slidev } = useSlideContext()
</script>

<template>
  <ChooseTheme v-if="$slidev.configs.chooseTheme?.questionId" />
  <ChooseNextSlideOverlay />
  <ChooseNextSlideJumpIndicator />
</template>
