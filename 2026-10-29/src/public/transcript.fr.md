Bonjour à tous. Très ravi d'être là aujourd'hui à Bordeaux pour vous parler d'un sujet qui me plaît beaucoup, celui de Vite.

Avant d'aller plus loin, j'aimerais qu'on fasse une petite photo tous ensemble pour garder un souvenir. Si vous ne voulez pas être sur la photo, vous mettez simplement vos deux mains sur votre tête. Trop bien.

Petit contexte rapide sur Vite : c'est un outil présent partout. Prenez le nom d'un framework que vous connaissez : si ce n'est pas Next, alors il y a Vite dedans. Il est utilisé par Angular, React, Vue, Nuxt, Astro, TanStack, bref, plein d'autres.

La question intéressante, c'est : pourquoi Vite fait-il tant l'unanimité ? Parce que c'est un bundler pas comme les autres. Peut-être que « bundler » ne parle pas forcément à tout le monde ; je vous expliquerai un peu plus tard ce que c'est.

Certains d'entre vous connaissent peut-être Webpack, le bundler le plus utilisé jusqu'à récemment sur le web et qui a été beaucoup utilisé ces 10 dernières années. Mais on le voit juste ici, ça commence à stagner.

C'est parce qu'il n'est plus tout seul : on a maintenant Vite, Rspack, Snowpack, SWC, bref, d'autres. Et on le voit, c'est Vite qui prend le dessus. Pourquoi ?

Est-ce que c'est une hype, une réalité ? Qu'est-ce qui se passe ? C'est ce qu'on va essayer de comprendre aujourd'hui : pourquoi Vite a pris le dessus.

Je m'appelle Estéban Soubiran, je suis un builder et ingénieur logiciel chez Takima, et j'ai une petite confidence à vous faire : je suis addict au front. J'ai découvert Vite il y a quelques années et j'ai eu envie, en 45 minutes, de vous transmettre un peu de tout ça.

Cette année, petite nouveauté : je vais vous laisser le contrôle complet du talk. Enfin, quand je dis le contrôle complet, ce n'est pas tout non plus : vraiment les trucs les plus importants. Vous allez pouvoir choisir le thème de cette conférence.

Allez, c'est parti. Je vous laisse scanner ce QR code, ça va vous amener sur une page sur laquelle vous allez faire plein de choses, cliquer à droite à gauche, notamment choisir le thème. Et pour la suite, notamment les questions, on le verra au fur et à mesure.

Je vous l'avais promis : c'est quoi, un bundler ? Comme il n'y a pas Internet, ça ne va peut-être pas très bien marcher, mais ce n'est pas très grave, on fera semblant.

On a l'habitude de démarrer nos applications avec un exécutable. Cet exécutable est produit par un compilateur. Dans le web, c'est exactement pareil : on a un bundler qui va produire un bundle qui va nous permettre de démarrer notre application web dans notre navigateur.

En fait, on peut vraiment voir le bundler comme un compilateur et le bundle comme l'exécutable du web. Maintenant, tout ça, c'est super, mais on ne sait toujours pas ce que c'est que Vite.

Moi, en 2026, j'ai bien envie de demander à l'IA ce que c'est que Vite. Je vais lui demander : « Je suis nouveau dans le monde du développement web. Qu'est-ce que Vite et comment ça fonctionne ? »

On lui demande, ça va faire quelques petites recherches sur Internet, réfléchir, et ensuite nous répondre beaucoup trop de texte. Moi, je n'ai que 45 minutes et j'ai envie de vous donner un condensé de tout ça.

Vite, c'est quoi ? C'est un serveur web qui va permettre de récupérer des requêtes et de transmettre des réponses. C'est basé sur les modules ECMAScript, la dernière spécification qui fonctionne maintenant dans le navigateur.

Ça permet de transformer des fichiers à la demande ; on verra plus en détail ce que ça signifie et comment ça s'utilise concrètement. Surtout, c'est avec des plugins, et ça, c'est super, parce que ça veut dire qu'on va pouvoir lui faire faire tout ce qu'on veut.

Ceci étant dit, ce n'est quand même pas très visuel. Ça nous dit ce que c'est que Vite, mais j'aime bien comprendre aussi avec des petits schémas, des petits dessins. Donc on va se faire ça ensemble.

D'un côté, on va mettre le navigateur sur localhost:5173. De l'autre côté, on va avoir notre système de fichiers, dans lequel on a ici un template Vite Vue assez standard.

On va retrouver, par exemple dans notre main.ts, un fichier TS qui va créer l'application Vue. Dans App.vue, un petit composant standard nous affiche « Hello World ». Rien d'extraordinaire, c'est le template de base.

