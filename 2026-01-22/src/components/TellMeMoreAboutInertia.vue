<script lang="ts" setup>
import ChatAnimation from 'slidev-theme-personal/components/Chat/ChatAnimation.vue'
import { assistantHtmlFrames } from 'virtual:ai:tell-me-more-about-inertia'

const props = defineProps<{
  userPrompt: string
}>()
</script>

<template>
  <ChatAnimation
    :user-prompt="props.userPrompt"
    :assistant-html-frames="assistantHtmlFrames"
  />
</template>
