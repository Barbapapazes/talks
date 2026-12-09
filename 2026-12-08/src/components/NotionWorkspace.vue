<script setup lang="ts">
import { useIsSlideActive } from '@slidev/client'
import ChatInput from 'slidev-theme-personal/components/Chat/ChatInput.vue'
import ChatMessage from 'slidev-theme-personal/components/Chat/ChatMessage.vue'
import ChatWindow from 'slidev-theme-personal/components/Chat/ChatWindow.vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

interface WikiPage {
  id: string
  original: string
  title: string
  topic: string
}

type Phase = 'page' | 'agent' | 'typing' | 'ready' | 'reading' | 'table' | 'renamed' | 'sorted'

// IDs never change: the agent reorganizes the existing pages, not copies of them.
const pages: WikiPage[] = [
  {
    id: 'launch',
    original: 'launch todo (final?)',
    title: 'Launch checklist',
    topic: 'product',
  },
  {
    id: 'acme',
    original: 'acme call 12-02',
    title: 'Acme interview',
    topic: 'research',
  },
  {
    id: 'onboarding',
    original: 'new joiner stuff',
    title: 'Onboarding guide',
    topic: 'team',
  },
  {
    id: 'api',
    original: 'api v2 notes',
    title: 'API decisions',
    topic: 'engineering',
  },
  {
    id: 'ideas',
    original: 'ideas dump',
    title: 'Feature ideas',
    topic: 'product',
  },
  {
    id: 'beta',
    original: 'beta feedback copy',
    title: 'Beta feedback',
    topic: 'research',
  },
  {
    id: 'architecture',
    original: 'how it all fits',
    title: 'Architecture overview',
    topic: 'engineering',
  },
  {
    id: 'sync',
    original: 'monday notes',
    title: 'Weekly sync',
    topic: 'team',
  },
  {
    id: 'roadmap',
    original: 'roadmap v3 NEW',
    title: 'Product roadmap',
    topic: 'product',
  },
  {
    id: 'support',
    original: 'support - nov',
    title: 'Support insights',
    topic: 'research',
  },
  {
    id: 'directory',
    original: 'who does what',
    title: 'Team directory',
    topic: 'team',
  },
  {
    id: 'incident',
    original: 'postmortem draft 2',
    title: 'Incident review',
    topic: 'engineering',
  },
]

const topics = [
  { id: 'product', title: 'Product & launch', icon: 'i-ph-rocket-launch' },
  { id: 'research', title: 'Customer research', icon: 'i-ph-chats-circle' },
  { id: 'team', title: 'Team & operations', icon: 'i-ph-users' },
  { id: 'engineering', title: 'Engineering', icon: 'i-ph-code' },
]

const prompt = 'Turn these links into a table. Group related pages, give every page a clear title, and sort the topics and pages alphabetically. Keep all the original pages.'
const phase = ref<Phase>('page')
const typedPrompt = ref('')
const slideActive = useIsSlideActive()
const agentPanel = ref<HTMLElement>()
let typingTimer: ReturnType<typeof setInterval> | undefined

const panelOpen = computed(() => phase.value !== 'page')
const sent = computed(() => [
  'reading',
  'table',
  'renamed',
  'sorted',
].includes(phase.value))
const tableCreated = computed(() => ['table', 'renamed', 'sorted'].includes(phase.value))
const renamed = computed(() => ['renamed', 'sorted'].includes(phase.value))
const sorted = computed(() => phase.value === 'sorted')

const tableRows = computed(() => {
  const rows = topics.map(topic => ({
    ...topic,
    pages: pages.filter(page => page.topic === topic.id),
  }))
  if (!sorted.value)
    return rows
  return rows
    .map(row => ({
      ...row,
      pages: [...row.pages].sort((a, b) => a.title.localeCompare(b.title, 'en')),
    }))
    .sort((a, b) => a.title.localeCompare(b.title, 'en'))
})

const operations = computed(() => [
  { label: 'Read 12 pages', done: tableCreated.value, running: phase.value === 'reading' },
  { label: 'Create a table with 4 topics', done: tableCreated.value, running: false },
  { label: 'Give 12 pages clear titles', done: renamed.value, running: false },
  { label: 'Sort topics and pages A–Z', done: sorted.value, running: false },
])

function stopTyping() {
  if (typingTimer !== undefined) {
    clearInterval(typingTimer)
    typingTimer = undefined
  }
}

function reset() {
  stopTyping()
  phase.value = 'page'
  typedPrompt.value = ''
}

