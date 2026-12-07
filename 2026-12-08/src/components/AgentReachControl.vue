<script setup lang="ts">
import DiagramPanel from '@theme/components/DiagramPanel.vue'

const placements = [
  {
    name: 'In the website',
    icon: 'i-ph-browser',
    reach: 'One application',
    context: 'App-defined actions and live state',
    tradeoff: 'Deep integration, limited scope',
  },
  {
    name: 'In the browser',
    icon: 'i-ph-tabs',
    reach: 'Across pages and tabs',
    context: 'Shared browsing context',
    tradeoff: 'More reach, more coordination',
  },
  {
    name: 'External assistant',
    icon: 'i-ph-sparkle',
    reach: 'Across apps and services',
    context: 'Context shared through integrations',
    tradeoff: 'Broad scope, explicit hand-offs',
  },
]
</script>

<template>
  <div class="reach-control not-content" role="group" aria-label="Agent placement trades application integration for broader reach, without determining user control">
    <div class="reach-axis" aria-hidden="true">
      <span>One application</span>
      <span class="axis-line" />
      <span>Across applications</span>
      <span class="i-ph-arrow-right" />
    </div>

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
        <p class="tradeoff">
          {{ placement.tradeoff }}
        </p>
      </DiagramPanel>
    </div>

    <p class="control-note">
      <span class="i-ph-hand-palm" aria-hidden="true" />
      User control comes from permissions, previews, and confirmation — in every setup.
    </p>
  </div>
</template>

<style scoped>
.reach-control { width: 868px; margin: 0 auto; }
.reach-axis { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; font-size: 15px; --at-apply: text-neutral-500 dark:text-neutral-400; }
.axis-line { flex: 1; height: 1px; --at-apply: bg-neutral-300 dark:bg-neutral-700; }
.reach-axis > :last-child { width: 22px; height: 22px; }
.placement-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.placement-card { display: flex; flex-direction: column; min-height: 312px; padding: 22px; --at-apply: dark:border-neutral-700 dark:bg-neutral-900; }
.placement-icon { width: 30px; height: 30px; margin-bottom: 12px; --at-apply: text-sky-700 dark:text-sky-300; }
.placement-card h3 { margin: 0 0 20px; font-size: 21px; font-weight: 600; line-height: 1.2; }
.placement-detail + .placement-detail { margin-top: 16px; }
.detail-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; --at-apply: text-neutral-500 dark:text-neutral-400; }
.placement-detail p { margin: 4px 0 0; font-size: 17px; line-height: 1.4; }
.placement-card .tradeoff { margin: auto 0 0; padding-top: 20px; font-size: 14px; line-height: 1.4; --at-apply: text-sky-700 dark:text-sky-300; }
.control-note { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 22px 0 0; font-size: 14px; --at-apply: text-neutral-500 dark:text-neutral-400; }
.control-note > span { width: 20px; height: 20px; flex-shrink: 0; }
</style>
