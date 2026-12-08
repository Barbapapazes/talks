---
lang: en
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
title: "Website as a search bar: the web learns to act"
info: "What if using the web meant asking for an outcome instead of navigating every step? Explore two complementary approaches: delegating tasks to an agent and working alongside one. From accessible HTML to WebMCP tools and the Prompt API, discover the building blocks for agents that understand and act on web applications, with remote or local inference and explicit safeguards for sensitive actions."
titleTemplate: "%s · Dev With AI Meetup #26 - Estéban Soubiran"
author: Estéban Soubiran
keywords: webmcp,prompt-api,ai-agents,browser-apis,accessibility,local-inference
event: 'Dev With AI Meetup #26'
date: December 8, 2026
name: Website as a search bar
group: From browsing to asking
ready: true
timing: 1.3
---

# Website as a search bar:<br>the web learns to act

<!--
Bonjour à tous ! Je suis trop content d'être avec vous ce soir à Dev With AI. C'est mon premier passage ici en tant que speaker.

Ce soir, on va prendre un petit peu de recul. Le sujet est peut-être un peu moins technique que d'habitude : on va parler du futur de la navigation web.

Cette idée, je l'ai appelée « website as a search bar » dans un article en octobre 2025. On pourrait aussi dire « web as a search bar ». L'idée derrière le nom, c'est qu'on demande de plus en plus au web de faire les choses, plutôt que de les faire nous-mêmes.

On va partir de quelques usages que vous connaissez probablement déjà, puis regarder les briques qui permettent d'aller plus loin.
-->

---
name: Ask the documentation
group: From browsing to asking
ready: true
layout: full
timing: 1.1
---

<h2 class="sr-only">Ask the documentation</h2>

<DocumentationMockup>
  <template #title>
    <h3>Introduction</h3>
  </template>
  <p>Build your next web application with Harbor.<br>A familiar foundation, from your first route to production.</p>
</DocumentationMockup>

<!--
Ça, c'est une documentation. Je sais qu'avec nos agents, on y va peut-être moins souvent, mais moi, j'y vais encore de temps en temps.

Sur les documentations récentes, on trouve de plus en plus une barre dans laquelle on peut poser une question. Parfois en bas de la page, parfois à côté de la recherche classique.

Ici, par exemple : comment est-ce que je déploie mon application ?

L'agent cherche dans la documentation, lit les pages pertinentes, puis me répond. Je pourrais chercher et lire ces pages moi-même, mais je lui demande de le faire.

Ce n'est déjà plus tout à fait une recherche de mots-clés : je formule ce que je veux comprendre.
-->

---
name: Organize a workspace
group: From browsing to asking
ready: true
layout: full
timing: 1.2
---

<h2 class="sr-only">From a pile of pages to an organized workspace</h2>

<NotionWorkspace>
  <template #title>
    <h2>Team wiki</h2>
  </template>
  <p>Everything we’ve been collecting.<br>We should probably organize this.</p>
</NotionWorkspace>

<!--
Quand je travaille, j'utilise aussi Notion. Et comme je crée beaucoup de pages, ça devient très vite le bazar.

Là, je peux demander à un agent : prends toutes ces pages, mets-les dans un tableau, donne-leur un titre clair, puis trie-les par sujet et par ordre alphabétique.

Tout ça, je pourrais le faire moi-même. Lire les pages, créer la table, renommer les éléments, les déplacer. Mais je ne le fais pas : je demande à l'agent de le faire.

Je n'ai pas besoin de cliquer, de scroller et de naviguer dans chaque page. Je décris le résultat attendu, et l'interface change devant moi.

On passe de « je fais les actions » à « je demande qu'on fasse les actions ».
-->

---
name: Ask Google, skip the results
group: From browsing to asking
ready: true
layout: full
timing: 1.7
---

<h2 class="sr-only">Ask Google, skip the results</h2>

<GoogleSearchDemo />

<!--
Et ça va même plus loin. Quand j'allais sur Google il y a quinze ans, il m'arrivait d'aller en page deux ou trois. Ensuite, on a pris l'habitude de s'arrêter à la première page.

Maintenant, si je demande pourquoi les phares ont des séquences de flashs différentes, je peux obtenir directement une réponse générée par l'IA.

Dans ce cas-là, je n'ai même plus besoin de parcourir la liste des résultats. Je pose littéralement ma question et j'ai une réponse. Ça ne dispense évidemment pas de vérifier les sources quand c'est important.

Et ce mouvement ne concerne pas que la recherche. Dans Google Maps, on peut décrire ce qu'on cherche ou le trajet qu'on veut préparer : demain, je dois être à sept heures à Montparnasse, aide-moi à trouver mon itinéraire depuis la maison. On voit aussi arriver des interactions conversationnelles autour des vidéos YouTube.

