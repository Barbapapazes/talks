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
  - "@soubiran/slidev-addon-reactivity"
  - slidev-addon-inalia
title: "Reactivity and signals: demystifying frontend magic"
info: "Unpack frontend reactivity: change propagation, dependency tracking, signals, computed values, and effects in modern frameworks."
titleTemplate: "%s · DevFest Lyon 2026 - Estéban Soubiran"
author: Estéban Soubiran
keywords: frontend-reactivity,signals,dependency-tracking,computed-values,effects,vue
event: DevFest Lyon 2026
date: December 4, 2026
ready: true
---

# Reactivity and signals:<br> demystifying frontend magic

---
name: The equation
layout: center
ready: true
transition: slide-left
clicks: 1
---

<h1 class="text-4xl font-mono">
  <span :class="{ 'text-red-500 dark:text-red-400': $clicks === 1 }">ui</span> = <span :class="{ 'text-purple-500 dark:text-purple-400': $clicks === 1 }">fn</span>(<span :class="{ 'text-blue-500 dark:text-blue-400': $clicks === 1 }">state</span>)
</h1>

<!--

J'aime bien commencer cette présentation par cette équation qui nous dit que `ui=fn(state)`.

Généralement, on a plutôt l'habitude de la voir quand on parle de React. `ui`, l'interface utilisateur, est la la résultante de l'évaluation d'une function `fn` qui prend en paramètre l'état de l'application `state`. Si on traduit ça avec des mots dont on a l'habitude, on reconnaît que `fn`, c'est une function, un composant, et `state`, c'est les props que l'on passe à ce composant. L'`ui` est donc le JSX que l'on va retourner depuis cette function.

Mais ce qui est intéressant, c'est que l'on peut faire un parallèle avec notre réactivité. `fn` peut-être perçue comme une boite noire, un système dis réactif dans notre cas qui va muter l'interface utilisateur en fonction de l'état de l'application et automatiquement.

Et finalement, c'est ça la réactivité. C'est cette interface qui est pilotée par l'état de l'application sans intervention de notre part.

Et en faite, vous l'avez tous déjà vue et manipulée...[click]...avec Excel.
-->

---
name: The spreadsheet
layout: top-center-card
transition: slide-up
img: https://images.unsplash.com/photo-1533090161767-e6ffed986c88?q=80&w=3538&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
imgClass: object-bottom
positionClass: w-[calc(100%_-_7rem)]
ready: true
---

<Excel />

<!--

Présenter l'Excel, la formule et cette idée d'interface dirigée par l'état de l'application.

Évoquer la notion de propagation de changement.

-->

---
name: Alien Signals
layout: bottom-left-card
img: https://images.unsplash.com/photo-1462332420958-a05d1e002413?q=80&w=3607&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
positionClass: right-2/5
ready: true
---

```ts {monaco-run}
import { computed, effect, signal } from 'alien-signals'

const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total: ${total()}`)
})

