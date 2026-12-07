---
htmlAttrs:
  lang: en
  dir: ltr
fonts:
  sans: DM Sans
  serif: Noto Serif
  mono: Consolas
themeConfig:
  primary: white
codeCopy: false
transition: fade-out
theme: slidev-theme-personal
addons:
  - slidev-addon-inalia
title: WebMCP and Prompt API
titleTemplate: '%s - Estéban Soubiran'
author: Estéban Soubiran
keywords: webmcp,prompt-api,ai-agents,browser-apis
event: 'Dev With AI'
date: December 8, 2026
ready: false
---

# The future of web navigation:<br>website as a search bar

---
name: Ask the documentation
group: From browsing to asking
layout: full
---

<h2 class="sr-only">Ask the documentation</h2>

<DocumentationMockup>
  <template #title>
    <h3>Introduction</h3>
  </template>
  <p>Build your next web application with Harbor.<br>A familiar foundation, from your first route to production.</p>
</DocumentationMockup>

---
name: Organize a workspace
group: From browsing to asking
layout: full
---

<h2 class="sr-only">From a pile of pages to an organized workspace</h2>

<NotionWorkspace>
  <template #title>
    <h2>Team wiki</h2>
  </template>
  <p>Everything we’ve been collecting.<br>We should probably organize this.</p>
</NotionWorkspace>

---
name: Ask Google, skip the results
group: From browsing to asking
layout: full
---

<h2 class="sr-only">Ask Google, skip the results</h2>

<GoogleSearchDemo />

---
name: A vision
group: Introduction
layout: full
clicks: 1
---

<ImpactReveal :visible="$clicks >= 1">
  <h2 class="m-0 text-[340px] font-bold leading-none tracking-[-0.02em]">Vision</h2>
</ImpactReveal>

---
name: Two ways to interact with the web
group: Humans, agents, and the web
clicks: 1
---

<AgentWebVisions />

---
name: A remote agentic loop
group: Humans, agents, and the web
layout: full
---

<!-- TODO: Diagram of the agentic loop on the website's server, using a server-side MCP and bypassing the website UI entirely. -->

---
name: Reach vs. control
group: Humans, agents, and the web
layout: full
---

<!-- TODO: Illustrate the trade-off between reach and control for agents embedded in the website, in the browser, or running externally. -->

---
name: How agents see the web
group: Humans, agents, and the web
layout: bottom-left-card
positionClass: w-112
clicks: 4
img: ./assets/lighthouse-ile-yeu-unsplash.webp
imgClass: object-bottom
---

<ProgressiveList class="text-neutral-950" :items="[
  { label: 'Screenshots', icon: 'i-ph-image' },
  { label: 'DOM', icon: 'i-ph-code' },
  { label: 'Accessibility tree', icon: 'i-ph-tree-structure' },
]" />

---
name: The HTML
group: Humans, agents, and the web
layout: full
---

<div class="devw-structure-code not-content" role="region" aria-label="Scrollable homepage HTML" tabindex="0" @wheel.stop>