Le point commun, c'est qu'on exprime une intention plutôt qu'une suite de gestes. Avant de parler de la suite, regardons ce qu'il y a généralement derrière ces interfaces.
-->

---
name: 'MCP: from browsing to asking'
group: From browsing to asking
ready: true
layout: full
timing: 1.7
---

<h2 class="sr-only">Ask a website from ChatGPT</h2>

<ChatGPTDemo />

<!--
Voilà un exemple concret, enregistré dans ChatGPT avec le plugin public de mon site. Les temps morts ont été raccourcis, mais les demandes et les réponses sont réelles.

Je commence par installer le plugin et confirmer la connexion. Il expose les contenus publics de mon site à travers un serveur MCP distant, en lecture seule.

Première demande : retrouve deux articles en anglais sur les agents qui changent notre manière d'utiliser le web. ChatGPT me renvoie les titres, les liens et une idée à retenir pour chacun.

Deuxième demande : retrouve la page de ce talk, avec sa date, son lien et le rapport avec les articles.

Je n'ai pas ouvert mon site, parcouru le blog, puis cherché dans la liste des conférences. J'ai décrit ce que je voulais retrouver. L'assistant utilise les capacités exposées par le site et me présente les résultats.

Ce n'est pas encore WebMCP, ni un modèle local. C'est un assistant externe avec un MCP distant. Mais on voit déjà le changement d'interaction : demander plutôt que naviguer.
-->

---
name: A remote agentic loop
group: From browsing to asking
layout: center
timing: 1.6
---

<AgenticArchitecture stage="remote-mcp" />

<!--
Prenons une architecture simplifiée d'un agent intégré à un site, comme celui qu'on vient de voir dans un espace de travail. Ce n'est pas le schéma interne de Notion ou de Google : c'est un modèle pour raisonner.

Dans le navigateur, j'ai une interface avec laquelle je discute. Mais la boucle agentique tourne sur un serveur.

Cette boucle interroge un modèle distant, exécute des outils, puis renvoie leurs résultats au modèle pour décider de la suite.

Ici, j'ai dessiné un serveur MCP. Ce n'est pas obligatoire : les outils pourraient aussi appeler directement des API ou la logique de l'application. L'important, c'est l'emplacement de la boucle, pas le protocole choisi.

Quand les données changent côté serveur, il faut que l'interface se mette à jour. Ça peut passer par du polling, des WebSockets, des événements SSE, ou une autre stratégie de synchronisation.

Retenez surtout ça : avoir un agent dans la page ne veut pas dire que l'agent tourne dans le navigateur.
-->

---
name: A vision
group: Two ways to use the web
ready: true
layout: full
clicks: 1
timing: 1.4
---

<ImpactReveal :visible="$clicks >= 1">
  <h2 class="m-0 text-[340px] font-bold leading-none tracking-[-0.02em]">Vision</h2>
</ImpactReveal>

<!--
Avec ces exemples, on voit déjà qu'une partie de la navigation se transforme en conversation. Est-ce que demain, on aura encore besoin de toutes ces interfaces ? Est-ce qu'on aura un mélange des deux ?

[click] Ce que je vais vous présenter maintenant, c'est une vision. Pas une prédiction certaine.

Elle est peut-être fausse. Dans trois semaines, trois mois ou trois ans, on pourra peut-être me dire que j'étais complètement à côté de la plaque. Et ce n'est pas grave : c'est le risque quand on essaie de se projeter.

En revanche, les éléments qui m'amènent à cette vision sont intéressants indépendamment les uns des autres. Même si la destination n'est pas exactement celle-là, ils nous donnent des pistes pour nos produits, nos entreprises et nos clients.

Alors, quelles formes pourraient prendre ces interactions ?
-->

---
name: Two ways to interact with the web
group: Two ways to use the web
ready: true
clicks: 1
timing: 1.7
---

<AgentWebVisions />

<!--
Je vois deux grandes familles qui se construisent en parallèle.

La première : un humain demande quelque chose à un agent, et c'est l'agent qui interagit avec le web. Je lui délègue une tâche. Je lui donne une intention et j'attends un résultat, avec les validations nécessaires.

[click] La deuxième : l'humain continue d'utiliser le web, avec un agent sur son épaule. Un compagnon, un copilote qui m'aide en temps réel, dans le contexte où je suis déjà en train de travailler.

C'est le tandem humain-agent. Je reste dans mon application, je vois ce qui se passe, et l'agent peut m'aider à comprendre ou à agir.

