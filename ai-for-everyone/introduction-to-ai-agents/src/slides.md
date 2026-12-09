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
  primary: "#6C1EB9"
codeCopy: false
transition: fade-out
theme: slidev-theme-personal
title: "How AI agents work"
info: "Understand how an agent works, how its runtime controls tools and execution, and how different configurations change what the same model can do."
titleTemplate: "%s · AI for Everyone - Estéban Soubiran"
author: Estéban Soubiran
keywords: ai,llm,agents,tool-calling,permissions
event: AI for Everyone
name: How AI agents work
group: Introduction
ready: true
status: must be done once and recorded to improve the notes
timing: 0.5
---

# How AI agents work

<!--
Bonjour tout le monde ! J'espère que vous allez bien.

Dans LLM Fundamentals, l'épisode précédent, on a vu comment un modèle génère des tokens pour répondre, raisonner ou demander l'appel à un outil.

Aujourd'hui, comment passe-t-on de cette demande à un système capable d'enchaîner des actions pour atteindre un objectif ? C'est ce qu'on va regarder ensemble.
-->

---
name: What is an AI agent?
group: Introduction
layout: center-card
img: https://images.unsplash.com/photo-1565638469233-8347def1fa4b?q=80&w=3540&auto=format&fit=crop
positionClass: w-160
ready: true
timing: 0.4
---

<div class="text-xl font-bold">
  An AI agent uses a model to choose actions <span class="text-primary">toward a goal</span>.<br /><br />
  It acts through tools, observes the results, and decides what to do next.
</div>

<!--
Un agent utilise un modèle pour choisir des actions et atteindre un objectif. Le point clé, ici, c'est cette idée d'objectif.

Il observe les résultats intermédiaires et décide de la suite, sans qu'on ait à lui dire précisément quelles étapes suivre.

Son autonomie dépend des outils qu'on lui donne, des permissions qu'on lui accorde et de l'environnement dans lequel il travaille.
-->

---
name: From tokens to actions
group: Understand
ready: true
timing: 1.3
clicks: 2
---

<TokenCapabilities reveal-together loop />

<!--
[click] On retrouve les capacités du LLM qu'on a vues dans l'épisode précédent : répondre avec du texte, raisonner ou demander l'appel à un outil pour résoudre un problème plus complexe.

[click] Ce qui est intéressant, c'est qu'on peut faire boucler cette génération. Le résultat d'un outil rejoint le contexte et permet au modèle de choisir à nouveau : répondre, raisonner ou demander un autre outil.

Il peut ainsi lire du code, demander une correction, puis faire lancer les tests. Une réponse finale peut arrêter la boucle.

Ce qui compte, c'est que le modèle choisit la prochaine action à partir des informations disponibles dans son contexte, notamment les résultats des actions précédentes. Il ne suit pas simplement une liste d'étapes qu'on aurait entièrement fixée à l'avance, comme dans un workflow.

Mais qui exécute ces demandes ? Qui rappelle le modèle pour le faire boucler ? Est-ce que c'est le modèle lui-même ?
-->

---
name: The model and its harness
group: Understand
ready: true
timing: 1.9
clicks: 8
---

<AgentHarness />

<!--
Non. Pour comprendre qui fait quoi, il faut regarder de plus près ce qui compose [click] un agent.

Pour faire un agent, on a besoin [click] d'un modèle. [click] Peu importe le fournisseur : Anthropic, Google, DeepSeek, Mistral, NVIDIA ou OpenAI, par exemple. On a besoin d'un modèle capable de générer les prochains tokens.

On a aussi besoin [click] d'un harness. C'est cet ensemble, modèle et harness, qui forme l'agent.

Dans le harness, on retrouve plusieurs responsabilités.

[click] D'abord, la boucle agentique. C'est elle qui permet de rappeler le modèle après une action pour qu'il puisse choisir la suite. On y trouve aussi la préparation du contexte, avec le prompt système, les instructions d'un fichier AGENTS.md, les skills et les outils disponibles.

[click] Ensuite, le harness prend en charge les appels d'outils demandés par le modèle. Les outils s'exécutent dans un environnement extérieur à l'agent, comme votre machine. Le harness gère aussi les permissions pour contrôler ce que le modèle a le droit de demander. On peut choisir d'autoriser largement les actions sans confirmation humaine, mais ce sont bien ces réglages qui déterminent les accès.