```html
<body class="__className_d8ebd1">
  <div hidden=""></div>
  <div class="font-system bg-pub-bg min-h-screen flex flex-col">
    <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-pub-border">
      <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <a class="flex items-center gap-3" href="/">
          <img
            alt="Logo"
            width="36"
            height="36"
            decoding="async"
            data-nimg="1"
            class="h-9 w-9 rounded-md"
            style="color:transparent"
            src="/Logo.png"
          >
          <span class="text-[2rem] font-bold tracking-tight bg-clip-text text-transparent bg-brand-gradient">Dev With AI</span>
        </a>
        <nav class="hidden md:flex items-center gap-7 text-sm">
          <a class="font-medium transition-colors text-pub-text" href="/">Communauté</a>
          <a class="font-medium transition-colors text-pub-text-secondary hover:text-pub-text" href="/slack">Slack</a>
          <a class="font-medium transition-colors text-pub-text-secondary hover:text-pub-text" href="/meetups">Meetups</a>
          <a class="font-medium transition-colors text-pub-text-secondary hover:text-pub-text" href="/lives">Lives</a>
          <a class="font-medium transition-colors text-pub-text-secondary hover:text-pub-text" href="/conference">Conférence</a>
          <a class="font-medium transition-colors text-pub-text-secondary hover:text-pub-text" href="/formations">Formations</a>
        </nav>
        <div class="hidden md:block">
          <a
            href="https://join.slack.com/t/devwithai/shared_invite/zt-4bel62evm-TZDaovKdjOBIZDTR~w46xA"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-gradient-border inline-block hover:opacity-90 transition-opacity "
          >
            <span class="relative block px-4 py-[6px] rounded-full bg-white text-sm font-semibold text-pub-text text-center">Rejoindre le Slack</span>
          </a>
        </div>
        <div class="md:hidden relative">
          <button
            class="flex flex-col justify-center items-center w-9 h-9 gap-1.5 rounded-lg hover:bg-pub-surface transition-colors"
            aria-label="Menu"
          >
            <span class="block w-5 h-0.5 bg-pub-text transition-transform origin-center "></span>
            <span class="block w-5 h-0.5 bg-pub-text transition-opacity "></span>
            <span class="block w-5 h-0.5 bg-pub-text transition-transform origin-center "></span>
          </button>
        </div>
      </div>
    </header>
    <main class="flex-1">
      <section class="max-w-6xl mx-auto px-6 pt-16 md:pt-24 pb-16">
        <div class="mb-8">
          <div class="flex items-center gap-2">
            <span class="w-8 h-px bg-pub-text"></span>
            <span class="text-xs font-semibold uppercase tracking-[0.25em] text-pub-text">Slack, Meetups, Lives et Conférence</span>
          </div>
        </div>
        <h1 class="text-[clamp(48px,9vw,128px)] font-bold leading-[0.95] tracking-[-0.04em] text-pub-text">
          La communauté
          <br>
          <span class="bg-clip-text text-transparent bg-brand-gradient pr-[0.05em]">des développeurs</span>
          <br>
          à l'ère de l'IA.
        </h1>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 mt-12 items-end">
          <p class="md:col-span-6 md:col-start-7 text-xl text-pub-text-secondary leading-relaxed text-pretty">Slack, meetups en présentiel, lives LinkedIn et conférence annuelle pour les développeuses et les développeurs qui veulent maîtriser l'IA dans leur quotidien.</p>
        </div>
        <div class="flex flex-wrap gap-3 mt-10">
          <a
            href="https://join.slack.com/t/devwithai/shared_invite/zt-4bel62evm-TZDaovKdjOBIZDTR~w46xA"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-pub-text"
          >
            Rejoindre le Slack
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="w-4 h-4"
            >
              <path d="M5 12h14M13 5l7 7-7 7"></path>
            </svg>
          </a>
          <a
            href="#events"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-pub-text border border-pub-text hover:bg-pub-text hover:text-white transition-colors"
          >
            Voir les événements
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="w-4 h-4"
            >
              <path d="M12 5v14M5 13l7 7 7-7"></path>
            </svg>
          </a>
        </div>
      </section>
    </main>
  </div>
</body>
```

</div>

---
name: The accessibility tree
group: Humans, agents, and the web
layout: full
---

<div class="devw-structure-code not-content" role="region" aria-label="Scrollable homepage accessibility tree" tabindex="0" @wheel.stop>