Ces deux visions ne s'opposent pas. Elles dépendent de la personne, de la tâche et du niveau de délégation souhaité. Moi-même, j'utilise les deux : parfois je délègue, parfois je veux travailler avec l'agent.

Et surtout, ce sont des modes d'interaction, pas des architectures techniques. Un tandem peut utiliser un modèle distant ; un assistant peut utiliser des outils dans une page.
-->

---
name: Reach vs. control
group: Two ways to use the web
layout: center
timing: 1.9
---

<h2 class="sr-only">Reach vs. control</h2>

<AgentReachControl />

<!--
Il y a un compromis intéressant à regarder : la portée de l'agent et son intégration à l'application.

Un agent intégré à votre site connaît très bien les actions et l'état de cette application. Vous pouvez concevoir une expérience très précise, mais sa portée reste souvent limitée à votre produit.

Un agent dans le navigateur peut accompagner la navigation à travers plusieurs pages ou onglets. Il gagne en portée, mais il faut coordonner des contextes différents.

Un assistant externe peut aller encore plus loin, entre plusieurs applications et services. En contrepartie, il faut lui transmettre le bon contexte et organiser les passages d'un outil à l'autre.

Ce n'est pas un classement universel. Je parle ici de la maîtrise de l'intégration par l'application, pas d'une règle qui dirait qu'un assistant externe retire forcément le contrôle à l'utilisateur.

Le contrôle de l'utilisateur, lui, se construit partout : permissions, aperçu des changements, confirmation avant une action sensible. L'emplacement de l'agent ne remplace pas ces garde-fous.

Ces approches peuvent donc se compléter. La question suivante, c'est : que doit fournir notre site pour être utilisable par ces agents ?
-->

---
name: 'Recap: from browsing to asking'
group: Two ways to use the web
ready: true
layout: recap
clicks: 4
timing: 0.9
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">From browsing to asking</h1>

<RecapList
  :items='[
    {
      title: "Express an intent",
      description: "Ask for an outcome instead of performing every step.",
    },
    {
      title: "Delegate or collaborate",
      description: "An assistant can act for you, or work alongside you.",
    },
    {
      title: "Separate interface from execution",
      description: "An agent in the page can still run its loop on a server.",
    },
  ]'
/>

<!--
[click] Si on fait une première pause, qu'est-ce qu'on a vu ?

[click] D'abord, on exprime de plus en plus une intention. On demande un résultat au lieu d'effectuer nous-mêmes toutes les étapes.

[click] Ensuite, on peut déléguer à un agent ou travailler en tandem avec lui. Les deux sont complémentaires, avec des compromis de portée et d'intégration.

[click] Enfin, l'interface ne nous dit pas où tourne la boucle. Aujourd'hui, elle est souvent distante.

Pour aller plus loin, il faut maintenant donner à l'agent de quoi comprendre le site, puis de quoi agir dessus.
-->

---
name: How agents see the web
group: Giving agents eyes
ready: true
layout: bottom-left-card
positionClass: w-112
clicks: 4
img: ./assets/lighthouse-ile-yeu-unsplash.webp
imgClass: object-bottom
timing: 1.7
---

<ProgressiveList class="text-neutral-950" :items="[
  { label: 'Screenshots', icon: 'i-ph-image' },
  { label: 'DOM', icon: 'i-ph-code' },
  { label: 'Accessibility tree', icon: 'i-ph-tree-structure' },
]" />

<!--
Si on veut un agent en tandem avec nous, il faut lui donner des yeux. Il y a plusieurs représentations possibles du web, et les outils peuvent les combiner.

[click] Première possibilité : une capture d'écran. Elle donne le contexte visuel, mais il faut interpréter l'image et repérer les éléments. Selon le modèle, ça peut être plus lent ou plus coûteux, et un bouton peut être difficile à identifier.

[click] Deuxième possibilité : le DOM. On récupère la structure HTML de la page. Il y a beaucoup d'informations, mais aussi du bruit : des conteneurs, des classes CSS, des détails qui ne servent pas forcément à la tâche.

[click] Troisième possibilité : l'arbre d'accessibilité. On donne à l'agent les rôles, les noms et les états des éléments exposés aux technologies d'assistance.

[click] Ce n'est pas la seule technique utilisée, ni une solution magique. Mais pour des tâches sémantiques, cette représentation est souvent plus compacte et plus directe.

Regardons la différence sur une page que vous connaissez.
-->

---
name: The HTML
group: Giving agents eyes
ready: true
layout: full
timing: 1.4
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

<!--
Ça, c'est le HTML de la page d'accueil de Dev With AI. Je peux scroller dedans pour retrouver les éléments qu'on connaît.

