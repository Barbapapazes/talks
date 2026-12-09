<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import ProbabilityBar from 'slidev-theme-personal/components/ai/ProbabilityBar.vue'
import DiagramPanel from 'slidev-theme-personal/components/DiagramPanel.vue'
import { computed, onUnmounted, ref, watch } from 'vue'
import { sentence } from '../../../llm-fundamentals/src/data/language-model-example'

const { $clicks } = useSlideContext()
// A complete toy vocabulary, not measured model output or grouped tokens.
const candidates = [
  { token: 'Paris', probability: 50 },
  { token: 'Lyon', probability: 25 },
  { token: 'Berlin', probability: 15 },
  { token: 'Rome', probability: 7 },
  { token: 'London', probability: 3 },
]
const panels = [
  { title: 'Temperature', setting: 'T', description: 'Reshape probabilities' },
  { title: 'Top-k', setting: 'k = 3', description: 'Keep a fixed number of tokens' },
  { title: 'Top-p', setting: 'p = 0.8', description: 'Keep enough tokens to reach p' },
]
const temperature = ref(1)
const kNormalized = ref(false)
const pNormalized = ref(false)
const cumulativeCount = ref(0)
const threshold = 80
const k = 3
const pCount = candidates.findIndex((_, index) => candidates.slice(0, index + 1).reduce((sum, item) => sum + item.probability, 0) >= threshold) + 1
const cumulative = computed(() => candidates.slice(0, cumulativeCount.value).reduce((sum, item) => sum + item.probability, 0))
const temperatureProbabilities = computed(() => {
  // softmax(log(p) / T), equivalent to rescaling logits for this distribution.
  const scores = candidates.map(item => (item.probability / 100) ** (1 / temperature.value))
  const total = scores.reduce((sum, score) => sum + score, 0)
  return scores.map(score => score / total * 100)
})
let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function schedule(delay: number, action: () => void) {
  timers.push(setTimeout(action, delay))
}

// Restore settled earlier panels on direct entry and backwards navigation.
watch($clicks, (click) => {
  clearTimers()
  temperature.value = click >= 1
    ? 1.5
    : 1
  kNormalized.value = click > 2
  pNormalized.value = click > 3
  cumulativeCount.value = click > 3
    ? pCount
    : 0
  if (click === 1) {
    temperature.value = 0.5
    schedule(1700, () => {
      temperature.value = 1.5
    })
  }
  if (click === 2)
    schedule(1000, () => { kNormalized.value = true })
  if (click === 3) {
    for (let count = 1; count <= pCount; count++)
      schedule((count - 1) * 650 + 250, () => { cumulativeCount.value = count })
    schedule(pCount * 650 + 650, () => {
      pNormalized.value = true
    })
  }
}, { immediate: true })
onUnmounted(clearTimers)

function excluded(panel: number, row: number) {
  return (panel === 1 && $clicks.value >= 2 && row >= k)
    || (panel === 2 && cumulativeCount.value >= pCount && row >= pCount)
}

function probability(panel: number, row: number) {
  const original = candidates[row]!.probability
  if (panel === 0)
    return temperatureProbabilities.value[row]!
  if (excluded(panel, row))
    return 0
  const normalized = panel === 1
    ? kNormalized.value
    : pNormalized.value
  const count = panel === 1
    ? k
    : pCount
  const total = candidates.slice(0, count).reduce((sum, item) => sum + item.probability, 0)
  return normalized
    ? original / total * 100
    : original
}
</script>

