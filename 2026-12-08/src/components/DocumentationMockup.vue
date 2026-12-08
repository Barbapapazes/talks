<script setup lang="ts">
import type { Ref } from 'vue'
import { useIsSlideActive } from '@slidev/client'
import ChatInput from 'slidev-theme-personal/components/Chat/ChatInput.vue'
import ChatMessage from 'slidev-theme-personal/components/Chat/ChatMessage.vue'
import ChatWindow from 'slidev-theme-personal/components/Chat/ChatWindow.vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

type Phase = 'idle' | 'typing' | 'ready' | 'index' | 'pages' | 'answering' | 'done'

const navigation = [
  { icon: 'i-ph-hand-waving', label: 'Introduction', active: true },
  { icon: 'i-ph-download-simple', label: 'Installation' },
  { icon: 'i-ph-folder-simple', label: 'Project structure' },
  { icon: 'i-ph-gear-six', label: 'Configuration' },
  { icon: 'i-ph-rocket-launch', label: 'Deployment' },
]
const sources = ['Deployment', 'Server rendering', 'Configuration']
const question = 'How do I deploy my app?'
const answer = 'Build your app, then start the generated server on your hosting provider. For a Node.js deployment, use these commands:'
const phase = ref<Phase>('idle')
const typedQuestion = ref('')
const typedAnswer = ref('')
const agentPanel = ref<HTMLElement>()
const slideActive = useIsSlideActive()
const panelOpen = computed(() => ['index', 'pages', 'answering', 'done'].includes(phase.value))
const indexRead = computed(() => ['pages', 'answering', 'done'].includes(phase.value))
const pagesRead = computed(() => ['answering', 'done'].includes(phase.value))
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

function typeText(target: Ref<string>, text: string, delay: number, done: () => void) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.value = text
    done()
    return
  }
  function tick() {
    target.value = text.slice(0, target.value.length + 2)
    if (target.value.length === text.length)
      done()
    else
      later(tick, delay)
  }
  tick()
}

function reset() {
  stopTimer()
  phase.value = 'idle'
  typedQuestion.value = ''
  typedAnswer.value = ''
}

function finishAnswer() {
  stopTimer()
  typedAnswer.value = answer
  phase.value = 'done'
}

function sendQuestion() {
  stopTimer()
  typedQuestion.value = question
  phase.value = 'index'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishAnswer()
    return
  }
  later(() => {
    phase.value = 'pages'
    later(() => {
      phase.value = 'answering'
      typeText(typedAnswer, answer, 22, () => {
        phase.value = 'done'
      })
    }, 1200)
  }, 900)
}