Et puis, entre les deux, entre Vite. On va avoir des requêtes HTTP entre notre navigateur et Vite, puisque Vite, on l'a vu, c'est un serveur web. Vite, au milieu, va venir lire notre système de fichiers pour récupérer les fichiers et les renvoyer au navigateur.

Pour bien comprendre ce qui se passe, on peut se mettre dans notre navigateur et regarder les différentes requêtes qui passent. On en a plusieurs, et on va un peu toutes les regarder.

Dans la première requête, le navigateur demande tout simplement la page de base et Vite lui renvoie l'index.html. Ici, c'est la réponse que reçoit le navigateur, et ici, c'est le fichier original.

On voit que dans ce fichier HTML, on a une source main.ts qui est demandée. On la récupère juste après. On regarde ce qu'il y a dedans : on a bien notre main.ts, dans lequel on voit qu'on va récupérer un style.css et un App.vue.

On peut regarder notre style.css et, en l'ouvrant, ce n'est pas du CSS : notre navigateur reçoit clairement du JavaScript. Notre fichier source, c'est bien du CSS, et si on se penche un peu dedans, on le retrouve juste ici.

Ensuite, on charge Vue comme dépendance, puis notre App.vue. Encore une fois, ce n'est pas du Vue que notre navigateur reçoit, c'est une espèce de gros truc qui ressemble plutôt à du JavaScript. Pourtant, notre fichier original, App.vue, était bien un fichier Vue.

Ce n'est pas très grave, on regardera ça un peu plus tard. Ce qui est cool, c'est qu'on a bien compris où se positionnait Vite et comment il interagissait à la fois avec votre navigateur et le système de fichiers.

Maintenant qu'on a vu tout ça, on va pouvoir se poser la question : pourquoi Vite a-t-il pris le dessus, pourquoi fait-il tant l'unanimité ? Parce qu'il est basé sur les ESM natifs plutôt que de faire du bundle.

Ça veut dire que quand vous démarrez Vite, il va démarrer en quelques dizaines ou centaines de millisecondes, par rapport à un Webpack qui va devoir bundler toute votre application.

Ensuite, il y a les performances du dev server. À la fois parce qu'on est en bundleless, donc on n'a pas besoin de bundler et le serveur démarre tout de suite, mais aussi avec le HMR, le Hot Module Replacement, qui est ultra performant. Tout ça a fait qu'aujourd'hui Vite a su s'imposer.

On a la transformation à la demande : mon navigateur demande un fichier, Vite le transforme et le renvoie. On l'a vu avec le style.css et le App.vue, et on va le creuser plus en détail.

C'est aussi une configuration hyper simple. Si vous avez déjà eu à configurer Webpack, c'est l'enfer, personne n'a envie de le faire. Avec Vite, c'est beaucoup plus facile.

Ensuite, c'est tout son alignement avec l'écosystème, puisqu'il est basé sur toute l'API de Rollup. Ça veut dire qu'au moment où Vite est sorti, tous les modules Rollup étaient déjà compatibles et tous les gens qui savaient déjà développer des modules Rollup pouvaient le faire. Pour apprendre, il y avait déjà tout l'écosystème de Rollup.

Tout ça, c'est ce qui fait qu'aujourd'hui Vite a pris le dessus. Maintenant, pour pouvoir creuser un peu Vite, je vous propose qu'on fasse le tour de quelques définitions ensemble pour que ce soit bien clair.

Ce qu'on appelle un module ECMAScript, c'est un fichier JavaScript qui va utiliser les imports et les exports. Ça peut être un main.ts, un App.vue : tout ça, ce sont des modules ECMAScript. C'est vraiment un fichier JavaScript.

Ce qu'on appelle un module identifier, un identifiant de module, c'est ce qui va être après le from. « import quelque chose from », et ce qu'il y a après le from, c'est le nom d'un module. Ce module peut être un fichier ou pas, on verra ça.

Ensuite, vous avez la notion de hook : toutes les fonctions qui permettent de se brancher dans le cycle de vie de Vite et d'agir sur toute sa pipeline. C'est vraiment une fonction qui prend quelque chose en entrée et qui renvoie quelque chose de transformé.

Puis vous avez la notion de module virtuel. On parle d'un module ECMAScript, qui va donc utiliser les imports et les exports, mais qui n'existe pas sur le disque : il est uniquement en mémoire et généré à la demande. Ces quatre définitions, on va les réutiliser un peu plus tard.