[click] On peut aussi avoir un état persistant et de la mémoire, entre les demandes ou entre les agents, pour conserver des informations ou leur permettre de communiquer.

Enfin, on retrouve le contrôle de l'exécution, avec les logs et les limites. C'est là, par exemple, qu'on va gérer la compaction lorsque le contexte devient trop grand. On reviendra sur cette question dans un autre épisode.

[click] Côté harness, on retrouve notamment Claude Code, OpenCode, Codex ou Pi. Ce qui les différencie, c'est en partie la manière dont ils abordent ces six responsabilités.
-->

---
name: A brain and hands
group: Understand
layout: center-y
ready: true
timing: 0.6
---

<BrainAndHands />

<!--
Pour retenir cette séparation, imaginez un cerveau et des mains.

Le cerveau, ici, c'est le modèle et le harness. Le modèle choisit la suite, et le harness organise la boucle qui lui permet de continuer à planifier et à agir.

De l'autre côté, les mains, ce sont les outils et leur environnement d'exécution. Ce sont eux qui permettent de lire, de modifier ou de tester, avec un runtime qui peut limiter leurs actions.

On a besoin des deux pour qu'un agent puisse agir. Cette distinction est importante, parce que le cerveau et les mains ne sont pas obligés de tourner au même endroit. On reviendra là-dessus dans un autre chapitre.

Pour l'instant, regardons concrètement leurs échanges.
-->

---
name: Decide, act, observe
group: Understand
ready: true
timing: 1.7
clicks: 13
---

<AgentLoop :step="$clicks" />

<!--
Maintenant, on va suivre un cas concret pour voir tout ce qui se passe dans un agent, y compris ce qu'on ne vous montre pas forcément. L'objectif est de corriger un bug. Cette trace est fictive, y compris les résumés de raisonnement affichés.

La première étape, c'est la préparation du contexte. Le harness rassemble les instructions, les outils disponibles et, éventuellement, l'historique de ce que l'agent a déjà fait. En dessous, on voit ce qui entre dans le contexte du modèle.

[click] L'utilisateur envoie son message : il veut trouver un bug dans le projet et le corriger. Le harness ajoute cette demande au contexte et appelle le modèle.

[click] Le modèle commence par décider qu'il serait utile d'inspecter la manière dont le panier est calculé.

[click] Il demande donc l'appel à un outil, ici read_file sur cart.ts. À ce stade, il a seulement demandé la lecture. Le fichier n'a pas encore été lu.

[click] Le harness vérifie les arguments et les permissions. Est-ce que cette lecture est autorisée ?

[click] Il fait ensuite exécuter l'outil dans l'environnement prévu, avec les limites imposées par le runtime.

[click] L'outil retourne le code : return total - discount * 2. Ce résultat est remis dans le contexte, puis le harness rappelle le modèle avec cet historique mis à jour.

[click] Le modèle reprend à partir de ces informations. Il voit que la remise est soustraite deux fois et identifie la correction.

[click] Il demande à modifier le fichier pour ne soustraire la remise qu'une seule fois.

[click] Le harness vérifie qu'il peut éditer le fichier, fait appliquer la modification et ajoute le résultat au contexte.

[click] Le modèle reprend et décide qu'il faut maintenant vérifier la correction.

[click] Il demande donc à faire tourner les tests.

[click] Le harness fait exécuter les tests et remet leur résultat dans le contexte. Ici, les douze tests passent.

[click] Le modèle répond que la correction est terminée, et le harness arrête cette exécution.

Vous voyez que l'utilisateur a simplement demandé de corriger un bug. L'agent est allé lire le fichier, le modifier et faire tourner les tests sans qu'on lui dicte ces étapes.

Sur les quatorze étapes affichées, seules certaines correspondent au travail du LLM. À chaque appel, il repart du contexte qu'on lui fournit. Quand il demande un outil, le harness prend le relais, puis lui rend la main avec le résultat pour qu'il puisse continuer à résoudre le problème.
-->

---
name: Four ways to run an agent
group: Configure
ready: true
timing: 1.7
clicks: 5
---

<HarnessLoadout :step="$clicks" />

<!--
La question qu'on peut se poser maintenant, c'est la manière dont on veut travailler avec ces agents. On ne veut pas toujours rester derrière sa machine à regarder ce qu'ils font ou à attendre leur réponse.