On a les liens de navigation : la communauté, Slack, les meetups, les lives, la conférence, les formations. On a le bouton pour rejoindre le Slack.

Plus bas, on retrouve le H1 : « La communauté des développeurs à l'ère de l'IA. » Puis la présentation de la communauté et les liens vers les événements.

Qu'est-ce que je viens de vous lire ? Les liens, leurs libellés, les titres et leur contenu.

Pour comprendre les actions possibles sur cette page, les classes CSS, les détails de mise en page et les nombreux conteneurs ne sont pas forcément utiles. Ils prennent pourtant de la place dans le contexte.

On voudrait pouvoir conserver le sens sans embarquer tout ce bruit.
-->

---
name: The accessibility tree
group: Giving agents eyes
ready: true
layout: full
timing: 2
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

<!--
Et c'est justement ce que permet cette représentation de l'arbre d'accessibilité.

On retrouve les mêmes liens de navigation. On retrouve le titre principal, avec son niveau un, et les liens pour rejoindre le Slack ou voir les événements.

Mais cette fois, les rôles et les noms sont explicites. L'agent n'a pas besoin de deviner qu'un élément est un lien ou qu'un texte est un titre. On a retiré beaucoup de détails de présentation.

Un HTML sémantique et des noms accessibles corrects servent d'abord aux personnes, notamment à celles qui utilisent des technologies d'assistance. Ce besoin ne dépend pas de l'arrivée des agents.

Ce qui change, c'est que cette qualité aide aussi les agents à comprendre nos interfaces. Ça renforce encore l'intérêt de bien structurer nos pages, sans remplacer un véritable travail d'accessibilité.

Maintenant, notre agent comprend mieux le site. Il peut aussi essayer d'agir en repérant les champs et en les remplissant un par un. Mais ce chemin reste une suite d'étapes à interpréter.

Sur Dev With AI, par exemple, on peut proposer un talk avec un formulaire. Est-ce qu'on pourrait exposer directement cette action, au lieu de demander à l'agent de reconstruire tout le parcours ?
-->

---
name: WebMCP
group: Giving agents actions
ready: true
layout: bottom-left-card
positionClass: w-136
img: ./assets/lighthouse-mean-ruz-unsplash.webp
timing: 1.7
---

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API proposal that lets web applications expose <span class="text-sky-700">structured tools to AI agents</span> in the context of a page.
</div>

<!--
C'est là qu'arrive WebMCP : une proposition d'API du navigateur pour exposer des outils structurés aux agents, dans le contexte d'une page.

« Structured tools to AI agents » : ça ne vous rappelle rien ? C'est aussi l'idée qu'on connaît avec MCP.

Mais attention à l'analogie : ce n'est pas simplement un serveur MCP qui aurait déménagé dans le navigateur. WebMCP expose les capacités de l'application web dans son contexte d'utilisation, avec son état et sa session.

Le site peut annoncer : je sais rechercher des produits, afficher leurs détails, ajouter un article au panier, proposer un talk.

L'agent peut appeler cette action au lieu de deviner quel bouton cliquer et quelle page parcourir. Il doit toujours comprendre la demande et les outils, mais on lui évite de reconstruire le fonctionnement de l'interface.

Ça ne fournit ni modèle, ni boucle agentique, ni transport vers un serveur distant. Ça fournit la surface d'actions de la page.

Il y a deux manières de l'exposer : déclarative et impérative.

Référence :
https://developer.chrome.com/docs/ai/webmcp
-->

---
name: 'WebMCP: declarative API'
group: Giving agents actions
ready: true
layout: bottom-left-card
positionClass: w-148
img: ./assets/lighthouse-petit-minou-unsplash.webp
timing: 2.3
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

    const resultPromise = submitTalk(new FormData(form))

    if (event.agentInvoked) {
      event.respondWith(resultPromise)
    }
  })