```yaml
- banner:
    - link "Logo Dev With AI":
        - /url: /
        - img "Logo"
        - text: Dev With AI
    - navigation:
        - link "Communauté":
            - /url: /
        - link "Slack":
            - /url: /slack
        - link "Meetups":
            - /url: /meetups
        - link "Lives":
            - /url: /lives
        - link "Conférence":
            - /url: /conference
        - link "Formations":
            - /url: /formations
    - link "Rejoindre le Slack":
        - /url: https://join.slack.com/t/devwithai/shared_invite/zt-4bel62evm-TZDaovKdjOBIZDTR~w46xA
- main:
    - text: Slack, Meetups, Lives et Conférence
    - heading "La communauté des développeurs à l'ère de l'IA." [level=1]
    - paragraph: Slack, meetups en présentiel, lives LinkedIn et conférence annuelle pour les développeuses et les développeurs qui veulent maîtriser l'IA dans leur quotidien.
    - link "Rejoindre le Slack":
        - /url: https://join.slack.com/t/devwithai/shared_invite/zt-4bel62evm-TZDaovKdjOBIZDTR~w46xA
        - text: Rejoindre le Slack
        - img
    - link "Voir les événements":
        - /url: '#events'
        - text: Voir les événements
        - img
```

</div>

---
name: WebMCP
group: The building blocks
layout: bottom-left-card
positionClass: w-136
img: ./assets/lighthouse-mean-ruz-unsplash.webp
---

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API proposal that lets web applications expose <span class="text-sky-700">structured tools to AI agents</span> in the context of a page.
</div>

---
name: 'WebMCP: declarative API'
group: The building blocks
layout: bottom-left-card
positionClass: w-148
img: ./assets/lighthouse-petit-minou-unsplash.webp
---

````md magic-move
```html {*}{lines:true}
<form toolname="propose_talk"
  tooldescription="Propose a Dev With AI meetup talk.">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="title">Talk title</label>
  <input id="title" name="title" required
    minlength="10" maxlength="80"
    toolparamdescription="Talk title, in French.">

  <label for="abstract">Talk description</label>
  <textarea id="abstract" name="abstract" required
    minlength="200" maxlength="500"
    toolparamdescription="Talk abstract, in French."
  ></textarea>

  <!-- Other fields omitted; user reviews and submits. -->
  <button type="submit">Submit my talk</button>
</form>
```
```html {*}{lines:true}
<form toolautosubmit toolname="propose_talk"
  tooldescription="Propose a Dev With AI meetup talk.">
  <!-- Same fields as before. -->
  <button type="submit">Submit my talk</button>
</form>

<script>
  const form = document.querySelector('form')
  form.addEventListener('submit', (event) => {
    event.preventDefault()

    const result = submitTalk(new FormData(form))

    if (event.agentInvoked) {
      event.respondWith(result)
    }
  })
</script>
```
````

---
name: 'WebMCP: imperative API'
group: The building blocks
layout: bottom-left-card
positionClass: w-148
img: ./assets/lighthouse-kermorvan-unsplash.webp
---

````md magic-move
```js {*}{lines:true}
await document.modelContext.registerTool({
  name: 'get_product_details',
  description: 'Get a product’s price, stock and specs.',
  inputSchema: {
    type: 'object',
    properties: {
      productId: { type: 'string' },
    },
    required: ['productId'],
  },
  annotations: { readOnlyHint: true },
  async execute({ productId }) {
    return shop.getProduct(productId)
  },
})
```
```js {*}{lines:true}
  await document.modelContext.registerTool({
  name: 'add_to_cart',
  description: 'Add a product to the current cart.',
  inputSchema: {
    type: 'object',
    properties: {
      productId: { type: 'string' },
      quantity: { type: 'integer', minimum: 1 },
    },
    required: ['productId', 'quantity'],
  },
  async execute({ productId, quantity }) {
    return shop.cart.add(productId, quantity)
  },
})
```
````

---
name: 'WebMCP: enable the experiment'
group: The building blocks
layout: full
---

<h2 class="sr-only">Enable WebMCP in Chrome</h2>

<WebMcpFlags />

<!--
WebMCP is still experimental: enable it before trying the API.
This is a simulation of chrome://flags/#enable-webmcp-testing.
Choose Enabled, then Relaunch. For the live demo, enable the flag in the actual browser too.
-->

---
name: 'WebMCP: live demo'
group: The building blocks
layout: center
---

