<script lang="ts" setup>
import type { ConsoleEntry } from '../../types/console-tab'
import type { Request } from '../../types/network-tab'
import InspectFrame from 'slidev-theme-personal/components/Inspect/Inspect.vue'
import { computed, ref, watch } from 'vue'
import InspectTabs from './BrowserInspectorTabs.vue'
import InspectFilters from './InspectFilters.vue'
import ConsoleTab from './Tabs/ConsoleTab.vue'
import NetworkTab from './Tabs/NetworkTab.vue'

type InspectTab = 'Console' | 'Network'

interface ConsoleOptions {
  entries: ConsoleEntry[]
}

interface NetworkOptions {
  requests: Request[]
  showDetails?: boolean
  selectedRequestId?: number | null
  selectedRequestTab?: 'Headers' | 'Response' | 'Messages' | null
}

const props = defineProps<{
  activeTab?: InspectTab
  console?: ConsoleOptions
  network?: NetworkOptions
}>()

const consoleData = computed(() => props.console)
const networkData = computed(() => props.network)

const availableTabs = computed<InspectTab[]>(() => {
  const tabs: InspectTab[] = []

  if (consoleData.value)
    tabs.push('Console')

  if (networkData.value)
    tabs.push('Network')

  return tabs
})

const currentTab = ref<InspectTab>('Network')

watch(
  [
    availableTabs,
    () => props.activeTab,
  ],
  ([tabs, requestedTab]) => {
    if (!tabs.length)
      return

    if (requestedTab && tabs.includes(requestedTab)) {
      currentTab.value = requestedTab
      return
    }

    if (!tabs.includes(currentTab.value))
      currentTab.value = tabs[0]
  },
  { immediate: true },
)

const shouldShowFilters = computed(() => currentTab.value === 'Network' && Boolean(networkData.value))

function onSelectTab(tab: string) {
  if (availableTabs.value.includes(tab as InspectTab))
    currentTab.value = tab as InspectTab
}
</script>

<template>
  <InspectFrame>
    <template #header>
      <InspectTabs
        :active-tab="currentTab"
        :enabled-tabs="availableTabs"
        @select="onSelectTab"
      />
    </template>
    <template #filters>
      <InspectFilters v-if="shouldShowFilters" />
    </template>
    <ConsoleTab
      v-if="currentTab === 'Console' && consoleData"
      :entries="consoleData.entries"
    />

    <NetworkTab
      v-else-if="currentTab === 'Network' && networkData"
      :requests="networkData.requests"
      :show-details="networkData.showDetails"
      :selected-request-id="networkData.selectedRequestId"
      :selected-request-tab="networkData.selectedRequestTab"
    />
  </InspectFrame>
</template>
