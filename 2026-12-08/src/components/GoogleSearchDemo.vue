<script setup lang="ts">
import { useIsSlideActive } from '@slidev/client'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

type Phase = 'idle' | 'typing' | 'ready' | 'searching' | 'fetching' | 'done'

const question = 'Why do lighthouses flash in different patterns?'
const sources = [
  {
    name: 'Trinity House',
    domain: 'trinityhouse.co.uk',
    title: 'How lighthouses help ships navigate',
    icon: 'i-ph-lighthouse',
  },
  {
    name: 'IALA',
    domain: 'iala.int',
    title: 'Understanding marine lights',
    icon: 'i-ph-compass',
  },
  {
    name: 'US Coast Guard',
    domain: 'uscg.gov',
    title: 'Light characteristics and nautical charts',
    icon: 'i-ph-lifebuoy',
  },
]
const phase = ref<Phase>('idle')
const typedQuestion = ref('')
const slideActive = useIsSlideActive()
const submitted = computed(() => ['searching', 'fetching', 'done'].includes(phase.value))
const done = computed(() => phase.value === 'done')
let timer: ReturnType<typeof setTimeout> | undefined

function stopTimer() {
  if (timer !== undefined) {
    clearTimeout(timer)
    timer = undefined
  }
}

function later(callback: () => void, delay: number) {
  stopTimer()
  timer = setTimeout(() => {
    timer = undefined
    callback()
  }, delay)
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function reset() {
  stopTimer()
  typedQuestion.value = ''
  phase.value = 'idle'
}

function finishTyping() {
  stopTimer()
  typedQuestion.value = question
  phase.value = 'ready'
}

function typeQuestion() {
  phase.value = 'typing'
  if (reducedMotion()) {
    finishTyping()
    return
  }
  function tick() {
    typedQuestion.value = question.slice(0, typedQuestion.value.length + 2)
    if (typedQuestion.value.length === question.length)
      finishTyping()
    else
      later(tick, 30)
  }
  tick()
}

function finishSearch() {
  stopTimer()
  phase.value = 'done'
}

function search() {
  if (reducedMotion()) {
    finishSearch()
    return
  }
  phase.value = 'searching'
  // Illustrative timings, not a measurement of Google's latency or internals.
  later(() => {
    phase.value = 'fetching'
    later(finishSearch, 650)
  }, 500)
}

function advance() {
  if (!slideActive.value)
    return
  switch (phase.value) {
    case 'idle':
      typeQuestion()
      break
    case 'typing':
      finishTyping()
      break
    case 'ready':
      search()
      break
    case 'searching':
    case 'fetching':
      finishSearch()
      break
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!slideActive.value || event.key !== 'Enter' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return
  if ((event.target instanceof HTMLElement && event.target.isContentEditable)
    || (event.target instanceof Element && event.target.closest('button, a, input, textarea, select'))) {
    return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
  advance()
}

watch(slideActive, reset)
onMounted(() => window.addEventListener('keydown', onKeydown, true))
onUnmounted(() => {
  stopTimer()
  window.removeEventListener('keydown', onKeydown, true)
})
</script>

<template>
  <div
    class="google-search-demo chat-ui not-content"
    :class="{ 'is-active': slideActive, 'has-results': submitted }"
    :data-phase="phase"
    aria-label="Simulated Google Search"
  >
    <header class="search-header">
      <div class="google-wordmark" role="img" aria-label="Google">
        <span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span>
      </div>
      <div class="search-bar" role="group" aria-label="Example search query">
        <span v-if="!submitted" class="i-ph-magnifying-glass search-leading-icon" aria-hidden="true" />
        <div class="search-query">
          <span v-if="typedQuestion">{{ typedQuestion }}<span v-if="phase === 'typing'" class="chat-cursor">|</span></span>
          <span v-else class="search-placeholder">Ask a question…</span>
        </div>
        <span class="i-ph-microphone search-extra-icon" aria-hidden="true" />
        <span class="i-ph-camera search-extra-icon" aria-hidden="true" />
        <button
          type="button"
          class="search-submit"
          :aria-label="phase === 'idle' ? 'Type example question' : phase === 'typing' ? 'Finish typing' : 'Search'"
          :disabled="submitted"
          @click="advance"
        >
          <span class="i-ph-magnifying-glass" aria-hidden="true" />
        </button>
      </div>
      <div v-if="submitted" class="search-account" aria-hidden="true">
        <span class="i-ph-dots-nine size-5" />
        <span class="account-avatar">E</span>
      </div>
    </header>

    <template v-if="submitted">
      <nav class="search-tabs" aria-label="Search categories">
        <span>AI Mode</span><span class="selected-tab">All</span><span>Images</span><span>Videos</span><span>News</span><span>Maps</span><span>More</span>
        <span class="search-tools">Tools</span>
      </nav>

      <div class="search-body">
        <main class="search-results">
          <section class="ai-overview" aria-label="AI Overview" :aria-busy="!done">
            <div class="overview-heading">
              <span class="i-ph-sparkle size-5" aria-hidden="true" />
              <span>AI Overview</span>
              <span v-if="!done" class="i-ph-spinner-gap overview-spinner size-4" aria-hidden="true" />
            </div>

            <div v-if="!done" class="overview-loading" role="status">
              <span>{{ phase === 'searching' ? 'Searching the web…' : 'Putting it together…' }}</span>
              <div class="skeleton-line" />
              <div class="skeleton-line short-line" />
            </div>
            <div v-else class="overview-answer">
              <div class="answer-lead">
                A lighthouse’s flash pattern helps sailors <strong>identify it at night</strong> and work out where they are.
              </div>
              <div class="answer-detail">
                The light has a characteristic combination of:
              </div>
              <ul class="answer-points">
                <li><strong>Pattern</strong> — steady light, single flashes, or groups of flashes.</li>
                <li><strong>Colour</strong> — white, red, or green light.</li>
                <li><strong>Period</strong> — how long the sequence takes to repeat.</li>
              </ul>
              <div class="answer-detail">
                Sailors compare this light signature with a nautical chart.
              </div>
              <div class="overview-sources" aria-label="Illustrative answer sources">
                <span v-for="source in sources" :key="source.domain" class="source-chip">
                  <span :class="source.icon" class="size-3" aria-hidden="true" />{{ source.name }}
                </span>
              </div>
              <div class="overview-disclaimer">
                AI can make mistakes. Check important information.
              </div>
            </div>
          </section>

          <div class="traditional-results" aria-label="Illustrative traditional search results">
            <article v-for="source in sources" :key="source.domain" class="traditional-result">
              <div class="result-site">
                <span :class="source.icon" class="result-favicon" aria-hidden="true" />
                <div>
                  <div class="result-name">
                    {{ source.name }}
                  </div>
                  <div class="result-domain">
                    {{ source.domain }} › navigation › lights
                  </div>
                </div>
                <span class="i-ph-dots-three-vertical size-3" aria-hidden="true" />
              </div>
              <div class="result-title">
                {{ source.title }}
              </div>
              <div class="result-description">
                Learn how the colour, timing and pattern of a lighthouse’s light help mariners identify it and navigate safely.
              </div>
            </article>
          </div>
        </main>
      </div>
    </template>
  </div>
</template>

<style scoped>
:global(#slide-content:has(.google-search-demo.is-active) > .mix-blend-difference) { display: none; }
.google-search-demo { position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; background: var(--ui-background); color: var(--ui-foreground); font-family: Arial, sans-serif; }
.search-header { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; flex: 1; padding-bottom: 65px; }
.google-wordmark { display: flex; font-size: 80px; font-weight: 500; line-height: 1.15; letter-spacing: -5px; user-select: none; }
.google-wordmark > :nth-child(1), .google-wordmark > :nth-child(4) { color: #4285f4; }
.google-wordmark > :nth-child(2), .google-wordmark > :nth-child(6) { color: #ea4335; }
.google-wordmark > :nth-child(3) { color: #fbbc05; }
.google-wordmark > :nth-child(5) { color: #34a853; }
.search-bar { display: flex; align-items: center; gap: 16px; width: 680px; min-height: 52px; padding: 0 16px 0 20px; border: 1px solid var(--ui-border); border-radius: 30px; background: var(--ui-background); box-shadow: 0 2px 8px #0000000b; }
.search-leading-icon { width: 18px; height: 18px; color: var(--ui-muted-foreground); }
.search-query { flex: 1; font-size: 17px; line-height: 1.5; color: var(--ui-highlighted); }
.search-placeholder { color: var(--ui-muted-foreground); }
.search-extra-icon { width: 20px; height: 20px; color: #4285f4; flex-shrink: 0; }
.search-submit { display: grid; place-items: center; width: 28px; height: 32px; border-radius: 50%; color: #4285f4; }
.search-submit > span { width: 21px; height: 21px; }
.has-results .search-header { flex-direction: row; justify-content: flex-start; flex: 0 0 80px; gap: 24px; padding: 0 24px; }
.has-results .google-wordmark { width: 92px; font-size: 31px; letter-spacing: -2px; flex-shrink: 0; }
.has-results .search-bar { width: 640px; min-height: 44px; background: var(--ui-elevated); border-color: transparent; box-shadow: none; }
.has-results .search-query { font-size: 15px; }
.search-account { display: flex; align-items: center; gap: 16px; margin-left: auto; color: var(--ui-muted-foreground); }
.account-avatar { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #5c6bc0; color: white; font-size: 13px; }
.search-tabs { display: flex; align-items: center; gap: 24px; height: 42px; flex-shrink: 0; padding: 0 28px 0 140px; border-bottom: 1px solid var(--ui-border); color: var(--ui-muted-foreground); font-size: 12px; }
.selected-tab { display: grid; align-items: center; height: 100%; border-bottom: 3px solid var(--ui-highlighted); color: var(--ui-highlighted); font-weight: 600; }
.search-tools { margin-left: auto; }
.search-body { display: grid; grid-template-columns: minmax(0, 1fr); flex: 1; min-height: 0; padding: 20px 28px 0 140px; overflow-y: auto; scrollbar-width: thin; }
.search-results { min-width: 0; }
.ai-overview { border-bottom: 1px solid var(--ui-border); padding-bottom: 14px; }
.overview-heading { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; color: var(--ui-highlighted); font-size: 14px; font-weight: 600; }
.overview-heading > :first-child { color: #4285f4; }
.overview-heading > :last-child:not(:nth-child(2)) { margin-left: auto; color: #4285f4; }
.overview-spinner { animation: overview-spin 1s linear infinite; }
.overview-loading { display: flex; flex-direction: column; gap: 12px; font-size: 12px; color: var(--ui-muted-foreground); }
.skeleton-line { height: 12px; border-radius: 5px; background: linear-gradient(90deg, var(--ui-muted), #4285f420, var(--ui-muted)); background-size: 200% 100%; animation: overview-shimmer 1.2s ease-in-out infinite; }
.short-line { width: 72%; }
.overview-answer { animation: overview-appear 200ms ease-out; }
.answer-lead { color: var(--ui-highlighted); font-size: 16px; line-height: 1.5; }
.answer-lead strong { background: #4285f41a; padding: 1px 2px; }
.answer-detail { margin-top: 10px; font-size: 13px; line-height: 1.6; }
.answer-points { display: flex; flex-direction: column; gap: 5px; margin: 10px 0 0; padding-left: 17px; list-style: disc; color: var(--ui-foreground); font-size: 13px; line-height: 1.6; }
.overview-sources { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
.source-chip { display: flex; align-items: center; gap: 5px; padding: 5px 8px; border: 1px solid var(--ui-border); border-radius: 20px; font-size: 10px; }
.overview-disclaimer { margin-top: 12px; font-size: 10px; color: var(--ui-muted-foreground); }
.traditional-results { padding-top: 20px; }
.traditional-result { margin-bottom: 22px; }
.result-site { display: flex; align-items: center; gap: 9px; }
.result-favicon { width: 27px; height: 27px; padding: 5px; border-radius: 50%; background: var(--ui-muted); color: var(--ui-highlighted); }
.result-name { color: var(--ui-highlighted); font-size: 12px; line-height: 1.6; }
.result-domain { font-size: 10px; color: var(--ui-muted-foreground); }
.result-title { margin: 8px 0 5px; color: #1a0dab; font-size: 19px; line-height: 1.3; }
:global(.dark) .result-title { color: #8ab4f8; }
.result-description { font-size: 12px; line-height: 1.6; }
button:not(:disabled) { cursor: pointer; }
button:focus-visible { outline: 2px solid #4285f4; outline-offset: 3px; }
@keyframes overview-spin { to { transform: rotate(360deg); } }
@keyframes overview-shimmer { to { background-position: -200% 0; } }
@keyframes overview-appear { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
</style>