<!-- TODO: Demo code.soubiran.dev with the WebMCP Model Context Tool Inspector extension. -->

---
name: An in-page agent, a remote loop
group: Bringing the loop into the browser
layout: center
---

<AgenticArchitecture stage="remote-mcp" />

<!--
Our starting point: an agent interface embedded in a website, as in Notion.
This is a simplified architecture, not a diagram of Notion's actual implementation.
The interface is in the page, but the orchestration and tool execution are on the server.
The loop calls a remote model, executes tools through the application's MCP server,
and feeds the results back into the next model call. The page reflects the server-side changes.
-->

---
name: Bring the tools into the browser
group: Bringing the loop into the browser
layout: center
---

<AgenticArchitecture stage="remote-webmcp" />

<!--
Keep the same remote model and server-side orchestration.
Move tool execution into the page: the application exposes its actions through WebMCP.
A browser-side bridge connects the remote loop to these tools and returns their results.
WebMCP is not a network transport and does not provide that bridge or the agent loop itself.
The tools operate in the live page context and can update the same state the user sees.
-->

---
name: Bring the whole loop into the browser
group: Bringing the loop into the browser
layout: center
---

<AgenticArchitecture stage="local-webmcp" />

<!--
Now move the orchestration and inference into the browser too.
The agent loop exchanges messages with the built-in model through the Prompt API,
executes WebMCP tools in the page, and feeds their results into the next model call.
The loop is application code: neither the Prompt API nor WebMCP supplies it automatically.
This is a potential architecture combining two experimental APIs, not a guarantee of support.
Local inference does not mean every action is offline: page tools may still call a backend.
-->

---
name: 'Prompt API: from one-shot to agent loop'
group: The building blocks
layout: bottom-left-card
positionClass: w-148
img: ./assets/lighthouse-biarritz-unsplash.webp
---

<div class="prompt-api-code">

````md magic-move
```js {*}{lines:true}
const session = await LanguageModel.create()

const text = await session.prompt('Suggest a notebook.')
console.log(text)

session.destroy()
```
```js {*}{lines:true}
import { browserAI } from '@browser-ai/core'
import { generateText } from 'ai'

const { text } = await generateText({
  model: browserAI(),
  prompt: 'Suggest a notebook.',
})

console.log(text)
```
```js {*}{lines:true}
import { browserAI } from '@browser-ai/core'
import { isStepCount, ToolLoopAgent } from 'ai'
import { pageTools } from './page-tools'

const agent = new ToolLoopAgent({
  model: browserAI(),
  tools: pageTools,
  stopWhen: isStepCount(5),
})

const { text } = await agent.generate({
  prompt: 'Find a notebook and add two to my cart.',
})

console.log(text)
```
````

</div>

<!--
First, a native Prompt API one-shot: create a session, prompt it, then release it.
Availability checks, user activation, model download UI, and error handling are omitted here.
Next, the community @browser-ai/core provider adapts the same browser model to AI SDK 7.
Finally, ToolLoopAgent runs the model → tool → result loop, capped at five steps.
pageTools is an application module exporting AI SDK tool definitions, with inputSchema and execute.
It adapts or shares the page actions exposed through WebMCP; it is not an automatic WebMCP import.
The provider and agent run client-side. No API key or remote inference is needed.

References:
https://developer.chrome.com/docs/ai/prompt-api
https://www.built-in-ai.dev/docs/ai-sdk-v7/core/usage
https://ai-sdk.dev/docs/agents/overview
-->

---
name: Outro
group: Closing
layout: outro2
customFeedbackUrl: https://api.inalia.app/f/48Olu6
feedbackPlaceholder: false
---


---
name: Prompt API
group: The building blocks
layout: bottom-right-card
positionClass: w-136
img: ./assets/lighthouse-biarritz-unsplash.webp
---

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API for prompting a built-in language model, with <span class="text-sky-700">inference running on the device</span>.
</div>