//
```

<!--
Mais ce qui va nous intéresser aujourd'hui, c'est ce code là. On y retrouve notre Excel avec quantity, price, total qui est une fonction de la quantité par le prix et puis l'affichage du total.

La librairie qu'on va analyser, c'est Alien Signals. C'est une implémentation bas niveau d'un système de réactivité, tellement bas niveau que l'API d'Alien Signals elle-même est basée sur ces primitives. D'ailleurs, il est possible de l'utiliser pour refaire les signaux d'à peu près tous les frameworks et même ceux du TC39. Les extraits internes présentés ici viennent d'Alien Signals 1.x. Les démos exécutables utilisent la version 3.x installée dans ce projet. Le principe du suivi des dépendances reste le sujet du talk, mais ces extraits ne décrivent pas les détails internes de la version actuelle et ne sont pas une API stable à recopier.

C'est intéressant de noter que la logique d'Alien Signals est agnostique du language et elle a été portée dans d'autres languages comme Dart, Java, C#, Go, Lua.

Elle a été développée par Johnson Chu pour répondre à ces besoins dans Volar, le framework d'extension pour LSP. Johnson travaille aussi sur Vue Language Server et la réactivité dans Vue.js.

Écrire quantity(3) en live et exécuter le code.

Comment cette écriture peut-elle déclencher notre console.log ? L'objectif, c'est de comprendre comment le système sait qu'il doit ré-exécuter la fonction de callback de l'effet.

Avant d'aller plus loin, on revient à notre idée de départ : ui = fn(state).

-->

---
name: State-driven UI - Recap
layout: recap
ready: true
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to keep in mind</h1>

<RecapList
  :items="[
    {
      title: 'UI = fn(state)',
      description: 'The interface is the result of a function of state.'
    },
    {
      title: 'State drives the UI',
      description: 'Change the state, and the interface updates automatically.'
    },
    {
      title: 'Signals connect state to updates',
      description: 'Computed values derive data, effects perform updates.'
    }
  ]"
/>

<!--
On revient à notre point de départ. [click]

[click] ui = fn(state). Notre interface est le résultat d'une fonction de l'état de l'application.

[click] C'est donc l'état qui pilote l'interface. On modifie les données et le système réactif déclenche les mises à jour, sans qu'on ait à les appeler à la main.

[click] Dans notre exemple, les signaux stockent quantity et price, le computed calcule total et l'effet l'affiche. Ici, on écrit dans la console, mais l'effet pourrait tout aussi bien mettre à jour le DOM.

Pour comprendre comment le système relie ces éléments, on va faire un peu de théorie des graphes.
-->

---
name: Graph theory
transition: slide-up
class: relative
clicks: 4
ready: true
---

<GraphTheory class="absolute inset-4" />

<!--
Un graph, c'est une structure mathématique qui permet de représenter des relations entre des objets.

Le premier élément, c'est le noeud [click], ou node, qui représente l'endroit où on lieu les calculs. Dans un graph, on peut avoir plusieurs noeuds [click], et chaque noeud peut relié avec un ou pluieurs autres neouds avec un lien, link, ou edge. Dans notre cas, on remarque que le lien est une flèche, ce qui signifie que le graph a une direction, on dit alors qu'il est orienté. On ne peut parcourir les liens que dans le sens de la flèche.

Évidemment, on peut avoir plus que deux noeuds [click], comme avec C, ou avec [click] tout ces autres noeuds.

Ensuite, notre graph, il est dit acyclique, c'est à dire qu'il n'est pas possible de revenir sur un noeud déjà parcouru. Si on mettait un lien orienté de C vers A, alors le graph deviendrait cyclique puisqu'il serait possible de boucler.

Enfin, il y a une dernière notion qui nous intéresse, c'est celle du tri topologique. Un tri topologique est un ordre linéaire des noeuds d'un graph orienté acyclique tel que pour chaque lien orienté, le noeud de départ vient avant le noeud d'arrivée dans l'ordre.

Prendre un example pour le tri topologique et le faire visualiser comme un tableau dans lequel on place les noeuds les un après les autres.

-->

---
name: Connecting graphs and reactivity
layout: bottom-left-card
img: https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts {all|3-4|6|8-10|all}
import { computed, effect, signal } from 'alien-signals'

const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total: ${total()}`)
})
```

::outside::

<div class="absolute right-14 bottom-10">
  <Card class="h-75.5 w-75.5 relative">
    <GraphAndReactivity class="absolute inset-4" />
  </Card>
</div>

<!--
Chaque flèche va de la dépendance vers son subscriber. quantity et price alimentent total, qui alimente notre effet.

Ce graphe montre qui dépend de qui. Mais comment le système découvre-t-il ces liens ?

-->

---
name: Building the dependency graph
layout: center-card
img: https://images.unsplash.com/photo-1462332420958-a05d1e002413?q=80&w=3607&auto=format&fit=crop
ready: true
---

```ts
import { computed, effect, signal } from 'alien-signals'

const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total: ${total()}`)
})

quantity(3)
```

---
name: Doubly linked list
class: relative
clicks: 3
ready: true
---

<DoubleLinkedList class="absolute inset-4" />

<!--

Il y a un autre concept dont il faut qu'on parle avant de rentrer dans le code d'Alien Signals, c'est celui de la liste doublement chaînée.

Et ce qui est bien avec ces lites doublements chaînées, c'est qu'on peut les représenter avec un graph orienté.

Présenter la slide.

-->

---
name: Storing dependency links
layout: bottom-left-card
img: https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts {all|3-4|6|8-10|all}
import { computed, effect, signal } from 'alien-signals'

const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total: ${total()}`)
})
```

::outside::

<div class="absolute right-14 bottom-10">
  <Card class="h-75.5 w-75.5 relative">
    <GraphAndReactivityDoubleLinked class="absolute inset-4" />
  </Card>
</div>

<!--
On retrouve le même exemple, mais cette fois on regarde la représentation interne des liens.

