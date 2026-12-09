<script setup lang="ts">
import DiagramPanel from 'slidev-theme-personal/components/DiagramPanel.vue'
</script>

<template>
  <div class="agent-web-visions not-content">
    <div role="group" aria-label="The human asks an agent, which interacts with the web">
      <div class="vision-flow">
        <DiagramPanel class="vision-node">
          <span class="i-ph-user size-8" aria-hidden="true" />
          <span>Human</span>
        </DiagramPanel>
        <span class="vision-arrow i-ph-arrow-right" role="img" aria-label="asks" />
        <DiagramPanel class="vision-node agent-node">
          <span class="i-ph-sparkle size-8" aria-hidden="true" />
          <span>Agent</span>
        </DiagramPanel>
        <span class="vision-arrow i-ph-arrow-right" role="img" aria-label="interacts with" />
        <DiagramPanel class="vision-node">
          <span class="i-ph-globe size-8" aria-hidden="true" />
          <span>Web</span>
        </DiagramPanel>
      </div>
    </div>

    <div v-click role="group" aria-label="The human and agent collaborate to interact with the web">
      <div class="vision-flow">
        <DiagramPanel class="vision-node collaboration-node">
          <span class="collaborator"><span class="i-ph-user size-8" aria-hidden="true" />Human</span>
          <span class="collaboration-plus" aria-label="and">+</span>
          <span class="collaborator"><span class="i-ph-sparkle size-8" aria-hidden="true" />Agent</span>
        </DiagramPanel>
        <span class="vision-arrow i-ph-arrow-right" role="img" aria-label="interact with" />
        <DiagramPanel class="vision-node">
          <span class="i-ph-globe size-8" aria-hidden="true" />
          <span>Web</span>
        </DiagramPanel>
      </div>
    </div>
  </div>
</template>

<style scoped>
.agent-web-visions { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 42px; width: 764px; margin: auto; }
.vision-flow { display: grid; grid-template-columns: 200px 82px 200px 82px 200px; align-items: center; }
.vision-node { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; height: 100px; font-size: 21px; font-weight: 600; --at-apply: dark:border-neutral-700 dark:bg-neutral-900; }
.agent-node, .collaboration-node { --at-apply: border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30; }
.agent-node > :first-child, .collaborator:last-child > :first-child { --at-apply: text-sky-700 dark:text-sky-300; }
.vision-arrow { justify-self: center; width: 36px; height: 36px; --at-apply: text-neutral-400 dark:text-neutral-500; }
.collaboration-node { grid-column: span 3; flex-direction: row; gap: 50px; }
.collaborator { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.collaboration-plus { font-size: 28px; font-weight: 400; --at-apply: text-sky-700 dark:text-sky-300; }
</style>