<template>
  <div class="sampling not-content">
    <div class="prompt font-mono">
      {{ sentence }} <span class="text-primary">…</span>
    </div>
    <div class="panels">
      <section v-for="(panel, index) in panels" :key="panel.title" class="panel" :class="{ active: $clicks >= index + 1 }">
        <div class="panel-title">
          {{ panel.title }}
        </div>
        <DiagramPanel class="chart">
          <div class="setting font-mono">
            {{ index === 0 ? `T = ${temperature}` : panel.setting }}
          </div>
          <div class="rows">
            <div
              v-for="(candidate, row) in candidates" :key="candidate.token"
              class="candidate" :class="{ excluded: excluded(index, row), cutoff: index === 1 && $clicks >= 2 && row === k - 1, counted: index === 2 && row < cumulativeCount }"
            >
              <span class="token font-mono">{{ candidate.token }}</span>
              <div class="bar-pair">
                <span class="original" :style="{ width: `${candidate.probability}%` }" />
                <ProbabilityBar class="probability" :value="probability(index, row)" :active="$clicks >= index + 1 && !excluded(index, row)" />
              </div>
              <span class="value">{{ excluded(index, row) ? '×' : `${Math.round(probability(index, row))}%` }}</span>
            </div>
          </div>
          <div class="detail">
            <template v-if="index === 0">
              <span v-if="$clicks >= 1">{{ temperature < 1 ? 'Lower T → more concentrated' : 'Higher T → more evenly spread' }}</span>
              <span v-else>Start at T = 1</span>
            </template>
            <template v-else-if="index === 1">
              <span>{{ $clicks < 2 ? 'Ranked by probability' : kNormalized ? 'Renormalized to 100%' : 'Keep 3, exclude the rest' }}</span>
            </template>
            <template v-else>
              <div class="cumulative-label">
                <span>Cumulative probability</span><span>{{ cumulative }}%</span>
              </div>
              <div class="gauge" role="meter" aria-label="Cumulative probability" :aria-valuenow="cumulative" :aria-valuemin="0" :aria-valuemax="100">
                <span class="gauge-fill" :style="{ width: `${cumulative}%` }" />
                <span class="threshold" :style="{ left: `${threshold}%` }"><span>80%</span></span>
              </div>
              <span class="p-status">{{ pNormalized ? 'Renormalized to 100%' : cumulative >= threshold ? '75% < 80% → include the third' : 'Add candidates until reaching 80%' }}</span>
            </template>
          </div>
        </DiagramPanel>
        <div class="description">
          {{ panel.description }}
        </div>
      </section>
    </div>
    <div class="footnote">
      Independent examples, same starting distribution. Illustrative probabilities, rounded to whole percentages.
    </div>
  </div>
</template>

<style scoped>
.sampling { width: 868px; }
.prompt { text-align: center; font-size: 23px; margin-bottom: 18px; }
.panels { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
.panel-title { font-size: 17px; font-weight: 600; text-align: center; margin-bottom: 8px; }
.chart { padding: 12px; }
.setting { text-align: center; font-size: 17px; margin-bottom: 8px; --at-apply: text-neutral-500; }
.active .setting { --at-apply: text-primary; }
.candidate { position: relative; display: grid; grid-template-columns: 58px 1fr 34px; gap: 7px; align-items: center; height: 29px; }
.token { font-size: 12px; }
.value { text-align: right; font-size: 12px; font-variant-numeric: tabular-nums; --at-apply: text-neutral-500; }
.bar-pair { position: relative; padding-top: 7px; }
.original { position: absolute; top: 1px; left: 0; height: 3px; border-radius: 3px; --at-apply: bg-neutral-300; }
.probability :deep(span) { transition: width 650ms ease, background-color 350ms; }
.candidate.excluded .token { --at-apply: text-neutral-400; }
.candidate.excluded .value { --at-apply: text-neutral-400; }
.candidate.cutoff::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; border-bottom: 1px dashed; --at-apply: border-primary/50; }
.candidate.counted .token { --at-apply: text-primary; }
.detail { height: 72px; padding-top: 15px; font-size: 11px; --at-apply: text-neutral-500; }
.cumulative-label { display: flex; justify-content: space-between; font-size: 10px; }
.gauge { position: relative; height: 6px; margin-top: 7px; border-radius: 3px; --at-apply: bg-neutral-200; }
.gauge-fill { display: block; height: 100%; border-radius: inherit; transition: width 400ms; --at-apply: bg-primary; }
.threshold { position: absolute; top: -3px; height: 12px; border-left: 1px solid; --at-apply: border-teal-600; }
.threshold span { position: absolute; top: 11px; transform: translateX(-50%); font-size: 9px; --at-apply: text-teal-600; }
.p-status { display: block; margin-top: 20px; font-size: 10px; }
.description { text-align: center; font-size: 12px; margin-top: 10px; }
.footnote { margin-top: 12px; font-size: 10px; text-align: center; --at-apply: text-neutral-400; }
@media (prefers-reduced-motion: reduce) {
  .sampling *, .probability :deep(span) { transition: none !important; }
}
</style>
