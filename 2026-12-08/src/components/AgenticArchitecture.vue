<script setup lang="ts">
import DiagramPanel from '@theme/components/DiagramPanel.vue'
import { computed, useId } from 'vue'

const props = defineProps<{
  stage: 'remote-mcp' | 'remote-webmcp' | 'local-webmcp'
}>()

const arrowId = useId()
const local = computed(() => props.stage === 'local-webmcp')
const webMcp = computed(() => props.stage !== 'remote-mcp')
const description = computed(() => {
  if (local.value)
    return 'The user gives an intent to an agent loop in the browser. The loop exchanges messages with a local model through the Prompt API and calls WebMCP tools in the page. Tool results return to the loop.'
  if (webMcp.value)
    return 'The user talks to an in-page agent interface. A server-side agent loop calls a remote model. A browser bridge carries tool calls and results between the remote loop and WebMCP tools running in the page.'
  return 'The user talks to an in-page agent interface. A server-side agent loop calls a remote model and an application MCP server. The server-side actions change application data, which is then reflected in the page.'
})

const actions = ['Search', 'Navigate', 'Modify state']
</script>

<template>
  <div class="agentic-architecture not-content" :class="{ local, 'with-webmcp': webMcp }" role="img" :aria-label="description">
    <div class="boundary browser-boundary">
      <span class="boundary-label"><span class="i-ph-browser" />Browser</span>
    </div>
    <div v-if="!local" class="boundary remote-boundary">
      <span class="boundary-label"><span class="i-ph-cloud" />Remote services</span>
    </div>

    <svg class="connections" viewBox="0 0 868 412" aria-hidden="true">
      <defs>
        <marker :id="arrowId" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 1 1 L 7 4 L 1 7" />
        </marker>
      </defs>

      <template v-if="local">
        <path d="M 434 60 V 136 H 654 V 160" :marker-end="`url(#${arrowId})`" />
        <path class="inference-link" d="M 366 210 H 484" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
        <path class="tool-link" d="M 654 260 V 308" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
      </template>
      <template v-else>
        <path d="M 197 60 V 160" :marker-end="`url(#${arrowId})`" />
        <path d="M 366 210 H 484" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
        <path d="M 654 132 V 160" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
        <template v-if="webMcp">
          <path class="tool-link" d="M 654 260 V 350 H 366" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
          <path d="M 197 260 V 308" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
        </template>
        <template v-else>
          <path d="M 654 260 V 308" :marker-start="`url(#${arrowId})`" :marker-end="`url(#${arrowId})`" />
          <path d="M 484 350 H 366" :marker-end="`url(#${arrowId})`" />
        </template>
      </template>
    </svg>

    <DiagramPanel class="intent-node">
      <span class="i-ph-user" aria-hidden="true" />
      <span>User’s natural language intent</span>
    </DiagramPanel>

    <DiagramPanel v-if="!local" class="node interface-node">
      <span class="node-heading"><span class="i-ph-chat-circle-dots" aria-hidden="true" />In-page agent</span>
    </DiagramPanel>

    <DiagramPanel class="node model-node" :class="{ 'local-model': local }">
      <span class="node-heading"><span :class="local ? 'i-ph-cpu' : 'i-ph-brain'" aria-hidden="true" />{{ local ? 'Prompt API' : 'Language model' }}</span>
    </DiagramPanel>

    <DiagramPanel class="node loop-node">
      <span class="node-heading"><span class="i-ph-arrows-clockwise" aria-hidden="true" />Agent loop</span>
    </DiagramPanel>

    <DiagramPanel v-if="webMcp" class="node tools-node webmcp-node">
      <span class="node-heading"><span class="i-ph-wrench" aria-hidden="true" />WebMCP</span>
      <div class="tool-actions">
        <span v-for="action in actions" :key="action">{{ action }}</span>
      </div>
    </DiagramPanel>
    <template v-else>
      <DiagramPanel class="node application-node">
        <span class="node-heading"><span class="i-ph-browser" aria-hidden="true" />Web application</span>
      </DiagramPanel>
      <DiagramPanel class="node tools-node mcp-node">
        <span class="node-heading"><span class="i-ph-hard-drives" aria-hidden="true" />MCP server</span>
      </DiagramPanel>
    </template>

    <template v-if="local">
      <span class="link-label local-inference-label">Inference</span>
      <span class="link-label tool-label">Call / result</span>
    </template>
    <template v-else>
      <span class="link-label request-label">Request / reply</span>
      <span class="link-label remote-inference-label">Inference</span>
      <template v-if="webMcp">
        <span class="link-label page-label">Page state</span>
        <span class="link-label bridge-label">Browser bridge</span>
        <span class="link-label result-label">Tool calls / results</span>
      </template>
      <template v-else>
        <span class="link-label tool-label">Call / result</span>
        <span class="link-label sync-label">Sync UI</span>
      </template>
    </template>
  </div>
