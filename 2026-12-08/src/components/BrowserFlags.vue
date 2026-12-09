<script setup lang="ts">
import { useIsSlideActive } from '@slidev/client'
import { computed, ref, watch } from 'vue'

type FlagValue = 'Default' | 'Enabled' | 'Disabled'

const props = withDefaults(defineProps<{
  experiment?: 'webmcp' | 'prompt-api'
}>(), { experiment: 'webmcp' })

const flag = computed(() => props.experiment === 'prompt-api'
  ? {
      search: 'Prompt API',
      name: 'Prompt API Tool Use',
      description: 'Extends the Prompt API with tool use (function calling) capabilities. – Mac, Windows, Linux, ChromeOS',
      id: 'prompt-api-tool-use',
      notice: 'Tool use enabled — check model availability before starting.',
      options: ['Default', 'Enabled'] as FlagValue[],
    }
  : {
      search: 'WebMCP',
      name: 'WebMCP for testing',
      description: 'Enables the WebMCP API. – Mac, Windows, Linux, ChromeOS',
      id: 'enable-webmcp-testing',
      notice: 'WebMCP enabled — ready to inspect tools.',
      options: ['Default', 'Enabled', 'Disabled'] as FlagValue[],
    })

const slideActive = useIsSlideActive()
const selected = ref<FlagValue>('Default')
const applied = ref<FlagValue>('Default')
const needsRelaunch = computed(() => selected.value !== applied.value)

function reset() {
  selected.value = 'Default'
  applied.value = 'Default'
}

watch([
  slideActive,
  () => props.experiment,
], reset)
</script>

<template>
  <div class="flags-window not-content" aria-label="Simulated Chrome flags page" @click.stop @keydown.stop>
    <div class="flags-page">
      <header class="flags-header">
        <div class="experiments-label">
          <span class="i-ph-flask" aria-hidden="true" />Experiments
        </div>
        <div class="search-field" role="search" aria-label="Flags search">
          <span class="i-ph-magnifying-glass" aria-hidden="true" />
          <span>{{ flag.search }}</span>
        </div>
        <button type="button" class="outline-button" @click="reset">
          Reset all
        </button>
      </header>

      <div class="flags-content">
        <p class="warning">
          <strong>WARNING: EXPERIMENTAL FEATURES AHEAD!</strong> By enabling these features, you could lose browser data or compromise your security or privacy. Enabled features apply to all users of this browser. If you are an enterprise admin you should not be using these flags in production.
        </p>
        <div class="flags-tabs">
          <span class="selected-tab">Available</span><span>Unavailable</span>
        </div>

        <section class="flag-entry" :aria-label="`${flag.name} flag`">
          <div class="flag-details">
            <div class="flag-name">
              {{ flag.name }}<span v-if="selected !== 'Default'" class="modified-dot" aria-label="Modified" />
            </div>
            <p>{{ flag.description }}</p>
            <span class="flag-id">#{{ flag.id }}</span>
          </div>
          <select v-model="selected" :aria-label="flag.name" :class="{ modified: selected !== 'Default' }">
            <option v-for="option in flag.options" :key="option">
              {{ option }}
            </option>
          </select>
        </section>
      </div>

      <div v-if="needsRelaunch" class="relaunch-bar" role="status">
        <span>Your changes will take effect the next time you relaunch Chrome.</span>
        <button type="button" class="relaunch-button" @click="applied = selected">
          Relaunch
        </button>
      </div>
      <div v-else-if="applied === 'Enabled'" class="enabled-notice" role="status">
        <span class="i-ph-check-circle" aria-hidden="true" />
        {{ flag.notice }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.flags-window { display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; background: #fff; color: #202124; font-family: Arial, sans-serif; font-size: 13px; line-height: 1.5; }
.flags-page { position: relative; flex: 1; min-height: 0; }
.flags-header { display: flex; align-items: center; gap: 30px; padding: 22px 40px; border-bottom: 1px solid #dadce0; }
.experiments-label { display: flex; align-items: center; gap: 10px; font-size: 21px; }
.experiments-label > span { width: 26px; height: 26px; color: #1a73e8; }
.search-field { display: flex; align-items: center; flex: 1; gap: 14px; padding: 11px 16px; border-radius: 8px; background: #f1f3f4; font-size: 14px; }
.search-field > span:first-child { width: 18px; height: 18px; color: #5f6368; }
button { cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 500; }
.outline-button { padding: 7px 18px; border: 1px solid #dadce0; border-radius: 4px; background: #fff; color: #1a73e8; }
.flags-content { max-width: 860px; margin: 0 auto; padding: 26px 30px; }
.warning { margin: 0 0 24px; color: #5f6368; font-size: 12px; line-height: 1.65; }
.warning strong { color: #202124; }
.flags-tabs { display: flex; justify-content: center; gap: 48px; border-bottom: 1px solid #dadce0; color: #5f6368; }
.flags-tabs > span { padding: 10px 24px; }
.flags-tabs .selected-tab { border-bottom: 3px solid #1a73e8; color: #1a73e8; }
.flag-entry { display: flex; align-items: center; gap: 26px; margin-top: 16px; padding: 22px 18px; border-bottom: 1px solid #dadce0; background: #e8f0fe; }
.flag-details { flex: 1; }
.flag-name { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600; }
.modified-dot { width: 6px; height: 6px; border-radius: 50%; background: #1a73e8; }
.flag-details p { margin: 6px 0; font-size: 12px; }
.flag-id { color: #5f6368; font-size: 12px; }
select { width: 136px; padding: 8px 10px; border: 1px solid #dadce0; border-radius: 4px; background: #f1f3f4; color: #202124; font-family: inherit; font-size: 13px; cursor: pointer; }
select.modified { border-color: #1a73e8; color: #1967d2; }
.relaunch-bar { position: absolute; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 18px 40px; border-top: 1px solid #dadce0; background: #fff; box-shadow: 0 -2px 6px #0000000a; }
.relaunch-button { padding: 9px 24px; border: 0; border-radius: 4px; background: #1a73e8; color: #fff; }
.enabled-notice { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 26px; color: #137333; }
.enabled-notice > span { width: 18px; height: 18px; }
button:focus-visible, select:focus-visible { outline: 2px solid #1a73e8; outline-offset: 3px; }
</style>
