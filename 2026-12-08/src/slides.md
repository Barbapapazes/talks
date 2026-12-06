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
event: 'Dev With AI Meetup #26'
date: December 8, 2026
ready: false
---

# The future of web navigation:<br>website as a search bar

<!--
Bonjour tout le monde !

Aujourd'hui, on sait demander des choses aux agents. Mais pour qu'un agent agisse sur un site, il faut lui donner accès aux actions de cette application.

WebMCP ouvre une piste pour exposer ces actions dans le navigateur. La Prompt API permet d'explorer une exécution locale du modèle. Que devient la navigation quand on rapproche les deux ?
-->

---
name: A vision
group: Introduction
layout: full
clicks: 1
---

<ImpactReveal :visible="$clicks >= 1">
  <h2 class="m-0 text-[340px] font-bold leading-none tracking-[-0.02em]">Vision</h2>
</ImpactReveal>

<!--
Avant d'aller plus loin, je veux qu'on soit d'accord sur une chose.

[click] Ce que je vais vous présenter, c'est une vision.

Elle n'est pas forcément juste. Elle est même très certainement fausse sur certains points. Si dans trois semaines, trois mois ou trois ans, je suis à côté de la plaque, c'est le jeu quand on essaie de prédire quelque chose.

Mais les briques, prises indépendamment, sont déjà intéressantes. Elles donnent des pistes pour nos produits, nos pratiques et les expériences qu'on construit.
-->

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

<!--
Prenons une documentation moderne. Celle-ci est une maquette, mais vous êtes comme à la maison : une navigation à gauche, un article au centre, un sommaire à droite.

Sauf qu'en bas, il y a cette barre. On peut littéralement poser sa question à la documentation.

[enter] Je pose ma question : comment déployer mon application ?
[enter] Je l'envoie. La barre laisse place à un panneau de conversation sur le côté. L'agent cherche dans l'index, lit les pages pertinentes, puis répond en citant ses sources.

Tout est simulé. Entrée pendant la saisie envoie directement la question ; pendant la réponse, elle permet d'aller au résultat final. Fermer le panneau remet la maquette à zéro.

On ne cherche plus forcément la bonne page, le bon titre, le bon paragraphe. On demande directement ce qu'on veut savoir.

C'est l'un des points de départ de mon article du 6 octobre 2025 : « Website as a search bar ».
-->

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

<!--
Et on peut aller plus loin que répondre à une question.

Ici, on est dans une fausse page Notion. Tout est simulé, sans modèle ni appel réseau. On part de douze liens vers des pages, avec des noms pas très clairs et aucun classement.

À la main, il faudrait ouvrir les pages, comprendre ce qu'elles contiennent, créer une table, choisir les catégories, déplacer les liens, renommer les pages et tout trier. C'est exactement le genre de petite corvée qui mange du temps.

[enter] J'ouvre l'agent sur le côté.
[enter] Je lui demande de transformer ces liens en tableau, de regrouper les pages, de leur donner des titres clairs et de tout trier par ordre alphabétique.
La saisie est automatique. Entrée pendant la saisie permet simplement de la terminer.
[enter] J'envoie la demande. L'agent commence par lire les douze pages.
[enter] Il crée une table avec quatre thèmes, et plusieurs pages dans chaque ligne.
[enter] Il donne un titre clair à chacune des douze pages.
[enter] Il trie les thèmes et les pages de A à Z.

Les douze pages sont toujours là, ce sont les mêmes liens. Mais le résultat, lui, n'a plus rien à voir.

Ce qui change, c'est qu'on ne fait plus chaque manipulation nous-mêmes. On demande qu'elle soit faite. Et pour passer de cette demande à une action, il faut donner des capacités à l'agent.

Fermer le panneau remet la démonstration à zéro. Les flèches restent disponibles pour changer de slide.
-->

---
name: Model Context Protocol
group: The building blocks
layout: center-card
positionClass: w-136
---

<script setup>
import lighthouseImage from './assets/lighthouse-petit-minou.webp'
</script>

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  An open protocol that lets AI applications access <span class="text-sky-700">tools, resources, and prompts</span> exposed by other systems.
</div>