Chaque lien appartient à la liste des subscribers d'une dépendance et à la liste des dépendances d'un subscriber. Les pointeurs précédent et suivant permettent de retirer un lien connu sans rechercher l'élément précédent.

Il faut distinguer les flèches du graphe logique des pointeurs de ces listes. Un pointeur de retour ne crée pas une dépendance réactive en sens inverse.

Cette organisation sert notamment à nettoyer les dépendances qui ne sont plus lues lors d'une nouvelle exécution.
-->

---
name: Graphs and linked lists - Recap
layout: recap
ready: true
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to keep in mind</h1>

<RecapList
  :items="[
    {
      title: 'Directed graphs describe relationships',
      description: 'Edges connect nodes in a specific direction.'
    },
    {
      title: 'Acyclic graphs admit a topological order',
      description: 'Each source node comes before its targets.'
    },
    {
      title: 'Doubly linked lists connect both ways',
      description: 'Each item links to its previous and next neighbors.'
    }
  ]"
/>

<!--
On fait un récap avant de revenir à notre exemple. [click]

[click] Un graphe orienté décrit des relations entre des nœuds, avec un sens pour chaque lien.

[click] Quand ce graphe est acyclique, on peut ordonner les nœuds pour que chaque lien aille d'un nœud placé avant vers un nœud placé après. C'est le tri topologique.

[click] Dans une liste doublement chaînée, chaque élément connaît le précédent et le suivant. On peut donc la parcourir dans les deux sens.

Maintenant, on va voir comment ces structures représentent les dépendances de notre exemple avec quantity, price et total.
-->

---
name: Dependencies and subscribers
layout: bottom-left-card
transition: slide-up
positionClass: w-80
img: https://images.unsplash.com/photo-1447433819943-74a20887a81e?q=80&w=2292&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts
signal()

computed(() => {})

effect(() => {})

effectScope(() => {})
```

<!--
Expliquer la notion de subscriber et de dependency pour chacun des éléments

- signal: dependency
- computed: dependency et subscriber
- effect: dependency et subscriber
- effectScope: subscriber

dependency: on peut s'y abonner

subscriber: s'il porte des dependencies, il s'abonne
-->

---
name: Signals finally explained, part 1
transition: slide-up
layout: bottom-left-card
img: https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=3611&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

````md magic-move
```ts {*}{lines:true}
export function signal<T>(): WriteableSignal<T | undefined>
export function signal<T>(oldValue: T): WriteableSignal<T>
export function signal<T>(oldValue?: T): WriteableSignal<T | undefined> {
  return signalGetterSetter.bind({
    currentValue: oldValue,
    subs: undefined,
    subsTail: undefined,
  }) as WriteableSignal<T | undefined>
}
```
```ts {*}{lines:true}
function signalGetterSetter<T>(this: Signal<T>, ...value: [T]): T | void {
  if (value.length) {
    if (this.currentValue !== (this.currentValue = value[0])) {
      const subs = this.subs
      if (subs !== undefined) {
        propagate(subs)
        if (!batchDepth) {
          processEffectNotifications()
        }
      }
    }
  }
  else {
    if (activeSub !== undefined) {
      link(this, activeSub)
    }
    return this.currentValue
  }
}
```
````

<!--

Extraits internes d'Alien Signals 1.x, distincts de la version 3.x utilisée pour les démos exécutables.

Explication des différents types de réactivité au moment du propagate avec le pull, push et pull-push.

-->

---
name: Push, pull and push-pull
transition: slide-down
ready: true
---

<div class="flex">
  <img v-click src="./assets/push.png" alt="push" class="w-1/2" />

  <img v-click src="./assets/pull.png" alt="pull" class="w-1/2" />
</div>

---
name: Signals finally explained, part 2
transition: slide-up
layout: bottom-left-card
img: https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=3611&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

````md magic-move
```ts {*}{lines:true}
function signalGetterSetter<T>(this: Signal<T>, ...value: [T]): T | void {
  if (value.length) {
    if (this.currentValue !== (this.currentValue = value[0])) {
      const subs = this.subs
      if (subs !== undefined) {
        propagate(subs)
        if (!batchDepth) {
          processEffectNotifications()
        }
      }
    }
  }
  else {
    if (activeSub !== undefined) {
      link(this, activeSub)
    }
    return this.currentValue
  }
}
```
```ts {*}{lines:true}
function computedGetter<T>(this: Computed<T>): T {
  const flags = this.flags;
  if (flags & (SubscriberFlags.Dirty | SubscriberFlags.PendingComputed)) {
    processComputedUpdate(this, flags);
  }
  if (activeSub !== undefined) {
    link(this, activeSub);
  } else if (activeScope !== undefined) {
    link(this, activeScope);
  }
  return this.currentValue!;
}
```
```ts {*}{lines:true}
function runEffect(e: Effect): void {
  const prevSub = activeSub;
  activeSub = e;
  startTracking(e);
  try {
    e.fn();
  } finally {
    activeSub = prevSub;
    endTracking(e);
  }
}
```
```ts {*}{lines:true}
const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total: ${total()}`)
})
```
```ts {*}{lines:true}
const quantity = signal(0)
const price = signal(15)

const total = computed(() => quantity() * price())

effect(() => {
  console.log(`Total ${quantity()} * ${price()}: ${total()}`)
})
```
````