Le point hyper intéressant, c'est que Vite est extensible à l'aide de plugins, et ça nous permet de lui faire faire tout ce qu'on veut. À tel point que Vite en tant que tel et toutes ses fonctionnalités sont des plugins.

Juste après, on va en explorer un. Si vous voulez choisir lequel, vous pouvez dès à présent scanner le QR code et choisir celui que vous voulez qu'on explore.

Par exemple, toute la partie gestion de l'HTML avec son point d'entrée et la gestion des assets qui va avec, tout ça est géré par un plugin. Le JSX, supporté nativement dans Vite, c'est aussi un plugin qui permet de le faire.

Le CSS et tout ce qui va avec, notamment la gestion des modules, du HMR et des préprocesseurs, c'est aussi un module Vite qui s'en charge. La gestion des assets statiques, des JSON, des glob imports, des dynamic imports, tout ça est aussi géré par Vite à travers des plugins. C'est natif dans Vite, mais via des plugins.

Toute la gestion de WebAssembly et des Web Workers, c'est pareil, ce sont des plugins. En fait, Vite, si on lui enlève tout ça, c'est juste un serveur web.

Toute l'API de plugins est géniale parce qu'elle est utilisée par les développeurs qui développent Vite eux-mêmes. Et nous, on va pouvoir s'en servir.

Ce que vous voulez qu'on aille voir… Ce n'est pas grave, il n'y a pas Internet. C'est le CSS, c'est mon préféré.

Là, on fait un import style.css. Ça, en vrai, ce n'est pas possible : en JavaScript, vous ne pouvez pas importer du CSS, ça ne marche pas. Mais il y a quand même un truc intéressant : votre navigateur se fout de l'extension.

On voit .css, votre navigateur s'en fout : il charge, et si c'est du JavaScript, ça lui plaît. Ça veut dire qu'on charge du JavaScript.

Pour le savoir, le mieux, c'est qu'on se place dans notre navigateur, dans l'inspecteur, et qu'on regarde les différentes requêtes que va faire le navigateur sur Vite. On va charger l'index.html, dans lequel on a notre main.ts, exactement comme tout à l'heure. Dans ce main.ts, on va avoir un style.css.

Notre style.css, vous l'avez déjà un peu vu tout à l'heure, ce n'est pas du CSS, c'est bien du JavaScript. C'est tant mieux pour nous et surtout pour notre navigateur, parce que c'est la seule chose qu'il comprend.

Ça pose quand même une question : ce truc-là, d'où ça vient ? C'est ce qu'on va explorer juste après.

On a donc, entre notre navigateur et notre système de fichiers, un système qui permet de transformer notre style.css en quelque chose d'autre, ici du JavaScript, pour que ce soit compris par le navigateur. C'est le plugin de Vite qui permet de faire ça.

Qu'est-ce qu'on retient de toute cette première partie sur Vite ? Vite, c'est un serveur web pour faire notre développement sur notre machine, qui permet de gérer des requêtes pouvant être transformées à la demande.

C'est aussi un bundler pour la production : il va transformer notre code pour qu'on puisse ensuite le déployer sur des machines de production. Et c'est tout un système de plugins qui nous permet d'étendre ses fonctionnalités et d'en faire tout ce qu'on veut.

Justement, en parlant d'en faire tout ce qu'on veut, le mieux, c'est qu'on regarde ensemble ce que c'est concrètement, un plugin. Un plugin, c'est une fonction qui retourne un objet auquel on va donner un petit nom. Ici, on va l'appeler my-plugin.

Ensuite, on va avoir trois hooks principaux : resolveId, load et transform. À partir de là, vous avez votre plugin. Ce n'est pas plus compliqué que ça.

Mais là, ça ne fait pas grand-chose ; en fait, ça ne fait même rien du tout. Notre plugin ne sert à rien, donc on va se plonger dans chacun des hooks pour comprendre à quoi ils servent.

Le premier hook, c'est resolveId. Il nous permet de passer de l'identifiant d'un module à son fichier. Dans l'exemple ici, on regarde si ça finit par .vue et on retourne l'ID sans faire de grandes transformations.

De prime abord, ça ne sert un peu à rien, mais on verra dans des exemples un peu plus tard quel est l'intérêt de faire ça. Souvenez-vous simplement qu'on va résoudre l'ID : ce qu'on appelle ID, c'est l'identifiant du module qu'on a vu tout à l'heure dans les définitions. Ensuite, on va le traiter, le plus souvent simplement le retourner, ou ne rien faire.

Ensuite, on a load, qui permet de passer de l'identifiant d'un module à son contenu. L'exemple le plus simple : on récupère l'identifiant, ici un composant HelloWorld.vue, puis on va lire le fichier sur le disque et renvoyer directement son contenu.