</script>
```
````

<!--
La première manière est déclarative : on part d'un formulaire HTML classique.

On ajoute toolname, le nom de l'outil, et tooldescription, sa description. Ici, l'action consiste à proposer un talk à Dev With AI.

Les champs gardent leurs labels, leurs noms et leurs contraintes HTML. Le navigateur peut s'appuyer dessus pour décrire les paramètres de l'outil. toolparamdescription permet d'ajouter une description destinée à l'agent.

Par exemple, pour le titre et l'abstract, on conserve les contraintes de longueur et on précise que le contenu attendu est en français.

Sans toolautosubmit, l'agent remplit le formulaire et l'utilisateur le vérifie puis le soumet. On garde donc un parcours humain.

[click] Avec toolautosubmit, on autorise aussi la soumission par l'agent. C'est un choix à faire selon l'action et ses conséquences, pas un attribut à ajouter systématiquement.

Côté JavaScript, on garde notre gestionnaire submit, notre preventDefault et notre logique métier. Ici, submitTalk représente la fonction asynchrone existante qui envoie le formulaire et renvoie une promesse.

Si la soumission vient de l'agent, event.agentInvoked permet de le savoir. On appelle respondWith avec cette promesse, pendant le traitement de l'événement. Son résultat sera transmis à l'agent.

Ce n'est pas nécessairement une enveloppe MCP avec un tableau content : on suit le format attendu par l'API déclarative. Le point important, c'est de retourner un résultat utile à l'agent, sans réécrire l'application.

Référence :
https://github.com/webmachinelearning/webmcp/blob/main/declarative-api-explainer.md
-->

---
name: 'WebMCP: imperative API'
group: Giving agents actions
ready: true
layout: bottom-left-card
positionClass: w-148
img: ./assets/lighthouse-kermorvan-unsplash.webp
timing: 1.6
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

<!--
La deuxième manière est impérative, avec document.modelContext.registerTool.

Imaginons une marketplace. On expose get_product_details pour récupérer le prix, le stock et les caractéristiques d'un produit.

On décrit les paramètres avec un schéma JSON. Et dans execute, on appelle la logique qui existe déjà dans l'application. Ici, shop.getProduct est un exemple de service métier.

L'annotation readOnlyHint indique que l'outil est prévu pour lire des informations. C'est une indication pour l'agent, pas un mécanisme d'autorisation.

[click] Ensuite, on peut exposer add_to_cart, avec un identifiant produit et une quantité.

Là encore, execute appelle la logique du panier. Le site et l'agent utilisent les mêmes capacités, dans la session de l'utilisateur.

C'est ça que je trouve intéressant : on ne réinvente pas le métier. On enveloppe des actions existantes et on les rend explicites pour l'agent.

Les contrôles d'autorisation et la validation restent nécessaires côté application et côté serveur. Un schéma ou une annotation ne remplace pas la sécurité.

Référence :
https://webmachinelearning.github.io/webmcp/
-->

---
name: 'WebMCP: enable the experiment'
group: Giving agents actions
ready: true
layout: full
timing: 1.6
---

<h2 class="sr-only">Enable WebMCP in Chrome</h2>

<BrowserFlags />

<!--
Tout ça est intéressant, mais le support reste expérimental.

Pour tester localement dans Chrome, on va dans chrome://flags/#enable-webmcp-testing, on choisit Enabled, puis on relance le navigateur. Ce que vous voyez ici est une simulation : il faut aussi le faire dans le vrai navigateur pour la démo.

Il ne faut pas en conclure que tout est inutilisable hors de notre machine. Chrome propose aussi un origin trial pour WebMCP, et certains clients savent déjà exploiter les outils.

La documentation OpenAI décrit leur utilisation par des agents dans les environnements compatibles. Cloudflare Browser Run permet aussi de les tester avec Chrome Lab ou son backend Kitesurf, notamment via CDP et Chrome DevTools MCP.

Mais ce n'est pas encore une fonctionnalité universelle qu'on peut supposer présente chez tous les visiteurs. On l'ajoute en amélioration progressive, on conserve le parcours humain, et on détecte la disponibilité.

Autrement dit, on peut se préparer et expérimenter sans prétendre que le déploiement est déjà généralisé.

Références :
https://developer.chrome.com/docs/ai/webmcp
https://learn.chatgpt.com/docs/webmcp
https://developers.cloudflare.com/browser-run/features/webmcp/
-->

---
name: 'WebMCP: browser agent demo'
group: Giving agents actions
ready: true
layout: full
timing: 1.4
---

<script setup>
import webMcpDemoVideo from './assets/webmcp-demo.mp4'
import webMcpDemoPoster from './assets/webmcp-demo-poster.webp'
</script>

<h2 class="sr-only">A browser agent using WebMCP</h2>

<SlidevVideo
  autoplay
  autoreset="slide"
  controls
  muted
  playsinline
  :poster="webMcpDemoPoster"
  class="h-full w-full bg-black object-contain"
>
  <source :src="webMcpDemoVideo" type="video/mp4">
</SlidevVideo>

<!--
Voilà une première démonstration enregistrée sur code.soubiran.dev, dans le navigateur intégré à l'application ChatGPT. Les temps d'attente et de préparation ont été raccourcis au montage.

Je commence par demander à l'agent de découvrir les outils WebMCP de la page, sans rien modifier. Il trouve set_code, set_code_options et capture_code.

Ensuite, je lui demande de remplacer le code, de choisir TypeScript, de passer le dégradé en bleu et d'ajouter un titre. Regardez : la page change à droite, sans que je manipule ses contrôles.

Enfin, l'agent appelle capture_code pour déclencher le téléchargement du PNG. Il utilise les actions exposées par la page, pas une reconstruction du parcours à coups de clics.

Ici, c'est bien l'assistant externe qui pilote la page. Ce n'est pas encore la démonstration du modèle local : on verra cette autre architecture après la Prompt API.
-->

---
name: 'Recap: give agents eyes and actions'
group: Giving agents actions
ready: true
layout: recap
clicks: 4
timing: 1.9
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">Give agents eyes — and actions</h1>

<RecapList
  :items='[
    {
      title: "Make the page understandable",
      description: "Semantic HTML and accessibility help people and agents.",
    },
    {
      title: "Expose application actions",
      description: "WebMCP tools reuse your forms and business logic.",
    },
    {
      title: "Keep humans in the loop",
      description: "Preserve the UI and confirm sensitive actions.",
    },
  ]'
/>

<!--
[click] On a vu pas mal de choses, donc prenons une deuxième pause.

[click] D'abord, on rend la page compréhensible. Le HTML sémantique et l'accessibilité sont utiles aux personnes et aux agents.

[click] Ensuite, on expose des actions avec WebMCP. L'agent n'a plus systématiquement besoin de reconstruire une suite de clics pour utiliser le site. On réutilise les formulaires et la logique métier.

[click] Enfin, on garde l'humain dans la boucle. L'interface reste utilisable, les changements restent visibles, et les actions sensibles demandent une validation adaptée.

Vous vous dites peut-être : à qui ça sert si j'ai déjà un MCP ? Notamment aux visiteurs qui arrivent sur votre site sans avoir configuré votre MCP. Un client compatible peut découvrir les actions dans la page qu'il consulte.

On peut aussi construire une passerelle qui réexpose certaines capacités d'un MCP à travers des outils WebMCP. Ce n'est pas automatique ni fourni par le protocole : il faut une intégration adaptée.

Et tout ça sert aussi bien l'assistant à qui on délègue que le compagnon avec lequel on travaille en tandem. Il reste maintenant une question : où fait-on tourner la boucle ?
-->

---
name: Bring the tools into the browser
group: Bringing the loop into the browser
layout: center
timing: 1.8
---

<AgenticArchitecture stage="remote-webmcp" />

<!--
Au début, on avait une boucle distante avec des outils côté serveur. Avec ce qu'on vient de voir, on peut déjà déplacer les actions dans la page.

L'interface discute toujours avec une boucle sur le serveur et un modèle distant. Mais les outils s'exécutent dans le navigateur, avec WebMCP, dans le contexte vivant de l'application.

Il faut une passerelle pour transporter les appels et les résultats entre la boucle distante et le navigateur. WebMCP ne fournit pas cette connexion réseau. C'est le rôle de l'application ou d'une intégration.

Les outils peuvent mettre à jour le même état que celui que l'utilisateur voit.

Ça fonctionne, mais il reste la question qu'on a déjà évoquée lors d'un précédent Dev With AI : qui paie la facture ?

À chaque tour de boucle, il peut y avoir une inférence distante. Selon le produit, c'est vous, votre fournisseur ou l'utilisateur qui la paie.

Il y a aussi la confidentialité des données envoyées, la latence et la dépendance à la connexion. Ce n'est pas une raison de bannir le distant, mais ça donne envie d'explorer une autre possibilité.
-->

---
name: Prompt API
group: Bringing the loop into the browser
ready: true
layout: bottom-right-card
positionClass: w-136
img: ./assets/lighthouse-cordouan-commons.webp
timing: 1.9
---

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API for prompting a built-in language model, with <span class="text-sky-700">inference running on the device</span>.
</div>

<!--
Cette autre possibilité, c'est de faire l'inférence directement sur l'appareil.

La Prompt API permet d'envoyer des requêtes à un modèle intégré au navigateur. Le navigateur gère le modèle et son téléchargement ; l'application utilise une API JavaScript.

Si vous étiez là lors de la présentation sur Gemini Nano et ML Kit dans Android, vous retrouvez une idée proche : rapprocher l'inférence de l'utilisateur. Ici, on explore ce principe dans Chrome.

La documentation Chrome décrit Gemini Nano pour la Prompt API. Chromium propose aussi une expérimentation Gemma 4 pour les API d'IA intégrées.

Je ne vais pas vous promettre un modèle précis à partir de l'âge de votre machine : ça dépend de la version de Chrome, de la plateforme, du matériel, des fonctionnalités activées et du déploiement du modèle. Une machine non compatible peut simplement ne pas avoir accès à l'API.

L'inférence locale garde les entrées du modèle sur l'appareil et évite un appel à un fournisseur distant pour chaque génération. En revanche, il faut un téléchargement initial et les performances d'un petit modèle ne sont pas celles d'un gros modèle distant.

Références :
https://developer.chrome.com/docs/ai/prompt-api
https://developer.chrome.com/docs/ai/get-started
https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/flag_descriptions.h
-->

---
name: Bring the whole loop into the browser
group: Bringing the loop into the browser
layout: center
timing: 1.6
---

<AgenticArchitecture stage="local-webmcp" />

<!--
Maintenant, on peut déplacer non seulement les outils, mais aussi l'orchestration et l'inférence dans le navigateur.

L'utilisateur donne une intention. Notre boucle envoie des messages au modèle local à travers la Prompt API, appelle les outils de la page et remet les résultats dans le contexte du modèle.

On obtient une architecture possible pour notre tandem : un agent local capable d'interagir avec le site qu'on utilise.

Mais la boucle reste du code applicatif. Ni la Prompt API ni WebMCP ne fabriquent automatiquement cet agent pour nous.

Et « local » ne signifie pas que tout le produit fonctionne hors ligne. Le modèle peut générer sans connexion une fois téléchargé, mais un outil qui charge un produit ou enregistre un panier peut toujours appeler un backend.

Ce qu'on déplace ici, c'est l'inférence et l'orchestration. On peut donc éviter une facture d'inférence distante à chaque interaction, sans prétendre que l'application n'a plus aucun coût.

Voyons comment activer le support expérimental utile à cette exploration.
-->

---
name: 'Prompt API: enable tool use'
group: Bringing the loop into the browser
ready: true
layout: full
timing: 2.1
---

<h2 class="sr-only">Enable Prompt API tool use in Chrome</h2>

<BrowserFlags experiment="prompt-api" />

<!--
Même principe que pour la page de flags WebMCP : ici, on active Prompt API Tool Use, à l'adresse chrome://flags/#prompt-api-tool-use, puis on relance Chrome.

Il y a une nuance importante : la Prompt API texte de base est disponible sur le web à partir de Chrome 148, sur les appareils compatibles. Ce sont notamment ses extensions expérimentales, comme le tool calling natif, qui restent derrière des flags.

Le nom et la description affichés ici viennent de Chromium : ce flag étend la Prompt API avec des capacités d'appel de fonctions. La configuration actuelle active aussi le backend de conversation et le modèle v4 associés.

Il existe également chrome://flags/#gemma4-for-built-in-ai pour expérimenter Gemma 4 avec les API d'IA intégrées. Les flags et modèles peuvent changer selon le canal et la version de Chrome.

Activer un flag ne garantit pas que le modèle est prêt. Il faut détecter LanguageModel, vérifier LanguageModel.availability(), prévoir le téléchargement avec une interaction utilisateur et gérer les cas indisponibles.

Pour le code très court qui suit, ces étapes de préparation et de gestion d'erreur seront omises. Et un adaptateur peut implémenter son propre mécanisme de tool calling : il faut suivre les exigences de la version du provider qu'on utilise.

Références :
https://developer.chrome.com/docs/ai/prompt-api
https://developer.chrome.com/docs/ai/webmcp
https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/flag_descriptions.h
https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/about_flags.cc
-->

---
name: 'Prompt API: from one-shot to agent loop'
group: Bringing the loop into the browser
ready: true
layout: bottom-right-card
positionClass: w-148
img: ./assets/lighthouse-biarritz-unsplash.webp
timing: 2.5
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
Une fois le modèle disponible, on commence avec un nouvel objet : LanguageModel.

On crée une session, on lui envoie un prompt et on récupère du texte. C'est l'équivalent d'un appel d'inférence simple, sauf qu'il se passe sur notre machine. Quand on a terminé, on libère la session.

Ici, les tests de disponibilité, l'interface de téléchargement, l'activation utilisateur et la gestion des erreurs sont volontairement omis.

[click] On peut aussi utiliser l'AI SDK de Vercel. Le provider communautaire @browser-ai/core adapte le modèle du navigateur au SDK. On utilise browserAI() comme modèle, puis generateText comme avec un provider distant.

La syntaxe change peu, mais l'inférence reste locale.

[click] Et puisqu'on a un modèle et des outils, rien ne nous interdit d'ajouter une boucle agentique.

ToolLoopAgent gère les échanges modèle, appel d'outil, résultat, puis nouvel appel au modèle. Ici, on limite la boucle à cinq étapes.

Attention à pageTools : c'est un module de notre application qui exporte des outils au format AI SDK, avec inputSchema et execute. Il partage ou adapte les actions exposées avec WebMCP ; cet import n'est pas une découverte automatique des outils du navigateur.

En quelques lignes, on décrit donc un agent qui tourne côté client et qui peut utiliser les actions de la page. Il n'y a pas de clé d'API d'inférence distante à fournir pour ce modèle local.

Ça ne transforme pas un petit modèle en modèle omniscient. Mais pour des actions bien délimitées, ça ouvre des possibilités très intéressantes.

Références :
https://developer.chrome.com/docs/ai/prompt-api
https://www.built-in-ai.dev/docs/ai-sdk-v7/core/usage
https://ai-sdk.dev/docs/agents/overview
-->

---
name: 'Prompt API: local agent demo'
group: Bringing the loop into the browser
ready: true
layout: full
timing: 1.5
---

<script setup>
import demoVideo from './assets/prompt-api-demo.mp4'
import demoPoster from './assets/prompt-api-demo-poster.webp'
</script>

<h2 class="sr-only">A local agent in the browser</h2>

<SlidevVideo
  autoplay
  autoreset="slide"
  controls
  muted
  playsinline
  :poster="demoPoster"
  class="h-full w-full bg-black object-contain"
>
  <source :src="demoVideo" type="video/mp4">
</SlidevVideo>

<!--
Voilà une version concrète de cette idée sur code.soubiran.dev, dans une vidéo enregistrée.

À gauche, l'outil de mise en forme d'un extrait de code ; à droite, l'assistant local. Il peut modifier le code avec set_code, changer la présentation avec set_code_options, puis déclencher le téléchargement de l'image avec capture_code.

Regardez le lien entre la demande, l'outil appelé et le résultat dans l'interface. L'agent réutilise les actions que je pourrais effectuer moi-même avec les contrôles du site.

Vous remarquerez aussi que les demandes sont très encadrées : je lui donne les noms des outils et je lui demande de s'arrêter après l'action. Un petit modèle local a des limites ; il faut concevoir les outils et les consignes en conséquence.

Ce n'est pas la promesse d'un assistant universel disponible sur toutes les machines. Mais on a bien les briques d'un tandem, sans envoyer ces générations à un fournisseur d'inférence distant.
-->

---
name: Final recap
group: Closing
ready: true
layout: recap
clicks: 4
timing: 2
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to keep in mind</h1>

<RecapList
  :items='[
    {
      title: "The web is learning to act",
      description: "Delegation and human–agent collaboration can coexist.",
    },
    {
      title: "Expose meaning and capabilities",
      description: "Accessible pages and WebMCP tools complement the human UI.",
    },
    {
      title: "Choose where the loop runs",
      description: "Remote or local inference: combine the building blocks for your use case.",
    },
  ]'
/>

<!--
[click] On en a fait du chemin. Qu'est-ce qu'on garde en tête ?

[click] Premièrement, on passe progressivement de « je navigue pour faire » à « je demande qu'on fasse ». Ça ne veut pas dire que toutes les interfaces vont disparaître. La délégation et le tandem humain-agent peuvent coexister.

[click] Deuxièmement, on peut préparer nos applications : du sens avec un HTML accessible, et des capacités explicites avec WebMCP. On réutilise le métier existant et on garde une interface pensée pour les humains, avec des validations pour les actions sensibles.

[click] Troisièmement, l'emplacement de la boucle est un choix. MCP côté serveur, outils WebMCP dans la page, modèle distant, modèle local : on peut combiner les briques selon les besoins de portée, de qualité, de confidentialité, de coût et de compatibilité.

La Prompt API nous permet d'explorer l'inférence locale. WebMCP nous permet d'exposer les actions du site. Les réunir donne une piste pour ce compagnon qui travaille avec nous dans le navigateur.

C'est une vision, pas une certitude. Mais même si le web de demain ne prend pas exactement cette forme, on peut déjà expérimenter ces briques et réfléchir à ce qu'elles changent pour nos produits.

Références :
https://beta.soubiran.dev/posts/ai-agents-will-deeply-transform-our-experience-with-the-web
https://beta.soubiran.dev/posts/from-browsing-to-asking-the-web-learns-to-take-action
-->

---
name: Outro
group: Closing
ready: true
layout: outro
customFeedbackUrl: https://api.inalia.app/f/48Olu6
feedbackPlaceholder: false
timing: 0.5
---



<!--
Merci beaucoup ! J'espère que ça vous donne envie d'expérimenter, de rendre vos sites plus compréhensibles et d'explorer les actions qu'on pourrait déléguer à un agent.

Je suis curieux de savoir comment vous voyez cette évolution, et ce que vous avez déjà essayé dans vos produits. Est-ce que vous avez des questions ?
-->