---
name: Signals made easy
layout: full
transition: slide-down
ready: true
---

<img src="./assets/alien-signals.png" alt="Alien Signals dependency tracking overview" class="size-full object-contain" />

---
name: Dynamic dependencies
layout: bottom-left-card
img: https://images.unsplash.com/photo-1462332420958-a05d1e002413?q=80&w=3607&auto=format&fit=crop
positionClass: right-2/5
ready: true
---

```ts {monaco-run}
import { computed, effect, signal } from 'alien-signals'

const discounted = signal(false)
const regularPrice = signal(15)
const salePrice = signal(12)

const total = computed(() =>
  discounted()
    ? salePrice()
    : regularPrice()
)

effect(() => {
  console.log(total())
})

discounted(true)
regularPrice(20)
salePrice(10)
```

<!--
On a vu comment les lectures construisent le graphe. Mais ce graphe peut aussi changer.

[click] Au départ, discounted vaut false. Le computed lit discounted et regularPrice, mais pas salePrice.

[click] Quand discounted passe à true, le computed lit salePrice à la place de regularPrice. Il faut donc créer le nouveau lien et retirer celui qui ne sert plus.

[click] Poser la question avant d'exécuter le code. Est-ce que regularPrice(20) va encore déclencher notre effet ?

Non. Le computed ne dépend plus de regularPrice. En revanche, salePrice(10) déclenche une nouvelle mise à jour.

C'est le rôle du suivi à chaque exécution et du nettoyage des anciennes dépendances, avec startTracking et endTracking dans l'extrait précédent. On suit ce qui a réellement été lu, pas toutes les variables présentes dans le code.
-->

---
name: Reactivity trade-offs
layout: center-card
clicks: 5
img: https://images.unsplash.com/photo-1706211306896-92c4abb298d7?q=80&w=2664&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

<ProgressiveList :items="[
  { label: 'Glitches' },
  { label: 'Cyclic dependencies' },
  { label: 'Interaction with mutable state' },
  { label: 'Dynamic dependencies' },
]" />

<!--

Le truc, c'est que présenté comme ça, ça a l'air super simple la réactivité. Une variable globale et c'est fini.

Ces quatre difficultés demandent des choix d'implémentation. Les bibliothèques peuvent les gérer, mais elles ne font pas toutes les mêmes compromis sur l'ordonnancement, les cycles et les mutations.

Et c'est d'ailleurs dans l'approche de ces problèmes que l'on va voir la différence entre les différents systèmes de réactivité.

Expliquer les problèmes un par un mais préciser que c'est géré par le framework et que théoriquement, c'est transparent pour vous. Mais en avoir conscience permet de mieux écrire son code et potentiellement de mieux comprendre de possibles bugs.

-->

---
name: Signal updates - Recap
layout: recap
ready: true
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to keep in mind</h1>

<RecapList
  :items="[
    {
      title: 'Execution sets the active subscriber',
      description: 'The system tracks dependencies read during execution.'
    },
    {
      title: 'Reads create dependency links',
      description: 'Each read links the value to the active subscriber.'
    },
    {
      title: 'Writes propagate changes through the graph',
      description: 'Updates reach computed values and effects through their links.'
    }
  ]"
/>

<!--
On reprend le chemin complet, de la lecture à la mise à jour. [click]

[click] Quand un computed ou un effet exécute sa fonction, il devient le subscriber actif. Le système peut alors suivre les dépendances lues pendant cette exécution.