Un autre exemple très intéressant et tout à fait possible, c'est de faire un fetch. On prend l'identifiant, on fait un fetch pour récupérer une ressource distante.

Le troisième cas, tout à fait valide, c'est de simplement renvoyer une chaîne de caractères. Au final, quand on lit un fichier, on récupère l'ensemble du contenu, qui est une string, et on le renvoie. Là, on peut faire exactement pareil.

Enfin, le dernier hook, c'est transform. Il permet de récupérer à la fois le code, ou le contenu du fichier qu'on a récupéré juste avant avec load, et son identifiant, puis de le transformer, de changer des choses. Le cas le plus simple, c'est de remplacer foo par bar : très facile.

Le cas un peu plus complexe : si l'ID du fichier termine par .vue, donc qu'on est dans un fichier Vue, on va le transformer pour renvoyer au navigateur du JavaScript, puisque le navigateur ne comprend pas les fichiers Vue. Avec ces trois hooks, on peut faire tous les plugins qu'on veut.

Ça pose quand même une question : comment Vite gère-t-il le fait d'avoir plusieurs plugins ? On a load, qui permet de charger du contenu, puis transform. Comment fait-on si plusieurs veulent faire la même chose ?

Je vous propose qu'on se mette dans une jolie pipeline. On est vraiment à l'intérieur de Vite : tout en haut, les requêtes qui viennent du navigateur, tout en bas, les réponses renvoyées au navigateur, et entre les deux, la pipeline de Vite.

Ce qui va nous intéresser, c'est de regarder ces trois hooks, resolveId, load et transform, et de voir ce qui se passe pour chacun d'eux. Pour chacun, on va regarder quelle est l'entrée, quelle est la sortie, puis passer au hook suivant, puisque c'est dans cet ordre qu'ils sont appelés. On a dans notre système deux plugins : vue-plugin et custom-plugin.

Je suis une petite requête qui va charger A.vue. J'arrive dans resolveId et je rentre dans le premier plugin, vue-plugin. Dans vue-plugin, mon entrée est bien A.vue et ma sortie est aussi A.vue : resolveId renvoie directement l'identifiant.

Ça a une conséquence : comme vue-plugin a dit « c'est ça, l'identifiant », Vite saute tous les autres plugins. Donc custom-plugin, on le passe complètement, il ne fait rien.

On continue avec notre ID résolu, A.vue, et on arrive dans load. On rentre dans vue-plugin, on a bien en entrée A.vue, et en sortie, on va charger un fichier sur le disque et récupérer notre template Vue. Ensuite, on saute aussi custom-plugin puisqu'on a déjà chargé du contenu.

Puis on arrive à transform, avec à la fois notre template et notre identifiant de module. Dans vue-plugin, on prend notre template et on le transforme en JavaScript pour que le navigateur puisse le comprendre.

Ensuite, custom-plugin, pour une fois, n'est pas sauté : il a l'opportunité de travailler sur le JavaScript modifié par vue-plugin pour le transformer à son tour s'il veut faire d'autres opérations. On arrive à la fin, et toute cette réponse est envoyée au navigateur, comme on l'a vu tout à l'heure avec le fichier style.css.

Tout ça, c'est trop bien parce que ça nous permet de comprendre comment les différents plugins interagissent les uns avec les autres. Mais quand on est dans son projet, c'est parfois intéressant de savoir concrètement à quoi ça ressemble, parce que tout ce que je vous ai montré, c'est joli, mais ce n'est que sur ma slide.

Vous avez un plugin qui s'appelle vite-plugin-inspect, que vous pouvez installer dans tous vos projets Vite. Il fonctionne en développement et vous permet justement de regarder ce qui se passe.

Si on cherche par exemple un fichier Vue et qu'on prend AI.vue ici, on va avoir toute la stack qu'on a vue, présentée de manière un peu différente, mais c'est la même idée que la slide précédente. On a load, qui vient charger le fichier : vous avez ici l'avant et ici l'après. Il charge le fichier sur le disque, puis on vient faire des transformations, notamment ici où on passe du fichier Vue au fichier JavaScript transformé.

Vous pouvez très bien faire ça aussi pour du CSS. Ici, on charge le fichier depuis le disque, puis on le transforme avec un plugin Vite. On retrouve bien notre JavaScript de tout à l'heure.

Je vous invite à installer ce plugin au moins une fois pour regarder ce qu'il fait et regarder à l'intérieur de vos plugins. Quand vous commencez à avoir plein de plugins qui font plein de trucs, parfois on se perd, on ne sait plus qui fait quoi : là, c'est super pratique. C'est l'un des outils qui m'a permis de comprendre comment fonctionnait Vite en profondeur.