Il existe plusieurs configurations, y compris avec un même modèle et un même harness. Le point important, c'est que ces quatre configurations ne sont pas mutuellement exclusives. On peut avoir un agent de code dans un chat, ou un agent en arrière-plan dont on consulte ensuite la conversation.

[click] En conversationnel, c'est le fonctionnement le plus familier, comme dans ChatGPT ou Claude. On échange avec le modèle et on le guide vers ce qu'on veut obtenir. Il peut aussi avoir quelques outils à sa disposition.

[click] Pour le code, on lui donne accès à des fichiers, à des outils d'édition, à un terminal et à des tests. Il faut donc cadrer ces accès. On lui confie un objectif plus ou moins précis, puis il peut prendre plusieurs tours pour l'atteindre. C'est ce qu'on appelle souvent du long-horizon planning.

[click] En arrière-plan, on a plutôt une file de tâches à effectuer. Un agent prend une tâche, travaille dessus, puis on peut lui en confier une autre. Ce sont des tâches asynchrones : on n'a pas besoin de rester devant la conversation, et une notification peut nous prévenir à la fin.

[click] En multi-agent, plusieurs agents ont chacun leur contexte et leurs permissions. On peut avoir un coordinateur, aussi appelé orchestrateur, qui délègue du travail à d'autres agents et rassemble leurs résultats. On peut aussi avoir des handoffs : un agent passe la main à un autre, en lui transmettant les informations nécessaires.

[click] Un agent peut donc combiner tout ça.

Je vous propose de regarder quelques situations concrètes pour voir comment ces configurations se traduisent dans l'interface et dans le fonctionnement de l'agent.
-->

---
name: Without repository tools
group: Demo
layout: full
ready: true
timing: 0.5
clicks: 2
---

<AgentDemo mode="conversation" :step="$clicks" />

<!--
Ici, on est en mode chat. On demande à notre agent de trouver un bug dans le projet et de le corriger. Mais il n'a accès ni au code source ni au système de fichiers.

[click] Il nous demande donc de lui fournir le code et les tests.

[click] Il n'a rien lu et il n'a rien modifié. C'est ce qui se passe dans un chat sans connexion au projet : il lui manque les outils pour agir, pas forcément les capacités pour comprendre le problème.

Alors, ajoutons-lui ces outils.
-->

---
name: Read, edit, test, repeat
group: Demo
layout: full
ready: true
timing: 1.5
clicks: 10
---

<AgentDemo mode="repository" :step="$clicks" />

<!--
On garde le même modèle et le même objectif. On lui ajoute la possibilité de lire les fichiers, de les modifier et de faire tourner les tests.

Ici, les actions sont autorisées sans confirmation humaine. On laisse l'agent travailler, dans les limites des permissions configurées.

À gauche, vous avez la conversation. À droite, le projet avec le fichier, les tests et les dernières traces d'exécution.

[click] Le modèle demande à lire les fichiers.

[click] L'outil retourne le code et les tests, qui rejoignent le contexte. On peut voir le résultat en ouvrant le détail de l'appel. La remise est déduite deux fois, et les tests indiquent aussi que le total doit rester positif ou nul.

[click] Le modèle demande une première correction.

[click] Le harness la fait appliquer. On voit que la deuxième déduction de la remise a disparu.

[click] Le modèle demande ensuite à faire tourner les tests.

[click] Un test échoue. Avec un panier à vingt euros et une remise de trente euros, le calcul donne moins dix, alors qu'on attend zéro.