[click] Chaque lecture de signal ou de computed crée un lien avec ce subscriber. C'est comme ça que notre graphe se construit, sans déclarer les dépendances à la main.

[click] Quand on modifie la valeur d'un signal, le système propage le changement dans ce graphe. Les computed sont mis à jour si nécessaire et les effets concernés sont exécutés.

On sait maintenant pourquoi quantity(3) peut déclencher notre console.log. Voyons comment utiliser cette mécanique pour mettre à jour une interface.
-->

---
name: Building a framework
layout: center-card
transition: slide-up
img: https://images.unsplash.com/photo-1631106254201-ffbee2305c5b?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts
const count = signal(0)

effect(() => {
  document.body.innerHTML = `Count is: ${count()}`
})

count(count() + 1)
```

<!--

Bon, merci Estéban pour toutes ces explications mais concrètement, comment ça s'inscrit dans un framework ?

Du coup pour vous, j'ai décidé de créer un nouveau framework frontend. Oui, encore.

Et le voici.

Présenter le code et expliquer le lien avec un framework et sur le fait qu'on retrouve `ui=fn(state)`.

Notre interface utilisateur, notre `ui`, est bien le résultat de `fn`, notre effect, de `state`, notre signal et notre interface est effectivement pilotée par l'était, le signal `count`.

-->

---
name: Inside Vue
transition: slide-up
layout: center-card
imgClass: object-start
img: https://images.unsplash.com/photo-1558244661-d248897f7bc4?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts
instance.scope.on()
const effect = (instance.effect = new ReactiveEffect(componentUpdateFn))
instance.scope.off()
```

<!--

Et dans un vrai framework, comme Vue, ça se passe comment ?
Et bien ça se passe comme ça.

Expliquer le code et faire le lien avec la slide précédente.

Le scope regroupe les effets du composant pour gérer leur cycle de vie. C'est l'effet de rendu, et non le scope, qui suit les dépendances lues pendant le rendu. Une lecture de ref ou de propriété réactive abonne cet effet. Une écriture notifie les abonnés et le scheduler regroupe les mises à jour.

Dans le renderer Virtual DOM de Vue, le composant réexécute sa fonction de rendu, puis Vue compare les VNodes et applique les changements nécessaires au DOM. Cela ne veut pas dire que tout le DOM du composant est remplacé.

Vue Vapor adopte une autre stratégie de compilation avec des effets plus ciblés et des mises à jour directes du DOM, sans passer par un Virtual DOM. La granularité dépend donc aussi du renderer, pas seulement de l'existence des signaux.

L'extrait montre une implémentation interne de Vue, pas une API publique stable. Et Angular, comment relie-t-il ce même graphe à son rendu ?

-->

---
name: Inside Angular
transition: slide-up
layout: center-card
imgClass: object-start
img: https://images.unsplash.com/photo-1558244661-d248897f7bc4?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts
currentConsumer = getOrBorrowReactiveLViewConsumer(lView)
prevConsumer = consumerBeforeComputation(currentConsumer)

// ...

executeTemplate(tView, lView, templateFn, RenderFlags.Update, context)