Maintenant qu'on a vu tout ça, on va se pencher sur d'autres hooks. On a vu des hooks qui permettent de transformer toute la pipeline requête-réponse, mais il y en a d'autres.

On a le hook config, qui permet de modifier la configuration avant qu'elle soit résolue. Là, par exemple, on va changer root en src.

On a aussi configResolved, qui permet de récupérer la configuration résolue pour l'utiliser dans d'autres parties du plugin, notamment si on veut réutiliser ce config.root ailleurs.

On a buildStart et buildEnd, qui permettent respectivement de travailler le projet en amont et en aval de Vite. Par exemple, si on a besoin de générer des choses avant que Vite démarre en faisant un scan de répertoire, ou de générer une sitemap à la fin de la génération d'un projet, on peut le faire avec buildEnd. Des hooks comme ça, on en a plein d'autres, mais ce sont les plus importants.

Concrètement, tout ça, à quoi ça ressemble ? On a vu plein de choses : comment fonctionnait Vite, comment il s'est imposé, ses différents hooks sur la pipeline, mais aussi pour configurer Vite. On a un peu toutes nos pièces de Lego, mais on n'a pas encore de notice, on ne sait pas trop comment faire.

Je vous propose qu'on prenne les 5 à 10 prochaines minutes ensemble pour construire deux plugins. Le premier, c'est Simple Transform Plugin, qui va nous permettre de simplement transformer le contenu d'un fichier avant qu'il soit affiché dans le navigateur.

On reprend notre visualisation de tout à l'heure, avec notre navigateur d'un côté, notre système de fichiers de l'autre et Vite au milieu. Dans notre système de fichiers, on a un main.ts, dans lequel on a une variable buildTime avec une chaîne de caractères, __BUILD_TIME__, et on va simplement l'afficher dans notre innerHTML.

Dans le fichier index.html, il n'y a pas grand-chose, simplement le chargement d'un main.ts. Ce qui nous intéresse, c'est de construire le plugin qui va nous permettre de remplacer la valeur __BUILD_TIME__ par le vrai moment auquel le fichier est passé par Vite.

Si on regarde les logs de ce qu'on veut, on récupère bien notre index.html avec notre main.ts classique, pas de surprise. En revanche, dans notre navigateur, on voit bien un temps, une durée : la variable a été remplacée ici. Toute la question, c'est comment on passe de l'un à l'autre.

On passe de l'un à l'autre avec un plugin Vite. C'est une fonction qui renvoie un objet auquel on donne un petit nom, parce qu'on aime bien nommer les choses dans Vite.

Ensuite, on peut simplement utiliser le hook transform, qui reçoit le fichier main.ts ici et sur lequel on peut agir pour faire des modifications. On le voit, on fait tout simplement un replace de notre __BUILD_TIME__ avec une nouvelle date. En passant par Vite, on modifie le fichier, tout simplement.

Le deuxième, c'est External Markdown Loader. L'idée, c'est d'avoir un fichier Markdown distant, ailleurs sur un serveur, et de l'afficher en HTML dans notre navigateur.

Si on reprend notre visualisation, on a toujours notre navigateur et Vite au milieu. Dans notre index.html, aucune surprise, on charge toujours le main.ts. Dans main.ts, on récupère un daily-news.md, on prend ce qu'on arrive à importer et on le met dans l'innerHTML.

Il y a un premier truc bizarre : notre daily-news.md n'existe pas dans notre système de fichiers. Il va falloir qu'on crée un truc. En tout cas, c'est ça notre base et ce qu'on veut.

Si on se met dans les logs, on veut charger notre daily-news.md. Il n'y a pas de modification faite dans main.ts. En revanche, je vous l'ai dit tout à l'heure, le navigateur voit un import, il l'importe : quelle que soit l'extension, il essaie de le charger.

Il essaie donc de charger daily-news.md et il y arrive. Il va trouver dedans, à notre grande surprise, pas du Markdown, mais de l'HTML avec un export default. C'est la valeur qu'on récupère et qu'on peut injecter dans l'innerHTML.

Maintenant qu'on a compris ce qu'on voulait faire, comment le fait-on ? On fait un plugin Vite : cette fameuse fonction qui retourne un objet avec un petit nom, qu'on va appeler external-markdown.

On va vouloir passer par deux méthodes. La première, load, va nous permettre de regarder si l'ID du module finit en .md. S'il ne finit pas en .md, on n'en a pas besoin, on ne veut pas toucher le main.ts.