function finishTyping() {
  stopTyping()
  typedPrompt.value = prompt
  phase.value = 'ready'
}

function startTyping() {
  phase.value = 'typing'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishTyping()
    return
  }
  typingTimer = setInterval(() => {
    typedPrompt.value = prompt.slice(0, typedPrompt.value.length + 2)
    if (typedPrompt.value.length === prompt.length)
      finishTyping()
  }, 24)
}

function advance() {
  if (!slideActive.value)
    return
  switch (phase.value) {
    case 'page':
      phase.value = 'agent'
      break
    case 'agent':
      startTyping()
      break
    case 'typing':
      finishTyping()
      break
    case 'ready':
      phase.value = 'reading'
      typedPrompt.value = ''
      break
    case 'reading':
      phase.value = 'table'
      break
    case 'table':
      phase.value = 'renamed'
      break
    case 'renamed':
      phase.value = 'sorted'
      break
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!slideActive.value || event.key !== 'Enter' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return
  // Leave native controls and presenter-note editing alone.
  if ((event.target instanceof HTMLElement && event.target.isContentEditable)
    || (event.target instanceof Element && event.target.closest('button, a, input, textarea, select'))) {
    return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
  advance()
}

function sendFromComposer(event: MouseEvent) {
  if (phase.value === 'ready' && event.target instanceof Element && event.target.closest('button'))
    advance()
}

watch(slideActive, reset)
watch(phase, async () => {
  if (!sent.value)
    return
  await nextTick()
  const messages = agentPanel.value?.querySelector('.chat-window-messages')
  if (messages)
    messages.scrollTop = messages.scrollHeight
})
onMounted(() => window.addEventListener('keydown', onKeydown, true))
onUnmounted(() => {
  stopTyping()
  window.removeEventListener('keydown', onKeydown, true)
})
</script>

<template>
  <div class="notion-workspace chat-ui not-content" :class="{ 'is-active': slideActive }" :data-phase="phase">
    <header class="workspace-topbar">
      <div class="workspace-breadcrumb">
        <span class="i-ph-sidebar-simple size-4" aria-hidden="true" />
        <span>Workspace</span><span class="breadcrumb-divider">/</span>
        <span class="i-ph-files size-4" aria-hidden="true" />
        <span class="breadcrumb-current">Team wiki</span>
      </div>
      <div class="workspace-top-actions">
        <span>Share</span>
        <span class="i-ph-star size-4" aria-hidden="true" />
        <button v-if="!panelOpen" type="button" class="ask-agent-button" @click="advance">
          <span class="i-ph-sparkle size-4" aria-hidden="true" />Ask AI
        </button>
      </div>
    </header>

    <div class="workspace-body" :class="{ 'agent-open': panelOpen }">
      <aside class="workspace-sidebar" aria-label="Workspace navigation">
        <div class="workspace-name">
          <span class="workspace-avatar">A</span>Acme<span class="i-ph-caret-down size-3" aria-hidden="true" />
        </div>
        <div class="sidebar-item">
          <span class="i-ph-magnifying-glass size-4" aria-hidden="true" />Search
        </div>
        <div class="sidebar-item">
          <span class="i-ph-house size-4" aria-hidden="true" />Home
        </div>
        <div class="sidebar-item">
          <span class="i-ph-tray size-4" aria-hidden="true" />Inbox<span class="sidebar-count">3</span>
        </div>
        <div class="sidebar-section">
          Teamspace
        </div>
        <div class="sidebar-item sidebar-selected">
          <span class="i-ph-files size-4" aria-hidden="true" />Team wiki
        </div>
        <div class="sidebar-item">
          <span class="i-ph-calendar-blank size-4" aria-hidden="true" />Meetings
        </div>
        <div class="sidebar-item">
          <span class="i-ph-kanban size-4" aria-hidden="true" />Projects
        </div>
        <div class="sidebar-item sidebar-add">
          <span class="i-ph-plus size-4" aria-hidden="true" />Add a page
        </div>
        <div class="sidebar-bottom">
          <span class="i-ph-trash size-4" aria-hidden="true" />Trash
        </div>
      </aside>

      <main class="document-scroll">
        <div class="workspace-document" :class="{ 'has-database': tableCreated }">
          <span class="i-ph-files page-icon" aria-hidden="true" />
          <div class="document-title">
            <slot name="title" />
          </div>
          <div class="document-description">
            <slot />
          </div>

          <div v-if="!tableCreated" class="page-collection" aria-label="12 unorganized page links">
            <div class="collection-label">
              Pages <span>12</span>
            </div>
            <div class="loose-page-grid">
              <div v-for="page in pages" :key="page.id" class="loose-page" :data-page-id="page.id">
                <span class="i-ph-file-text size-4 page-link-icon" aria-hidden="true" />
                <span class="page-link">{{ page.original }}</span>
                <span class="i-ph-arrow-up-right size-3 page-link-arrow" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div v-else class="wiki-database" aria-label="Pages organized by topic" aria-live="polite">
            <div class="database-toolbar">
              <span class="database-view"><span class="i-ph-table size-4" aria-hidden="true" />All pages</span>
              <span v-if="sorted" class="database-sort"><span class="i-ph-sort-ascending size-3.5" aria-hidden="true" />A–Z</span>
              <span class="database-count">12 pages</span>
            </div>
            <table class="wiki-table">
              <colgroup><col class="topic-column"><col></colgroup>
              <thead>
                <tr>
                  <th scope="col">
                    <span class="property-type">Aa</span>Topic
                  </th>
                  <th scope="col">
                    <span class="i-ph-link size-3.5" aria-hidden="true" />Pages
                  </th>
                </tr>
              </thead>
              <TransitionGroup tag="tbody" name="table-row">
                <tr v-for="row in tableRows" :key="row.id" :data-topic="row.id">
                  <th scope="row">
                    <span :class="row.icon" class="size-4 topic-icon" aria-hidden="true" />{{ row.title }}
                  </th>
                  <td>
                    <TransitionGroup tag="div" name="page-sort" class="related-pages">
                      <div v-for="page in row.pages" :key="page.id" class="related-page" :data-page-id="page.id">
                        <span class="i-ph-file-text size-3.5 page-link-icon" aria-hidden="true" />
                        <span :key="`${page.id}-${renamed}`" class="page-link" :class="{ 'renamed-page': renamed }">{{ renamed ? page.title : page.original }}</span>
                      </div>
                    </TransitionGroup>
                  </td>
                </tr>
              </TransitionGroup>
            </table>
            <div class="database-footer">
              <span class="i-ph-plus size-3.5" aria-hidden="true" />New topic
            </div>
          </div>
        </div>
      </main>

      <div ref="agentPanel" class="agent-panel" :inert="!panelOpen || undefined">
        <ChatWindow v-if="panelOpen" label="Notion AI" class="agent-window">
          <template #actions>
            <button type="button" class="agent-close" aria-label="Close agent" @click="reset">
              <span class="i-ph-x size-4" aria-hidden="true" />
            </button>
          </template>

          <div v-if="!sent" class="agent-welcome">
            <span class="i-ph-sparkle size-8" aria-hidden="true" />
            <strong>What can I help with?</strong>
            <span>Ask about this page, or ask me to change it.</span>
            <div class="agent-context">
              <span class="i-ph-files size-3.5" aria-hidden="true" />Team wiki<span>12 pages</span>
            </div>
          </div>

          <ChatMessage v-if="sent" type="user" :content="prompt" class="agent-user-message" />
          <ChatMessage v-if="sent" type="assistant" content="">
            <div class="agent-response">
              I’ll organize these pages without losing any of the original links.
            </div>
            <ol class="agent-operations" aria-label="Agent actions">
              <li v-for="operation in operations" :key="operation.label" :class="{ 'operation-done': operation.done, 'operation-running': operation.running }">
                <span :class="operation.done ? 'i-ph-check-circle-fill' : operation.running ? 'i-ph-spinner-gap animate-spin' : 'i-ph-circle'" class="size-4" aria-hidden="true" />
                {{ operation.label }}
              </li>
            </ol>
            <div v-if="sorted" class="agent-complete" role="status">
              Done. <strong>12 pages renamed</strong> and organized into <strong>4 topics</strong>, all sorted A–Z. Every original page is still here.
            </div>
          </ChatMessage>

          <template #footer>
            <div class="agent-composer">
              <ChatInput :value="typedPrompt" :show-cursor="phase === 'typing'" :disabled="phase !== 'ready' && phase !== 'typing'" @click="sendFromComposer">
                <template #message>
                  <span v-if="typedPrompt">{{ typedPrompt }}<span v-if="phase === 'typing'" class="chat-cursor">|</span></span>
                  <span v-else class="agent-placeholder">Ask, find, or make anything…</span>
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
:global(#slide-content:has(.notion-workspace.is-active) > .mix-blend-difference) { display: none; }
.notion-workspace { display: flex; flex-direction: column; height: 100%; background: var(--ui-background); color: var(--ui-foreground); font-size: 13px; }
.workspace-topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 43px; padding: 0 16px; border-bottom: 1px solid var(--ui-border); flex-shrink: 0; font-size: 12px; }
.workspace-breadcrumb, .workspace-top-actions { display: flex; align-items: center; gap: 12px; }
.workspace-breadcrumb { color: var(--ui-muted-foreground); }
.breadcrumb-divider { opacity: 0.4; }
.breadcrumb-current { color: var(--ui-highlighted); }
.workspace-top-actions { gap: 16px; }
.ask-agent-button { display: flex; align-items: center; gap: 6px; border: 1px solid var(--ui-border); border-radius: 5px; padding: 4px 8px; font-size: 11px; }
.workspace-body { flex: 1; min-height: 0; display: grid; grid-template-columns: 154px minmax(0, 1fr) 0px; transition: grid-template-columns 320ms ease; overflow: hidden; }
.workspace-body.agent-open { grid-template-columns: 154px minmax(0, 1fr) 310px; }
.workspace-sidebar { position: relative; display: flex; flex-direction: column; background: var(--ui-elevated); border-right: 1px solid var(--ui-border); padding: 16px 9px 12px; font-size: 12px; }
.workspace-name { display: flex; align-items: center; gap: 7px; color: var(--ui-highlighted); font-weight: 600; padding: 0 4px 20px; }
.workspace-name > :last-child { margin-left: auto; }
.workspace-avatar { display: grid; place-items: center; height: 20px; width: 20px; border-radius: 5px; background: var(--ui-accent); font-family: var(--slidev-code-font-family); font-size: 12px; }
.sidebar-item { display: flex; align-items: center; gap: 8px; padding: 7px; border-radius: 5px; color: var(--ui-muted-foreground); }
.sidebar-count { margin-left: auto; font-size: 10px; }
.sidebar-section { color: var(--ui-muted-foreground); font-size: 10px; padding: 25px 7px 8px; }
.sidebar-selected { background: var(--ui-muted); color: var(--ui-highlighted); font-weight: 500; }
.sidebar-add { margin-top: 5px; }
.sidebar-bottom { display: flex; align-items: center; gap: 8px; margin-top: auto; padding: 7px; color: var(--ui-muted-foreground); }
.document-scroll { overflow: auto; min-width: 0; }
.workspace-document { max-width: 740px; margin-inline: auto; padding: 32px 38px 20px; }
.page-icon { display: block; width: 36px; height: 36px; color: var(--ui-highlighted); margin-bottom: 10px; }
.document-title :deep(h2) { color: var(--ui-highlighted); font-size: 34px; font-weight: 750; line-height: 1.2; letter-spacing: -0.04em; margin: 0 0 10px; }
.document-description { color: var(--ui-muted-foreground); font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
.document-description :deep(p) { color: inherit; margin: 0; }
.collection-label { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--ui-highlighted); margin-bottom: 8px; }
.collection-label > span { color: var(--ui-muted-foreground); font-size: 10px; font-weight: 400; }
.loose-page-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 22px; }
.loose-page { display: flex; align-items: center; gap: 7px; min-width: 0; padding: 9px 0; font-size: 13px; }
.page-link { text-decoration: underline; text-decoration-color: var(--ui-accent); text-underline-offset: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.page-link-icon { color: var(--ui-muted-foreground); flex-shrink: 0; }
.page-link-arrow { color: var(--ui-muted-foreground); opacity: 0.6; flex-shrink: 0; }
.agent-open .workspace-document { padding: 24px 24px 16px; }
.agent-open .page-icon { width: 28px; height: 28px; }
.agent-open .document-title :deep(h2) { font-size: 30px; }
.agent-open .document-description { font-size: 12px; margin-bottom: 18px; }
.agent-open .loose-page-grid { column-gap: 12px; }
.agent-open .loose-page { font-size: 11px; padding: 9px 0; gap: 5px; }
.agent-open .page-link-arrow { display: none; }
.agent-open .has-database { padding-top: 20px; }
.has-database .page-icon, .has-database .document-description { display: none; }
.has-database .document-title :deep(h2) { font-size: 28px; margin-bottom: 12px; }
.wiki-database { animation: database-in 320ms ease-out; }
.database-toolbar { display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--ui-border); height: 34px; font-size: 11px; }
.database-view { display: flex; align-items: center; gap: 6px; color: var(--ui-highlighted); height: 100%; border-bottom: 2px solid currentColor; }
.database-sort { display: flex; align-items: center; gap: 4px; color: #4381b5; font-size: 10px; }
.database-count { margin-left: auto; color: var(--ui-muted-foreground); font-size: 10px; }
.wiki-table { table-layout: fixed; border-collapse: collapse; width: 100%; margin: 0; font-size: 11px; }
.topic-column { width: 43%; }
.wiki-table th, .wiki-table td { border-bottom: 1px solid var(--ui-border); text-align: left; vertical-align: middle; }
.wiki-table thead th { height: 30px; color: var(--ui-muted-foreground); font-size: 10px; font-weight: 400; }
.wiki-table thead th > span { display: inline-block; vertical-align: middle; margin-right: 6px; }
.wiki-table th + th, .wiki-table td { border-left: 1px solid var(--ui-border); padding-left: 10px; }
.wiki-table td { padding-block: 0; }
.wiki-table tbody th { color: var(--ui-highlighted); font-weight: 500; line-height: 1.6; padding: 10px 8px 10px 0; }
.topic-icon { display: inline-block; vertical-align: middle; margin-right: 6px; color: var(--ui-muted-foreground); }
.related-pages { display: flex; flex-direction: column; gap: 4px; padding: 6px 0; }
.related-page { display: flex; align-items: center; gap: 5px; min-width: 0; line-height: 1.3; }
.renamed-page { animation: rename-highlight 1100ms ease-out; }
.database-footer { display: flex; align-items: center; gap: 6px; font-size: 10px; color: var(--ui-muted-foreground); padding: 8px 0; }
.agent-panel { min-width: 0; overflow: hidden; }
.agent-window { width: 310px; height: 100%; border: 0; border-left: 1px solid var(--ui-border); border-radius: 0; box-shadow: none; font-size: 12px; }
.agent-window :deep(.chat-window-header) { background: var(--ui-background); padding: 12px 16px; font-size: 12px; }
.agent-window :deep(.chat-window-messages) { padding: 18px 16px; gap: 16px; }
.agent-window :deep(.user-message) { padding: 11px 12px; font-size: 11px; line-height: 1.6; }
.agent-window :deep([data-align='end'] > .chat-message-content) { max-width: 100%; }
.agent-user-message { padding-top: 0; }
.agent-close { display: grid; place-items: center; color: var(--ui-muted-foreground); padding: 2px; border-radius: 3px; }
.agent-welcome { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; margin-top: 35px; }
.agent-welcome > :first-child { color: var(--ui-highlighted); margin-bottom: 6px; }
.agent-welcome > strong { color: var(--ui-highlighted); font-size: 17px; font-weight: 600; letter-spacing: -0.025em; }
.agent-welcome > span:not(:first-child) { color: var(--ui-muted-foreground); font-size: 12px; line-height: 1.6; max-width: 220px; }
.agent-context { display: flex; align-items: center; gap: 5px; border: 1px solid var(--ui-border); border-radius: 5px; padding: 5px 7px; margin-top: 10px; font-size: 10px; }
.agent-context > :last-child { color: var(--ui-muted-foreground); padding-left: 6px; border-left: 1px solid var(--ui-border); margin-left: 3px; }
.agent-response { line-height: 1.7; font-size: 12px; }
.agent-operations { display: flex; flex-direction: column; gap: 9px; font-size: 11px; }
.agent-window :deep(.assistant-content .agent-operations) { padding: 0; margin: 14px 0 0; list-style: none; }
.agent-operations li { display: flex; align-items: center; gap: 7px; margin: 0; color: var(--ui-muted-foreground); }
.agent-operations li > span { flex-shrink: 0; }
.agent-operations .operation-running { color: var(--ui-highlighted); }
.agent-operations .operation-done > span { color: #4a8a68; }
.agent-operations .operation-done { color: var(--ui-foreground); }
.agent-complete { margin-top: 18px; font-size: 12px; line-height: 1.7; color: var(--ui-highlighted); }
.agent-complete strong { font-weight: 600; }
.agent-composer { padding: 12px; }
.agent-composer :deep(.chat-input) { padding: 10px; font-size: 11px; line-height: 1.65; }
.agent-composer :deep(.composer-row) { align-items: flex-end; gap: 6px; }
.agent-placeholder { color: var(--ui-muted-foreground); }
button { cursor: pointer; }
button:disabled { cursor: default; }
button:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 3px; }
.table-row-move, .page-sort-move { transition: transform 650ms cubic-bezier(0.2, 0.7, 0.3, 1); }
@keyframes database-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes rename-highlight { from { background: #e7c56e55; } to { background: transparent; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
</style>