</template>

<style scoped>
.agentic-architecture { position: relative; width: 868px; height: 412px; margin: 0 auto; }
.boundary { position: absolute; border: 1px dashed; border-radius: 12px; --at-apply: border-neutral-300 dark:border-neutral-700; }
.browser-boundary { left: 0; top: 92px; width: 394px; height: 320px; }
.remote-boundary { left: 440px; top: 0; width: 428px; height: 412px; }
.boundary-label { position: absolute; left: 20px; top: 14px; display: flex; align-items: center; gap: 8px; font-size: 14px; --at-apply: text-neutral-500 dark:text-neutral-400; }
.boundary-label > span { width: 18px; height: 18px; }
.connections { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; --at-apply: text-neutral-400 dark:text-neutral-500; }
.connections .tool-link { --at-apply: text-sky-600 dark:text-sky-400; }
.connections .inference-link { --at-apply: text-teal-600 dark:text-teal-400; }
.node, .intent-node { position: absolute; display: flex; align-items: center; justify-content: center; --at-apply: dark:border-neutral-700 dark:bg-neutral-900; }
.node { flex-direction: column; gap: 8px; width: 330px; }
.intent-node { left: 32px; top: 0; width: 330px; height: 56px; gap: 10px; font-size: 17px; font-weight: 500; }
.intent-node > :first-child { width: 22px; height: 22px; flex-shrink: 0; --at-apply: text-neutral-500 dark:text-neutral-400; }
.node-heading { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 21px; font-weight: 600; }
.node-heading > span { width: 25px; height: 25px; }
.interface-node { left: 32px; top: 164px; height: 92px; --at-apply: border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30; }
.interface-node .node-heading > span { --at-apply: text-sky-700 dark:text-sky-300; }
.model-node { left: 488px; top: 52px; height: 76px; }
.loop-node { left: 488px; top: 164px; height: 92px; }
.application-node { left: 32px; top: 312px; height: 76px; }
.tools-node { top: 312px; height: 76px; }
.mcp-node { left: 488px; }
.webmcp-node { left: 32px; gap: 7px; --at-apply: border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30; }
.webmcp-node .node-heading { font-size: 19px; }
.webmcp-node .node-heading > span { width: 22px; height: 22px; --at-apply: text-sky-700 dark:text-sky-300; }
.tool-actions { display: flex; gap: 8px; }
.tool-actions > span { min-width: 78px; padding: 3px 8px; border-radius: 4px; text-align: center; font-size: 12px; --at-apply: bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200; }
.link-label { position: absolute; font-size: 12px; line-height: 1.3; white-space: nowrap; --at-apply: text-neutral-500 dark:text-neutral-400; }
.request-label { left: 425px; top: 188px; transform: translateX(-50%); }
.remote-inference-label { left: 672px; top: 138px; }
.tool-label { left: 672px; top: 277px; }
.sync-label { left: 425px; top: 328px; transform: translateX(-50%); }
.page-label { left: 214px; top: 277px; }
.bridge-label, .result-label { left: 550px; transform: translateX(-50%); }
.bridge-label { top: 327px; --at-apply: text-sky-700 dark:text-sky-300; }
.result-label { top: 362px; }
.local .browser-boundary { width: 868px; }
.local .intent-node { left: 269px; }
.local .model-node { left: 32px; top: 164px; height: 92px; --at-apply: border-teal-200 bg-teal-50 dark:border-teal-800 dark:bg-teal-950/30; }
.local-model .node-heading > span { --at-apply: text-teal-700 dark:text-teal-300; }
.local .webmcp-node { width: 786px; }
.local .webmcp-node .node-heading { font-size: 21px; }
.local .tool-actions { gap: 12px; }
.local .tool-actions > span { min-width: 194px; font-size: 14px; }
.local-inference-label { left: 425px; top: 188px; transform: translateX(-50%); --at-apply: text-teal-700 dark:text-teal-300; }
</style>