En revanche, s'il finit en .md, on récupère le contenu du fichier depuis une URL distante. On fait un fetch, on récupère son texte et on l'envoie à l'étape d'après.

Quelle étape ? transform, où, encore une fois, on regarde si l'identifiant finit en .md. Si c'est le cas, avec markdown-it, on fait un render de ce code et on l'exporte. On retrouve exactement le fichier qu'on avait tout à l'heure.

Avec ce joli plugin, on peut importer un .md, le transformer en HTML et le charger dans notre page. Trop bien, on a vu plein de choses, des exemples concrets.

Qu'est-ce qu'on retient de ces plugins Vite ? Notre plugin, c'est une fonction qui renvoie un objet, et cet objet doit avoir au moins un nom. C'est le minimum que Vite demande : ça ne fait pas grand-chose, mais au moins il est nommé.

Ensuite, dans un plugin Vite, on agit principalement avec trois hooks : resolveId, load et transform. S'il y en a vraiment à retenir, ce sont ces trois-là, qui nous permettent d'agir sur toute la pipeline de transformation des fichiers.

On a aussi des hooks pour gérer le cycle de vie de Vite, comme config, configResolved, buildStart, buildEnd, closeBundle. Tout ça pour avoir un maximum de contrôle sur Vite et pouvoir vraiment faire tout ce qu'on veut avec.

Si on reprend concrètement à quoi ça ressemble, on retrouve bien notre fonction qui renvoie un objet avec un petit nom et nos hooks resolveId, load et transform. Magnifique.

Maintenant, il y a un truc dont il faut qu'on parle. On sait effectivement construire des plugins, c'est super, c'est très pratique, mais il y a un concept hyper important dans Vite, utilisé absolument partout. On l'a déjà vu, mais on n'y fait pas forcément attention ou on ne le sait pas : c'est la virtualisation.

Si on reprend ce qu'on a vu juste avant, daily-news.md, par exemple, c'est un module virtuel. Il n'existe pas sur le disque et pourtant Vite arrive à le charger.

Si on reprend notre visualisation, on voit dans notre système de fichiers un main.ts dans lequel on importe virtual:my-module. Je vous l'ai dit, le navigateur va l'importer quoi qu'il arrive.

Dans notre système de fichiers, on n'a pas ce nom qui apparaît, et dans notre package.json, il n'y a pas non plus de module qui s'appellerait virtual:my-module. Si ça n'existe pas, ça veut dire que c'est virtuel, que c'est ailleurs.

Dans les logs HTTP, en revanche, on voit bien dans notre main.ts un petit préfixe qui s'est mis devant le nom, /@id/__x00__. C'est bien notre module, et il arrive à être récupéré, à être chargé, avec dedans du JavaScript valide. Là, on est dans un module virtuel.

Pour le faire, c'est très simple : on commence par faire un plugin. C'est toujours cette fonction qui renvoie un objet avec son petit nom, et dedans, on commence par utiliser resolveId.

Il est enfin là, le resolveId, on va enfin comprendre à quoi il sert. On regarde si l'ID du module passé en paramètre est l'ID qu'on recherche. Nous, on recherche virtual:my-module, et si c'est le cas, on renvoie cet identifiant préfixé par un antislash zéro, \0.

L'antislash zéro est simplement une convention dans Rollup pour permettre aux autres plugins, quand ils le voient, de savoir que ce module est virtuel. Ils ont besoin ou pas de le traiter en fonction de ce qu'ils font, mais ça permet rapidement de le catégoriser.

Ensuite, on fait appel à load. Si l'identifiant est égal à notre identifiant résolu, on renvoie tout simplement une chaîne de caractères qui est du JavaScript valide. On retrouve bien ce qu'on a vu dans notre navigateur : faire un module virtuel, ce n'est pas plus compliqué que ça.

Mais c'est quand même très pénible quand on en a beaucoup à faire. On a donc un plugin qui s'appelle vite-plugin-virtual, qui permet de faire exactement ça, simplement avec un dictionnaire clé-valeur.

On installe le plugin dans notre projet, puis à l'intérieur, avec un objet, une clé et une valeur qui peut être une fonction, on peut avoir des informations virtuelles dans notre projet.

Ici, par exemple, avec l'import virtual:git:commit, on peut exécuter une fonction qui va exécuter un processus pour récupérer le dernier commit. Dans votre projet, vous pouvez donc avoir accès au dernier commit pour, par exemple, l'exposer quand vos utilisateurs vous renvoient un message d'erreur, de bug, ou ce genre de choses. Vous pouvez très facilement avoir le dernier commit à l'aide d'un module virtuel.

