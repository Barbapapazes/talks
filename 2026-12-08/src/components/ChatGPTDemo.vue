<script setup lang="ts">
import SlidevVideo from '@slidev/client/builtin/SlidevVideo.vue'
import demoPoster from '../assets/chatgpt-mcp-demo-poster.webp'
import demoVideo from '../assets/chatgpt-mcp-demo.mp4'
</script>

<template>
  <SlidevVideo
    autoplay
    autoreset="slide"
    controls
    muted
    playsinline
    :poster="demoPoster"
    class="h-full w-full bg-black object-contain"
  >
    <source :src="demoVideo" type="video/mp4">
  </SlidevVideo>
</template>