::outside::

<BackgroundImage :img="lighthouseImage" img-class="object-bottom" />

<!--
Le premier outil qu'on a pour donner accès aux capacités d'un système, c'est MCP : Model Context Protocol.

Une application IA peut se connecter à un serveur qui expose des outils, des ressources et des prompts avec une interface commune.

Dans notre exemple, un outil peut permettre de créer une table ou de modifier une page. L'application qui orchestre l'agent fait exécuter les appels autorisés ; le modèle ne modifie pas les données tout seul.

MCP n'impose pas une inférence distante. Le protocole d'accès aux capacités et l'endroit où tourne le modèle sont deux questions différentes.

Référence : https://modelcontextprotocol.io/docs/getting-started/intro
Photo : G. Mannaerts, CC BY-SA 4.0. Voir assets/credits.md.
-->

---
name: WebMCP
group: The building blocks
layout: center-card
positionClass: w-136
---

<script setup>
import lighthouseImage from './assets/lighthouse-kermorvan.webp'
</script>

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API proposal that lets web applications expose <span class="text-sky-700">structured tools to AI agents</span> in the context of a page.
</div>

::outside::

<BackgroundImage :img="lighthouseImage" />

<!--
WebMCP propose de rendre les capacités d'une application web accessibles à des agents dans le navigateur, dans le contexte de la page.

L'application décrit des outils structurés : leur nom, leurs paramètres et ce qu'ils permettent de faire. L'agent n'a pas besoin de deviner toute l'interface à partir de pixels.

MCP expose les capacités d'un système ; WebMCP expose celles d'une application web dans son contexte d'utilisation. Ce n'est pas simplement un serveur MCP déplacé dans un onglet.

C'est encore une proposition expérimentale. Le support, les flags, les permissions et les limites doivent être vérifiés pour l'environnement de la démonstration. Ce n'est pas une promesse de compatibilité avec tous les navigateurs.

Et ça ne décide toujours pas où tourne le modèle.

Référence : https://webmachinelearning.github.io/webmcp/
Photo : Superbass, CC BY-SA 4.0. Voir assets/credits.md.
-->

---
name: Prompt API
group: The building blocks
layout: center-card
positionClass: w-136
---

<script setup>
import lighthouseImage from './assets/lighthouse-kermorvan-path.webp'
</script>

<div class="text-xl font-bold leading-relaxed text-neutral-950">
  A browser API for prompting a built-in language model, with <span class="text-sky-700">inference running on the device</span>.
</div>

::outside::

<BackgroundImage :img="lighthouseImage" />

<!--
L'autre brique, c'est la Prompt API. Elle permet à une application web de soumettre des prompts à un modèle intégré au navigateur, avec une inférence exécutée sur l'appareil.

C'est une autre question que l'accès aux actions. WebMCP peut exposer les capacités ; la Prompt API permet d'explorer l'exécution locale du modèle.

Local ne veut pas dire disponible partout, ni sans préparation : il faut vérifier le navigateur, l'appareil, la disponibilité du modèle et son téléchargement initial. Selon l'environnement et la version, des flags ou d'autres conditions d'accès peuvent être nécessaires.

Le téléchargement initial peut nécessiter le réseau. Une fois le modèle disponible, l'inférence locale ne demande pas d'envoyer chaque prompt à un fournisseur distant.

Les deux briques peuvent être rapprochées, mais elles ne constituent pas à elles seules un agent : il reste à orchestrer les appels et à contrôler les permissions.

Référence : https://developer.chrome.com/docs/ai/prompt-api
Photo : Superbass, CC BY-SA 4.0. Voir assets/credits.md.
-->

---
name: Outro
group: Closing
layout: outro2
feedbackPlaceholder: false
---

<!--
Merci à tous !

Pour continuer à explorer ces sujets et recevoir les prochains contenus, vous pouvez vous abonner à ma newsletter.

TODO: ajouter l'URL de feedback de ce talk lorsqu'elle sera disponible. Ne pas reprendre celle d'un autre événement.
-->