Vous pouvez aussi récupérer des données depuis une API. Si vous avez un site statique et que vous ne voulez pas que votre site fasse une requête à chaque chargement chez votre client, vous voulez plutôt la déplacer au build time plutôt qu'au runtime.

Vous pouvez le faire avec un module virtuel : ici, avec virtual:api:data, vous allez faire une requête vers une API, récupérer le JSON et le stringifier dans un module JavaScript classique. Ensuite, si vous voulez afficher une liste, par exemple de tous vos articles de blog, c'est tout à fait possible. Comme ça, il n'y a qu'un seul appel à l'API au moment du build, et accessoirement, vous pouvez aussi cacher votre API.

Ce système, on peut se dire que c'est ultra niche, que personne ne l'utilise jamais. En fait, c'est hyper utilisé : dans le routeur de Vue, dans VitePress pour le chargement des données virtuelles, mais aussi dans les icônes pour avoir des icônes virtuelles et accéder à plus de 200000 icônes sans avoir à toutes les bundler dans votre projet. Aussi pour avoir des infos, comme on l'a vu juste avant.

Comme je vous sens hyper motivés, on va faire Vue Router. C'est le meilleur.

Dans Vue Router, on crée une application Vue. Ensuite, on crée un routeur avec Vue Router, dans lequel on fait un createRouter et on met un historique. La partie qui nous intéresse ici, c'est le chargement des routes.

On voit qu'on fait un import depuis vue-router/auto-routes, et qu'ensuite on met ces routes directement dans notre routeur. En fait, l'import auto-routes n'existe pas : c'est un import virtuel.

Derrière, un plugin Vite va résoudre ce nom, exactement comme on l'a vu tout à l'heure. C'est un plugin qui permet de faire de la virtualisation de modules.

Au moment où il voit cet identifiant, il va lire tout le répertoire avec toutes les pages .vue. Il va générer les routes, les exposer et les mettre directement dans le routeur. Ça vous permet d'avoir un routeur basé sur le système de fichiers plutôt que de devoir le configurer vous-même à la main.

En termes de DX, c'est assez magique. Au final, ça a l'air magique, mais c'est juste un module virtuel que vous pouvez réécrire vous-même assez simplement.

Qu'est-ce qu'on retient de toute cette virtualisation ? C'est utilisé absolument partout, mais surtout Vite peut répondre à des requêtes sur des modules qui n'existent pas sur le disque. Ça permet de faire plein de choses.

Pour créer ces modules, les hooks qu'on va utiliser sont resolveId et load, qu'on a vus au début. Ensuite, on peut utiliser transform pour les transformations. En tout cas, pour en créer un, c'est resolveId et load.

C'est utilisé par beaucoup de plugins pour faire de l'injection dynamique de données, de la génération de code à la volée ou plein d'autres analyses et récupérations de données. Concrètement, c'est vraiment le template à retenir : on résout l'ID avec resolveId et on charge le fichier avec load.

Mais il y a des gens qui se sont dit : « C'est super, Vite, mais ce n'est super que pour faire du front-end. En vrai, on pourrait faire plein d'autres trucs. » Dans Vite, vous avez la possibilité de faire plein d'autres choses que votre front-end avec Vue ou React.

Vous avez le HMR, qui permet de faire le remplacement de fichiers à la volée tout en gardant l'état. Vous avez toute une partie middleware qui permet notamment de créer des pages en plus via des plugins.

Par exemple, ce qu'on a vu tout à l'heure avec vite-plugin-inspect pour visualiser la pipeline, ça expose une nouvelle route grâce au middleware.

Vous avez aussi la possibilité de l'utiliser comme un command runner : à partir du démarrage de Vite, synchroniser le démarrage de plein de processus pour que tout démarre en même temps. Vous pouvez faire de la communication interprocessus, des macros, transformer du code source en amont au build time, exactement comme vous le feriez en C.

Puis des gens se sont dit : « Vite, c'est sympa pour le front-end, mais moi, j'ai carrément envie de faire un serveur, de l'utiliser pour faire du full stack. » Il y a donc des gens qui étendent Vite à travers des [inaudible] de backend.

Si vous voulez, on peut regarder le middleware, c'est plus intéressant. Là, on a un nouveau hook, configureServer, qui va recevoir le serveur de Vite, puisque, on l'a vu, Vite, c'est juste un serveur web, rien de plus.

À ce serveur web, on va pouvoir brancher de nouveaux middlewares. C'est l'interface de Node ici, il n'y a rien de sorcier.