function advance() {
  if (!slideActive.value)
    return
  if (phase.value === 'idle') {
    phase.value = 'typing'
    typeText(typedQuestion, question, 45, () => {
      phase.value = 'ready'
    })
  }
  else if (phase.value === 'typing' || phase.value === 'ready') {
    sendQuestion()
  }
  else if (panelOpen.value && phase.value !== 'done') {
    finishAnswer()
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
watch([phase, typedAnswer], async () => {
  if (!panelOpen.value)
    return
  await nextTick()
  const messages = agentPanel.value?.querySelector('.chat-window-messages')
  if (messages)
    messages.scrollTop = messages.scrollHeight
})
onMounted(() => window.addEventListener('keydown', onKeydown, true))
onUnmounted(() => {
  stopTimer()
  window.removeEventListener('keydown', onKeydown, true)
})
</script>

<template>
  <div class="documentation-mockup chat-ui not-content" :class="{ 'is-active': slideActive }" :data-phase="phase" aria-label="Harbor documentation">
    <header class="docs-header">
      <div class="docs-brand">
        <span class="i-ph-lighthouse size-5" aria-hidden="true" />
        <span>Harbor</span>
        <span class="docs-version">v4.0</span>
      </div>
      <div class="docs-tabs">
        <span class="docs-tab-active">Docs</span>
        <span>Examples</span>
        <span>Changelog</span>
      </div>
      <span class="i-simple-icons-github size-4 docs-muted" aria-hidden="true" />
    </header>

    <div class="docs-workspace" :class="{ 'agent-open': panelOpen }">
      <div class="docs-page">
        <aside class="docs-sidebar" aria-label="Documentation navigation">
          <div class="docs-search">
            <span class="i-ph-magnifying-glass size-3.5" aria-hidden="true" />
            Search…
            <span class="docs-shortcut">⌘ K</span>
          </div>
          <div class="docs-nav-title">
            Get started
          </div>
          <div v-for="item in navigation" :key="item.label" class="docs-nav-item" :class="{ 'docs-nav-active': item.active }">
            <span :class="item.icon" class="size-4" aria-hidden="true" />
            {{ item.label }}
          </div>
          <div class="docs-nav-title docs-nav-second">
            Essentials
          </div>
          <div class="docs-nav-item">
            <span class="i-ph-file-code size-4" aria-hidden="true" />Routing
          </div>
          <div class="docs-nav-item">
            <span class="i-ph-database size-4" aria-hidden="true" />Data fetching
          </div>
          <div class="docs-nav-item">
            <span class="i-ph-cloud-arrow-up size-4" aria-hidden="true" />Server
          </div>
        </aside>

        <main class="docs-article">
          <div class="docs-eyebrow">
            Get started
          </div>
          <slot name="title" />
          <slot />
          <div class="docs-code" aria-label="Installation command">
            <span class="docs-muted">$</span> npx harbor init my-app
            <span class="i-ph-copy size-4 docs-muted" aria-hidden="true" />
          </div>
          <div class="docs-section-title">
            Start building
          </div>
          <div class="docs-feature-grid">
            <div class="docs-feature">
              <span class="i-ph-lightning size-5" aria-hidden="true" />
              <strong>Quick start</strong>
              <span>Your first application.</span>
            </div>
            <div class="docs-feature">
              <span class="i-ph-book-open size-5" aria-hidden="true" />
              <strong>Core concepts</strong>
              <span>Learn the essentials.</span>
            </div>
          </div>
        </main>

        <aside class="docs-outline" aria-label="On this page">
          <strong>On this page</strong>
          <span class="docs-outline-active">Introduction</span>
          <span>Quick start</span>
          <span>Start building</span>
        </aside>

        <Transition name="question-bar">
          <div v-if="!panelOpen" class="docs-question-area">
            <div class="docs-question" aria-label="Ask the documentation">
              <span class="i-ph-sparkle size-5" aria-hidden="true" />
              <span class="docs-question-text">
                <span v-if="typedQuestion">{{ typedQuestion }}<span v-if="phase === 'typing'" class="chat-cursor">|</span></span>
                <span v-else class="docs-muted">Ask a question about the docs…</span>
              </span>
              <span class="docs-ask-label">Ask AI</span>
              <button type="button" class="docs-send" :aria-label="typedQuestion ? 'Send question' : 'Ask AI'" @click="advance">
                <span class="i-ph-arrow-up-bold size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <div ref="agentPanel" class="docs-agent-panel" :inert="!panelOpen || undefined">
        <ChatWindow v-if="panelOpen" label="Ask AI" class="docs-agent-window">
          <template #actions>
            <button type="button" class="docs-close" aria-label="Close assistant" @click="reset">
              <span class="i-ph-x size-4" aria-hidden="true" />
            </button>
          </template>
          <ChatMessage type="user" :content="question" class="docs-user-message" />
          <div class="docs-reading" aria-live="polite" aria-label="Documentation search">
            <div class="docs-reading-step">
              <span :class="indexRead ? 'i-ph-check' : 'i-ph-spinner-gap animate-spin'" class="size-3.5" aria-hidden="true" />
              {{ indexRead ? 'Searched documentation index' : 'Searching documentation index…' }}
            </div>
            <template v-if="indexRead">
              <div class="docs-reading-step">
                <span :class="pagesRead ? 'i-ph-check' : 'i-ph-spinner-gap animate-spin'" class="size-3.5" aria-hidden="true" />
                {{ pagesRead ? 'Read 3 pages' : 'Reading 3 pages…' }}
              </div>
              <div class="docs-read-pages">
                <span v-for="source in sources" :key="source"><span class="i-ph-file-text size-3" aria-hidden="true" />{{ source }}</span>
              </div>
            </template>
          </div>
          <ChatMessage v-if="pagesRead" type="assistant" content="" class="docs-answer">
            <div class="docs-answer-text">
              {{ typedAnswer }}<span v-if="phase === 'answering'" class="chat-cursor">|</span>
            </div>
            <template v-if="phase === 'done'">
              <pre class="docs-answer-code"><code>npm run build
node .output/server/index.mjs</code></pre>
              <div class="docs-answer-note">
                For static hosting, generate your site instead.
              </div>
              <div class="docs-sources" aria-label="Answer sources">
                <span class="docs-sources-label">Sources</span>
                <span v-for="(source, index) in sources" :key="source" class="docs-source"><span>{{ index + 1 }}</span>{{ source }}</span>
              </div>
            </template>
          </ChatMessage>
          <template #footer>
            <div class="docs-follow-up">
              <ChatInput disabled>
                <template #message>
                  <span class="docs-muted">Ask a follow-up…</span>
                </template>
              </ChatInput>
            </div>
          </template>
        </ChatWindow>
      </div>
    </div>
  </div>
</template>

<style scoped>
:global(#slide-content:has(.documentation-mockup.is-active) > .mix-blend-difference) { display: none; }
.documentation-mockup { display: flex; flex-direction: column; height: 100%; color: var(--ui-foreground); background: var(--ui-background); }
.docs-header { display: flex; align-items: center; gap: 35px; height: 56px; flex-shrink: 0; padding: 0 24px; border-bottom: 1px solid var(--ui-border); font-size: 13px; }
.docs-brand { display: flex; align-items: center; gap: 8px; color: var(--ui-highlighted); font-weight: 700; font-size: 18px; }
.docs-version { margin-left: 4px; padding: 2px 6px; border: 1px solid var(--ui-border); border-radius: 5px; font-size: 10px; font-weight: 500; color: var(--ui-muted-foreground); }
.docs-tabs { display: flex; align-items: center; gap: 22px; flex: 1; color: var(--ui-muted-foreground); height: 100%; }
.docs-tab-active { display: grid; align-items: center; height: 100%; color: var(--ui-highlighted); border-bottom: 2px solid currentColor; }
.docs-workspace { display: grid; grid-template-columns: minmax(0, 1fr) 0px; flex: 1; min-height: 0; overflow: hidden; transition: grid-template-columns 320ms ease; }
.docs-workspace.agent-open { grid-template-columns: minmax(0, 1fr) 332px; }
.docs-page { position: relative; display: grid; grid-template-columns: 184px minmax(0, 1fr) 140px; min-width: 0; overflow: hidden; }
.agent-open .docs-page { grid-template-columns: 184px minmax(0, 1fr); }
.agent-open .docs-outline { display: none; }
.docs-sidebar { padding: 20px 14px; border-right: 1px solid var(--ui-border); font-size: 12px; }
.docs-search { display: flex; align-items: center; gap: 7px; padding: 7px 8px; border: 1px solid var(--ui-border); border-radius: 6px; color: var(--ui-muted-foreground); }
.docs-shortcut { margin-left: auto; font-size: 10px; }
.docs-nav-title { margin: 22px 8px 8px; color: var(--ui-highlighted); font-size: 11px; font-weight: 600; }
.docs-nav-item { display: flex; align-items: center; gap: 8px; padding: 7px 8px; color: var(--ui-muted-foreground); border-radius: 5px; white-space: nowrap; }
.docs-nav-active { background: var(--ui-muted); color: var(--ui-highlighted); font-weight: 600; }
.docs-nav-second { margin-top: 20px; }
.docs-article { padding: 34px 32px 100px; min-width: 0; overflow-y: auto; }
.docs-eyebrow { color: var(--ui-muted-foreground); font-size: 11px; margin-bottom: 8px; }
.docs-article :deep(h3) { color: var(--ui-highlighted); font-size: 32px; font-weight: 700; letter-spacing: -0.035em; line-height: 1.2; margin: 0 0 12px; }
.docs-article :deep(p) { color: var(--ui-muted-foreground); font-size: 14px; line-height: 1.7; margin: 0 0 20px; }
.docs-code { display: flex; align-items: center; gap: 10px; padding: 14px; background: var(--ui-elevated); border: 1px solid var(--ui-border); border-radius: 7px; font-family: var(--slidev-code-font-family); font-size: 12px; }
.docs-code > :last-child { margin-left: auto; }
.docs-section-title { margin: 25px 0 12px; color: var(--ui-highlighted); font-size: 18px; font-weight: 600; letter-spacing: -0.025em; }
.docs-feature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.docs-feature { display: flex; flex-direction: column; gap: 6px; padding: 16px; border: 1px solid var(--ui-border); border-radius: 7px; font-size: 11px; }
.docs-feature > :first-child { color: var(--ui-highlighted); margin-bottom: 4px; }
.docs-feature strong { color: var(--ui-highlighted); font-size: 12px; }
.docs-feature > :last-child { color: var(--ui-muted-foreground); }
.docs-outline { padding: 36px 12px; display: flex; flex-direction: column; gap: 12px; font-size: 10px; color: var(--ui-muted-foreground); }
.docs-outline strong { font-weight: 600; color: var(--ui-highlighted); margin-bottom: 2px; }
.docs-outline-active { color: var(--ui-highlighted); border-left: 2px solid currentColor; padding-left: 9px; margin-left: -11px; }
.docs-muted { color: var(--ui-muted-foreground); }
.docs-question-area { position: absolute; bottom: 0; left: 184px; right: 0; padding: 30px 32px 24px; background: linear-gradient(transparent, var(--ui-background) 35%); }
.docs-question { display: flex; align-items: center; gap: 12px; max-width: 680px; margin-inline: auto; padding: 13px 14px; border: 1px solid var(--ui-accent); border-radius: 12px; background: var(--ui-background); box-shadow: 0 4px 20px #0000000c, 0 1px 3px #00000008; font-size: 15px; color: var(--ui-highlighted); }
.docs-question-text { flex: 1; min-width: 0; }
.docs-ask-label { color: var(--ui-muted-foreground); font-size: 11px; }
.docs-send { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--ui-primary); color: var(--ui-primary-foreground); flex-shrink: 0; }
.docs-agent-panel { min-width: 0; overflow: hidden; }
.docs-agent-window { width: 332px; height: 100%; border: 0; border-left: 1px solid var(--ui-border); border-radius: 0; box-shadow: none; font-size: 13px; }
.docs-agent-window :deep(.chat-window-header) { background: var(--ui-background); padding: 15px 18px; font-size: 13px; }
.docs-agent-window :deep(.chat-window-messages) { padding: 20px 18px; gap: 20px; }
.docs-agent-window :deep(.user-message) { padding: 10px 12px; font-size: 12px; }
.docs-user-message { padding-top: 0; }
.docs-close { display: grid; place-items: center; padding: 2px; border-radius: 3px; color: var(--ui-muted-foreground); }
.docs-reading { display: flex; flex-direction: column; gap: 10px; color: var(--ui-muted-foreground); font-size: 11px; }
.docs-reading-step { display: flex; align-items: center; gap: 7px; }
.docs-reading-step > span { flex-shrink: 0; }
.docs-read-pages { display: flex; flex-direction: column; gap: 6px; padding-left: 21px; font-size: 10px; }
.docs-read-pages > span { display: flex; align-items: center; gap: 5px; }
.docs-answer-text { color: var(--ui-foreground); font-size: 12px; line-height: 1.7; }
.docs-answer :deep(.docs-answer-code) { margin: 12px 0; padding: 12px; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-elevated); font-size: 10px; line-height: 1.8; white-space: pre-wrap; overflow-wrap: anywhere; }
.docs-answer-code code { font-family: var(--slidev-code-font-family); }
.docs-answer-note { font-size: 11px; line-height: 1.7; }
.docs-sources { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 16px; font-size: 9px; }
.docs-sources-label { width: 100%; color: var(--ui-muted-foreground); margin-bottom: 3px; }
.docs-source { display: flex; align-items: center; gap: 5px; border: 1px solid var(--ui-border); border-radius: 5px; padding: 3px 6px; }
.docs-source > span { color: var(--ui-muted-foreground); }
.docs-follow-up { padding: 12px; }
.docs-follow-up :deep(.chat-input) { font-size: 12px; }
button { cursor: pointer; }
button:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 3px; }
.question-bar-leave-active { transition: opacity 180ms ease, transform 250ms ease; }
.question-bar-leave-to { opacity: 0; transform: translateX(40px); }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
</style>