// ... in finally
consumerAfterComputation(currentConsumer, prevConsumer)
```

<!--
Extrait de refreshView dans Angular 21.0.0, packages/core/src/render3/instructions/change_detection.ts. Les lignes sont conservées depuis la source, avec des omissions signalées. On montre le chemin d'une vue qui possède un consommateur réactif, pas toute la fonction.

https://github.com/angular/angular/blob/21.0.0/packages/core/src/render3/instructions/change_detection.ts#L204-L207
https://github.com/angular/angular/blob/21.0.0/packages/core/src/render3/instructions/change_detection.ts#L232
https://github.com/angular/angular/blob/21.0.0/packages/core/src/render3/instructions/change_detection.ts#L364-L366

C'est ici qu'Angular relie le rendu au graphe réactif. On récupère le consommateur de la vue, puis consumerBeforeComputation le définit comme consommateur actif. C'est notre activeSub.

executeTemplate exécute ensuite le template compilé. Les signaux lus pendant cette exécution enregistrent ce consommateur comme dépendant. On retrouve le même mécanisme que dans notre runEffect.

Enfin, consumerAfterComputation restaure le consommateur précédent et nettoie les dépendances qui n'ont plus été lues. Cet appel se trouve dans un finally dans la source.

Quand un signal change, le graphe notifie la vue et Angular organise sa vérification. Les instructions du template mettent à jour les bindings dont les valeurs ont changé, sans Virtual DOM. Ce consommateur n'est pas un effet indépendant par nœud DOM.

Comme pour Vue, ce sont des détails internes, pas une API publique à utiliser dans une application.
-->

---
name: Inside React
transition: fade-out
layout: center-card
imgClass: object-start
img: https://images.unsplash.com/photo-1558244661-d248897f7bc4?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
ready: true
---

```ts
const root = enqueueConcurrentHookUpdate(fiber, queue, update, lane)
if (root !== null) {
  scheduleUpdateOnFiber(root, fiber, lane)
  entangleTransitionUpdate(root, queue, lane)
  return true
}
```

<!--
Extrait de dispatchSetStateInternal dans React 19.2.0, packages/react-reconciler/src/ReactFiberHooks.js. Ce bloc vient du chemin normal de mise à jour d'un useState, après les éventuelles sorties anticipées.

https://github.com/facebook/react/blob/v19.2.0/packages/react-reconciler/src/ReactFiberHooks.js#L3691-L3697

Pour React, il n'y a pas d'équivalent direct au ReactiveEffect de Vue autour du rendu avec useState. Le point d'entrée intéressant est ici, quand on appelle le setter.

enqueueConcurrentHookUpdate place la mise à jour dans la file du hook et retrouve la racine concernée. fiber représente le composant dans l'arbre de travail de React, et lane représente une priorité de traitement.

scheduleUpdateOnFiber demande le travail de rendu. React pourra rappeler le composant, réconcilier le résultat, puis appliquer les changements au DOM pendant le commit. entangleTransitionUpdate coordonne les lanes liées à des transitions dans cette file.

La différence avec les deux slides précédentes est là. React ne définit pas un subscriber actif pour découvrir les lectures de useState pendant le rendu. Le setter connaît déjà la file et le Fiber auxquels il est lié. C'est lui qui demande une mise à jour.

Ce bloc ne résume pas tout React. Il existe notamment une sortie anticipée si le nouvel état est identique, et un chemin spécifique pour les mises à jour pendant le rendu. Mais c'est le passage interne qui permet de comparer le déclenchement du rendu avec la notification d'un effet réactif.

useEffect ne serait pas le bon extrait pour cette comparaison. Il synchronise avec un système externe après le commit, il ne produit pas le rendu du composant.
-->

---
name: Reactivity and rendering - Recap
layout: recap
ready: true
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to keep in mind</h1>

<RecapList
  :items="[
    {
      title: 'UI = fn(state)',
      description: 'State determines what the interface displays.'
    },
    {
      title: 'Updates need a trigger',
      description: 'Tracked reads or state setters trigger rendering work.'
    },
    {
      title: 'Reactivity is not rendering',
      description: 'Dependency tracking does not dictate DOM updates.'
    }
  ]"
/>

<!--
On revient à notre équation de départ. [click]

[click] ui = fn(state). L'état détermine ce que l'interface doit afficher.

[click] Pour passer de cette idée aux mises à jour, il faut un déclencheur. Vue et Angular suivent les lectures réactives pendant le rendu. Avec useState dans React, le setter connaît déjà la file et le Fiber concernés, sans découvrir des dépendances par les lectures.

[click] Enfin, la réactivité et le rendu sont deux questions distinctes. Un graphe dit quels calculs peuvent être affectés. Il ne décide pas à lui seul si on utilise un Virtual DOM, des instructions compilées ou des mises à jour directes du DOM.

C'est ce que je voudrais que vous gardiez de cette présentation. Derrière la magie, on retrouve des lectures, des liens et des mises à jour.
-->

---
name: Outro
layout: outro
ready: true
feedbackPlaceholder: false
customFeedbackUrl: https://api.inalia.app/f/oqlrKd
---

<!--

References:

- https://en.wikipedia.org/wiki/Graph_theory
- https://en.wikipedia.org/wiki/Reactive_programming
- https://github.com/stackblitz/alien-signals/pull/19
- https://juejin.cn/post/7491309861181161511
- https://www.youtube.com/watch?v=2ZahQhb98-E
- https://vuejs.org/guide/extras/rendering-mechanism.html
- https://angular.dev/guide/signals
- https://angular.dev/best-practices/skipping-subtrees
- https://angular.dev/guide/zoneless
- https://react.dev/learn/state-as-a-snapshot
- https://react.dev/learn/render-and-commit
- https://react.dev/learn/you-might-not-need-an-effect

-->
