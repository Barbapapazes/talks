<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import TokenChip from 'slidev-theme-personal/components/ai/TokenChip.vue'
import DiagramPanel from 'slidev-theme-personal/components/DiagramPanel.vue'

const { $clicks } = useSlideContext()
const selected = [1, 3]
</script>

<template>
  <div class="comparison not-content">
    <div class="columns">
      <div v-for="kind in ['dense', 'moe']" :key="kind" class="column" :class="[kind, { revealed: $clicks >= 1 }]" :aria-hidden="kind === 'moe' && $clicks < 1">
        <div class="column-label">
          {{ kind === 'dense' ? 'Dense' : 'Mixture of experts' }}
        </div>
        <svg class="routing-lines" viewBox="0 0 350 350" aria-hidden="true">
          <defs>
            <marker :id="`${kind}-arrow`" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M1 1 L5 3 L1 5" />
            </marker>
          </defs>
          <path d="M175 68 V88" class="connector-path" :marker-end="`url(#${kind}-arrow)`" />
          <template v-if="kind === 'dense'">
            <path d="M175 140 V186" class="connector-path" :marker-end="`url(#${kind}-arrow)`" />
            <path d="M175 288 V300" class="connector-path" :marker-end="`url(#${kind}-arrow)`" />
          </template>
          <template v-else>
            <path d="M175 140 V156" class="connector-path" :marker-end="`url(#${kind}-arrow)`" />
            <path
              v-for="expert in 4" :key="expert"
              :d="`M175 198 C175 208 ${55 + (expert - 1) * 80} 207 ${55 + (expert - 1) * 80} 220`"
              class="routing-path" :class="{ active: selected.includes(expert) }"
              :marker-end="`url(#${kind}-arrow)`"
            />
            <path
              v-for="expert in selected" :key="`merge-${expert}`"
              :d="`M${55 + (expert - 1) * 80} 288 C${55 + (expert - 1) * 80} 296 175 290 175 296`"
              class="routing-path active"
            />
            <path d="M175 296 V300" class="routing-path active" :marker-end="`url(#${kind}-arrow)`" />
          </template>
        </svg>
        <TokenChip size="sm" class="token">
          Token
        </TokenChip>
        <DiagramPanel class="attention">
          Self-attention
        </DiagramPanel>

        <template v-if="kind === 'dense'">
          <DiagramPanel class="mlp">
            <div class="matrix">
              <span v-for="cell in 24" :key="cell" class="weight-cell" :class="cell % 3 === 0 ? 'bg-teal-600' : 'bg-primary'" :style="{ opacity: 0.2 + ((cell * 7) % 11) / 16 }" />
            </div>
            <span>FFN / MLP</span>
          </DiagramPanel>
        </template>
        <template v-else>
          <DiagramPanel class="router">
            <span class="i-ph-git-branch-thin block size-4 text-teal-600" aria-hidden="true" />
            Router
          </DiagramPanel>
          <div class="experts">
            <div v-for="expert in 4" :key="expert" class="expert-column" :class="{ inactive: !selected.includes(expert) }">
              <DiagramPanel class="expert" :class="{ selected: selected.includes(expert) }">
                <div class="mini-matrix">
                  <span v-for="cell in 6" :key="cell" class="weight-cell" :class="cell % 3 === 0 ? 'bg-teal-600' : 'bg-primary'" :style="{ opacity: 0.2 + ((cell * 7 + expert) % 11) / 16 }" />
                </div>
                <span>E{{ expert }}</span>
              </DiagramPanel>
            </div>
          </div>
        </template>
        <DiagramPanel class="output">
          Output
        </DiagramPanel>
        <div class="column-note">
          {{ kind === 'dense' ? 'Same MLP for every token' : '2 of 4 experts active for this token' }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.comparison { width: 800px; }
.columns { display: flex; justify-content: space-between; gap: 100px; }
.column { position: relative; width: 350px; height: 350px; text-align: center; }
.column-label { font-size: 14px; font-weight: 600; --at-apply: text-neutral-500; }
.token { position: absolute; top: 30px; left: 50%; transform: translateX(-50%); }
.attention { position: absolute; top: 92px; left: 65px; width: 220px; padding: 9px 0; font-size: 16px; }
.mlp { position: absolute; top: 190px; left: 95px; width: 160px; height: 94px; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 12px 0; font-size: 14px; }
.matrix { display: grid; grid-template-columns: repeat(8, 10px); gap: 3px; }
.weight-cell { display: block; width: 10px; height: 10px; border-radius: 2px; }
.output { position: absolute; top: 304px; left: 115px; width: 120px; padding: 6px 0; font-size: 14px; }
.column-note { position: absolute; top: 350px; width: 100%; font-size: 12px; white-space: nowrap; --at-apply: text-neutral-400; }
.router { position: absolute; top: 160px; left: 125px; width: 100px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px 0; font-size: 13px; }
.experts { position: absolute; top: 224px; left: 22px; display: flex; gap: 14px; }
.expert { width: 66px; height: 60px; padding: 7px 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; font-size: 13px; line-height: 16px; }
.expert.selected { --at-apply: border-primary/35; }
.mini-matrix { display: grid; grid-template-columns: repeat(3, 10px); gap: 3px; }
.inactive { opacity: .3; }
.inactive .weight-cell { --at-apply: bg-neutral-400; }
.routing-lines { position: absolute; inset: 0; width: 350px; height: 350px; overflow: visible; pointer-events: none; }
.connector-path, .routing-path { fill: none; stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; }
.connector-path { --at-apply: stroke-neutral-400; }
.routing-path { stroke-dasharray: 3 3; --at-apply: stroke-neutral-300; }
.routing-path.active { stroke-dasharray: none; --at-apply: stroke-primary/45; }
.routing-lines marker path { fill: none; stroke: context-stroke; stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; }
.moe { opacity: 0; visibility: hidden; transform: translateY(5px); transition: opacity 240ms, transform 240ms, visibility 240ms; }
.moe.revealed { opacity: 1; visibility: visible; transform: translateY(0); }
@media (prefers-reduced-motion: reduce) {
  .moe { transition: none; transform: none; }
}
</style>
