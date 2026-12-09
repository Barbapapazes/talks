<script setup lang="ts">
import DiagramPanel from 'slidev-theme-personal/components/DiagramPanel.vue'

const placements = [
  {
    name: 'In the website',
    icon: 'i-ph-browser',
    reach: 'One application',
    context: 'App-defined actions and live state',
  },
  {
    name: 'In the browser',
    icon: 'i-ph-tabs',
    reach: 'Across pages and tabs',
    context: 'Shared browsing context',
  },
  {
    name: 'External assistant',
    icon: 'i-ph-sparkle',
    reach: 'Across apps and services',
    context: 'Context shared through integrations',
  },
]
</script>

<template>
  <div class="reach-control not-content" role="group" aria-label="Agent placement trades application integration for broader reach, without determining user control">
    <div class="placement-grid">
      <DiagramPanel v-for="placement in placements" :key="placement.name" class="placement-card">
        <span class="placement-icon" :class="placement.icon" aria-hidden="true" />
        <h3>{{ placement.name }}</h3>
        <div class="placement-detail">
          <span class="detail-label">Reach</span>
          <p>
            {{ placement.reach }}
          </p>
        </div>
        <div class="placement-detail">
          <span class="detail-label">Context</span>
          <p>
            {{ placement.context }}
          </p>
        </div>
      </DiagramPanel>
    </div>
  </div>
</template>

<style scoped>
.reach-control { width: 868px; margin: 0 auto; }
.placement-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.placement-card { display: flex; flex-direction: column; min-height: 312px; padding: 22px; --at-apply: dark:border-neutral-700 dark:bg-neutral-900; }
.placement-icon { width: 30px; height: 30px; margin-bottom: 12px; --at-apply: text-sky-700 dark:text-sky-300; }
.placement-card h3 { margin: 0 0 20px; font-size: 21px; font-weight: 600; line-height: 1.2; }
.placement-detail + .placement-detail { margin-top: 16px; }
.detail-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; --at-apply: text-neutral-500 dark:text-neutral-400; }
.placement-detail p { margin: 4px 0 0; font-size: 17px; line-height: 1.4; }
</style>