[Laisser l'échec visible.]

[click] À partir de ce résultat, le modèle demande une nouvelle modification pour empêcher le total de descendre sous zéro.

[click] Le harness applique la correction. Le résultat de test encore affiché est celui de la version précédente.

[click] Le modèle demande donc à relancer les tests.

[click] Cette fois, les deux tests passent. La correction est prête à être relue.

On voit bien que les résultats précédents permettent à l'agent de s'adapter et de choisir les actions suivantes.

Alors, est-ce qu'on était en mode chat ou en mode coding ? Les deux, finalement. On est toujours dans une conversation, mais avec des outils qui permettent de travailler sur le code. L'interface de chat n'empêche pas d'avoir un coding agent.
-->

---
name: Keep working in the background
group: Demo
layout: full
ready: true
timing: 1.2
clicks: 4
---

<AgentDemo mode="background" :step="$clicks" />

<!--
On passe maintenant à un agent en arrière-plan. On repart du même bug et on lui donne la même demande : trouver le bug dans le projet et le corriger. La tâche entre dans une file d'attente.

[click] L'agent démarre. Il va lire les fichiers, les modifier et faire tourner les tests, comme dans l'exemple précédent.

[click] De mon côté, je peux quitter la conversation et retourner à ma liste de tâches. Je n'ai pas besoin de regarder chaque appel d'outil. Ce qui m'intéresse, c'est de savoir si l'agent travaille encore, s'il a terminé ou s'il attend quelque chose de moi.

[click] Une notification m'indique que la correction est prête à être relue. Les tests passent, je peux aller voir le résultat.

[click] J'ouvre la tâche et je retrouve la conversation, les appels d'outils et les modifications. Je peux relire le code et décider si je valide la correction. Rien n'a encore été déployé.

On a donc toujours une interface de chat pour visualiser le travail. Comme je vous le disais, ces configurations ne sont pas mutuellement exclusives.

La différence, c'est que je n'ai pas besoin de garder la conversation ouverte pour que l'agent agisse.
-->

---
name: Delegate part of the work
group: Demo
layout: full
ready: true
timing: 1.1
clicks: 4
---

<AgentDemo mode="delegation" :step="$clicks" />

<!--
Dernière configuration : un coordinateur et des sous-agents. On garde le même problème à résoudre, avec le même modèle pour les trois agents.

Le coordinateur peut déléguer une partie du travail à deux sous-agents : l'un inspecte le code, l'autre les tests.

[click] Il lance ces deux investigations. Chaque sous-agent a son propre contexte et des permissions de lecture uniquement.

[click] Les sous-agents lui retournent leurs résultats. L'un signale que la remise est déduite deux fois. L'autre rappelle que les tests attendent un total positif ou nul. On peut ouvrir les cartes pour retrouver leurs appels et leurs résultats.

[click] Le coordinateur rassemble ces informations et demande la modification du fichier. Ici, lui seul a la permission d'éditer le code.

[click] La correction est appliquée, puis les tests sont lancés. Les deux passent.

On a donc confié les investigations aux sous-agents, puis le coordinateur a utilisé leurs résultats pour corriger et vérifier le code. C'est une autre manière d'organiser le travail autour du même objectif.
-->

---
name: What to remember
group: Recap
ready: true
layout: recap
timing: 0.1
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to remember</h1>

<RecapList
  :items="[
    {
      title: 'An agent chooses actions toward a goal',
      description: 'It uses results to decide what to do next, until it stops or reaches a limit.'
    },
    {
      title: 'The model asks, the harness checks and dispatches',
      description: 'Tools execute allowed actions. The runtime enforces isolation.'
    },
    {
      title: 'Same LLM. Same objective. Different harness.',
      description: 'Tools and execution settings change what the agent can do.'
    }
  ]"
/>

<!--
Qu'est-ce qu'on retient de tout ça ?

D'abord, un agent cherche à atteindre un objectif. Il choisit ses actions en fonction de cet objectif, mais aussi des résultats des étapes précédentes.

Ensuite, le modèle demande à faire des choses, notamment à appeler des outils. Mais c'est le harness qui vérifie les arguments et les permissions, puis fait exécuter les appels autorisés. Le modèle ne lit pas et ne modifie pas les fichiers tout seul.

Enfin, on peut garder le même LLM et le même objectif, mais obtenir des possibilités et des expériences différentes selon le harness, les outils et les réglages d'exécution.

On l'a vu avec le code : on peut suivre le travail dans une conversation, ou confier la tâche à un agent en arrière-plan et partir faire autre chose. Dans les deux cas, on peut revenir consulter ce qu'il a fait et relire le résultat.
-->

---
name: Thank you
group: Closing
layout: outro
customFeedbackUrl: https://api.inalia.app/f/8cR0I7
additionalContentUrl: https://beta.soubiran.dev/newsletter
additionalContentLabel: Get the next episodes
timing: 0.2
ready: true
---

<!--
Merci à tous, c'était Estéban !

Le premier QR code est pour partager vos retours. Le second, pour recevoir les prochains épisodes.

Merci !
-->