On va regarder si l'URL, par exemple, est égale à /hello. Dans ce cas-là, on va renvoyer [inaudible]. Si l'URL ne correspond pas à ça, on fait simplement un next pour passer au middleware suivant et laisser Vite faire toute sa pipeline.

Ça vous permet, par exemple en développement, d'avoir des API fausses, dédiées uniquement au développement, sans forcément avoir besoin que le backend soit déjà prêt.

Ce que ça permet aussi, comme je vous le disais tout à l'heure avec [inaudible], c'est, au moment où vous récupérez une certaine URL, d'aller charger un répertoire. Ici, avec [inaudible], on peut prendre directement des fichiers dans le système de fichiers et les renvoyer. Vous pouvez créer une app dans votre app, la mettre dans un package et permettre à toute votre équipe de l'utiliser.

Ce qu'on retient de toute la conférence, si vous deviez avoir une seule image à garder en tête, c'est que votre navigateur va charger des requêtes : des fichiers en .css, en .vue, en ce que vous voulez. Il va tout charger, même les modules virtuels.

Chez Vite, vous avez trois hooks à retenir, resolveId, load et transform, qui permettent d'agir sur la pipeline. Là-dedans, vous avez les plugins de Vite pour rajouter des fonctionnalités, puisque tout est plugin dans Vite. Vous pouvez générer des modules avec ces fameux modules virtuels, puis vous avez plein de choses autour de la pipeline : les middlewares, l'ajout de backend et les hooks du cycle de vie de Vite.

Vite, c'est une pipeline entre vos fichiers et votre navigateur, et pour chaque requête, vous avez la possibilité de la transformer. Ce n'est pas obligatoire, mais vous pouvez le faire.

Vous pouvez créer des plugins qui permettent de générer des modules qui n'existent pas, ces fameux modules virtuels pour gérer, on l'a vu avec Vue Router, des routes, mais aussi des icônes et d'autres infos comme la version ou le dernier commit de votre projet.

Enfin, tout est extensible par un plugin. Ce qui n'existe pas dans Vite peut exister dans un plugin sans aucun problème. C'est notre petit plugin avec, par exemple, handleHotUpdate qu'on n'a pas vu, mais que je vous invite à aller explorer.

Avec tout ce qu'on a vu, vous avez globalement tout ce qu'il vous faut pour créer vos premiers plugins. Ce qu'on va voir maintenant, ce sont des trucs un peu plus avancés, mais très pratiques à avoir en tête au moment où on en a besoin.

L'ordre d'exécution des plugins, c'est l'ordre dans lequel ils ont été enregistrés. Ici, vue-plugin s'exécutera en premier, ensuite custom-plugin, puis another-plugin.

Vous pouvez avoir la main sur cet ordre en utilisant le mot-clé enforce, avec post ou pre. Ici, par exemple, another-plugin va s'exécuter en premier, ensuite vue-plugin, puis custom-plugin parce qu'il est mis en post.

Là, ça n'a pas d'intérêt parce qu'on aurait pu les réordonner, mais ça en a quand vous avez plein de plugins qui exposent des plugins, puisqu'un plugin peut exposer des plugins. Quand vous avez besoin de les réordonner, vous pouvez faire appel à ça.

Il n'y a que trois groupes : pre, rien et post, mais ça suffit largement à faire tout ce dont on a besoin. L'exemple le plus concret, c'est le plugin Vue : il va transformer votre fichier Vue en JavaScript. Vous voulez potentiellement modifier le fichier Vue avant qu'il soit transformé en JavaScript, sinon c'est assez complexe de le transformer.

La deuxième chose, avec l'arrivée de [inaudible] : comme vous avez maintenant un passage vers JavaScript, faire cette vérification implique de passer en JavaScript. Vous avez un [inaudible] à cause du transfert de données.

Ce qui est demandé maintenant, c'est simplement d'avoir des filtres en regex qui peuvent être récupérés, passés et utilisés par [inaudible] pour éviter le transfert de données entre [inaudible] et JavaScript.

Trop bien. En 45 minutes, vous avez découvert tout ce qu'il vous fallait pour faire votre premier plugin Vite. Merci à tous, c'était Estéban Soubiran.

Je vous laisse deux QR codes. Le premier, c'est pour donner votre feedback. Le deuxième, c'est parce que le talk était très théorique, pas forcément très appliqué.

Je vous offre donc 45 minutes de contenu où on crée ensemble des plugins pas à pas, petit à petit, à travers différentes vidéos. Vous scannez le QR code, vous mettez votre adresse mail et vous aurez les vidéos. Merci.
