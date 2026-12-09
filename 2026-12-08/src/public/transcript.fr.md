Bonsoir tout le monde, hyper content d'être là ce soir. Ça fait quelques mois que je viens, que je participe, et je suis super content de pouvoir donner un talk. Avant de commencer, pour qui est-ce la première fois à Dev With AI ?

OK, pas mal de gens. [inaudible] J'aimerais bien qu'on fasse une petite photo tous ensemble.

Trop bien. Vous êtes trop beaux.

Là, on va plutôt parler du futur et on va essayer ensemble d'établir une espèce de vision de ce à quoi pourrait ressembler le web de demain.

Ça, c'est une interface qui vous parle peut-être pas mal, parce que c'est une documentation. Je lis encore les documentations, ça m'arrive. Et de plus en plus, je vois cette barre en bas, à laquelle je peux demander des choses directement : je vais avoir un agent qui va chercher dans la documentation et qui va me répondre.

Je vais regarder l'heure, parce que sinon ça dure 40 minutes.

Ce que je trouve aussi de plus en plus, c'est que quand je travaille dans Notion, plutôt que de déplacer mes pages moi-même, je demande à un agent de le faire pour moi. Là, je vais lui demander de prendre les pages, de les trier, de les renommer et de foutre tout ça dans un tableau. Il va commencer par lire les 12 pages, créer un tableau avec des topics par page, renommer les pages et même tout trier pour moi.

Et ça va encore plus loin aujourd'hui : quand je vais sur Google, je ne m'amuse plus à scroller, à cliquer sur des liens. Je pose des questions à Google et, en attendant à peu près moins d'une seconde, j'ai une réponse.

Ce qu'on se rend compte, c'est qu'on commence de plus en plus à demander au web de faire des choses, plutôt que de les faire nous-mêmes. Et ça va même encore plus loin : sur mon site aujourd'hui, j'ai développé un MCP, je l'ai foutu en tant que plugin dans ChatGPT, et vous pouvez vous connecter à mon site.

La vidéo est un peu longue, mais il se connecte. On peut se connecter dans ChatGPT et discuter avec mon site. L'agent va vous répondre directement avec les liens, et si vous voulez lui demander un résumé, c'est aussi possible.

Vous pouvez même lui demander plein d'autres choses, de trouver par exemple précisément un article qui vous intéresse et de citer plein d'informations dessus. Il vous trouvera tout. Donc même plus besoin d'aller sur les sites.

Comment tout ça fonctionne aujourd'hui ? Parce que nous, ce qui va nous intéresser, c'est un peu le futur, donc regardons déjà comment tout ça fonctionne aujourd'hui.

Aujourd'hui, ça fonctionne avec votre navigateur, qui est ici. Si on prend l'exemple de la documentation ou de Notion, c'est comme ça que ça fonctionne : vous allez avoir votre boucle agentique qui va tourner sur le serveur distant. Vous allez avoir un MCP qui est connecté à tout ça, ou des tools directement dans la boucle agentique, peu importe, c'est la même idée, et ce sera synchronisé avec votre UI.

Globalement, c'est comme ça qu'aujourd'hui tout ça fonctionne.

Ce qu'on se rend compte, et on le voit notamment avec Google, c'est qu'aujourd'hui vous pouvez littéralement taper une question et vous aurez une réponse. C'était déjà de plus en plus le cas, mais là, c'est vrai : vous tapez une question, vous avez une réponse.

Vous pouvez aussi aller dans Google Maps. Vous avez maintenant un mode [inaudible] : vous pouvez taper le trajet que vous voulez faire ou quelles vacances vous voulez passer, et Google vous trouvera ça. Vous allez bientôt aussi pouvoir le faire dans YouTube, où il vous répondra avec des extraits vidéo.

Avec tous ces exemples, ce qu'on se rend compte, c'est que sur le web, de plus en plus, on demande au web d'agir à notre place et nous, on n'agit plus. L'objectif de ce soir, c'est de développer ensemble une vision de ce que sera le web de demain.

Il y a en gros deux visions qui ne s'opposent pas, mais qui travaillent plutôt ensemble et qui vont exister en fonction des usages et des personnes. La première, c'est celle où vous avez un agent entre vous et le web. C'est le cas avec Google, par exemple.

Quand vous faites une recherche, vous avez un agent entre vous et le web. Mais c'est aussi le cas avec les nouveaux agents qui sortent chez OpenAI, avec Dots, avec Muse qui vient de sortir en France, de Meta. Vous avez un agent entre vous et le web.

La deuxième manière de voir les choses, c'est d'avoir un agent avec nous, sur notre épaule, en tant que copilote qui va nous servir à naviguer sur le web.

Ces deux visions sont hyper importantes à avoir en tête et surtout, elles ne s'opposent pas. Elles se construisent ensemble et, en se construisant ensemble, elles font apparaître une espèce de balance entre deux choses : le reach et votre capacité de contrôle.

D'un côté, ce que vous voulez, c'est que votre site soit le plus possible visible par le monde extérieur. Mais dans le même temps, vous voulez avoir du contrôle sur ce que le monde extérieur vient récupérer sur votre site.

Par exemple, vous pouvez avoir un agent qui est directement dans votre site. La problématique, c'est qu'uniquement les gens qui sont dans l'application peuvent utiliser cet agent-là.

Vous pouvez très bien imaginer, et c'est ce qui va arriver dans quelques mois dans Chrome, ou même comme peuvent le faire aujourd'hui ChatGPT ou Claude via leurs extensions respectives, avoir un agent plutôt au niveau du navigateur, capable de discuter entre les différents onglets.

Là, vous, en tant que propriétaire du site, vous n'avez plus le contrôle de ça. Vous avez encore un peu de contrôle, parce que c'est dans le navigateur, mais pas totalement. En revanche, vous avez un peu plus de reach, parce que ça peut toucher plus de gens.

On se décale petit à petit. Là, on est plutôt sur un aspect copilote : on a un agent qui va nous aider.

Enfin, le dernier point de cette fresque, c'est d'avoir un assistant externe. Là, ce sont plutôt des cas où nous, utilisateurs sur ChatGPT, on demande des informations sur un site.

Dans ce cas-là, nous, en tant que créateurs du site, on n'a plus aucun contrôle sur comment l'agent va lire le site, ce qu'il va lire, ce qu'il va trouver. En revanche, en termes de reach, c'est maximal puisqu'on touche potentiellement tous les utilisateurs de l'assistant.

Tout l'objectif, c'est comment faire en sorte de réconcilier les deux pour offrir à notre site ce qu'on veut pour les gens qui sont plutôt sur les assistants externes, tout en offrant des agents internes aux gens qui utilisent vraiment notre site.

Qu'est-ce qu'on retient de toute cette première partie ? Finalement, aujourd'hui, on commence à exprimer des intentions sur le web et on a globalement arrêté de cliquer, de scroller et de naviguer sur le web comme on l'a fait jusqu'à présent.

On a le choix, et on peut faire les deux en réalité, de déléguer ou de collaborer avec les agents. Déléguer quand on a un agent entre nous et le web, et collaborer quand il est plutôt avec nous en même temps qu'on travaille.

On a aussi quelque chose qui commence à arriver : la séparation de l'interface et de l'exécution, puisqu'on le voit avec un MCP qui est distant. On n'a plus besoin d'interface. En tout cas, on a une nouvelle interface, plutôt adaptée aux agents qu'aux humains.

Maintenant qu'on a compris tout ça, on a dit pas mal qu'il fallait que l'agent puisse interagir avec des sites. Pour interagir avec un site, il faut déjà pouvoir le voir.

Comment un agent voit votre site web ? Il a globalement trois manières de faire. La première, c'est en faisant des screenshots.

Globalement, ça ne te va pas, ça ? C'est la pire. C'est celle qui consomme le plus de tokens, qui est la plus longue et qui est la moins précise.

La deuxième manière, c'est d'utiliser le DOM. Ça paraît être une bonne solution : ce sont des données structurées, dans lesquelles on va retrouver à peu près toutes les informations qu'on veut. Quand nous, on l'écrivait en tant que développeurs, ça permettait quand même de faire plein de choses, donc ça paraît pas mal.

Mais ce n'est pas non plus optimal, et on va le voir juste après.

La troisième solution, c'est d'utiliser l'arbre d'accessibilité, qui est beaucoup plus restreint, beaucoup plus court en termes d'informations, mais qui ne contient que celles dont on a besoin. Il est notamment utilisé par les lecteurs pour les personnes malvoyantes ou ayant besoin d'accéder au web autrement. Aujourd'hui, la plupart des agents vont privilégier ça.

[inaudible] À quoi ça ressemble, un arbre d'accessibilité ? Pas à ça.

Ça, c'est la page web de Dev With AI, dans laquelle on va retrouver, si on cherche un peu et qu'on scrolle, différents liens ici : Slack, Meetup, Live et tout. Si on scrolle un peu et qu'on cherche, on a ici le titre avec « la communauté à l'ère de l'IA » et, si on se déplace un peu, « des développeurs ».

Tout ça, c'est cool, mais on comprend tout de suite pourquoi, pour l'agent, c'est un peu pénible : il y a plein d'infos dont on se fout complètement, notamment toutes les classes. Parce que l'agent, lui, ne voit pas à quoi ça ressemble, il veut juste le contenu.

Un arbre d'accessibilité, qui est donc celui de la même page juste avant, ça ressemble à ça. On le voit tout de suite : c'est beaucoup plus facile à lire. Tout de suite, on voit où est le titre, et tous les liens juste avant, ils sont là.

On a vu comment un agent pouvait lire le web, et maintenant on peut se poser la question de comment il va agir. Parce qu'une fois qu'il a lu notre page, c'est bien qu'il puisse agir.

Pour faire ça, il peut savoir où sont les boutons et écrire un peu de JavaScript custom à chaque fois qu'il en a besoin, et pouvoir cliquer sur les boutons de lui-même, comme vous faites des tests end-to-end sur Playwright, par exemple.

Ou alors vous pouvez utiliser une nouvelle API qui s'appelle l'API WebMCP, qui permet à vos applications d'exposer des tools. Ça, c'est sa définition. Si on regarde dans la définition, on a « structured tools to AI agents ».

Normalement, ça vous rappelle un truc ? Ça vous rappelle la définition des MCP. Le WebMCP, c'est comme le MCP, c'est tout pareil, sauf que plutôt que ce soit exposé par votre serveur, c'est exposé par votre site web.

L'intérêt, c'est que derrière, un agent qui aurait besoin d'agir sur votre site, notamment quand on est en copilote, par exemple, va pouvoir le faire sans même avoir besoin de lire la page. Parce que directement, il a accès aux tools pour le faire.

À quoi ça ressemble ? Il y a deux API qui existent : la première est déclarative. Là, vous avez le formulaire qui vous permet de soumettre un talk à Dev With AI, dans lequel on va avoir de nouveaux attributs dans votre HTML.

Ce qui est bien, c'est que si jamais votre navigateur n'est pas compatible, ça ne cassera rien du tout. Ici, on voit le nom du tool, comme on a dans un MCP, et sa description. Ensuite, les champs sont récupérés automatiquement, on peut rajouter des descriptions de paramètres si jamais on en a besoin.

Puis c'est tout, et ça crée un nouveau tool qui est exposé à l'IA.

Derrière, dans l'event listener submit, par exemple, on a aussi des petites nouveautés. On va pouvoir savoir si c'est un événement qui vient d'un agent et, si c'est le cas, lui répondre pour dire à l'agent si ça s'est bien passé.

Ce qui est intéressant ici, c'est que vous avez mis quelques attributs dans votre HTML, vous avez réutilisé votre logique déjà existante dans votre application, et c'est tout. Le WebMCP vient juste wrapper des trucs qui existent déjà. C'est très simple à mettre en place.

Vous avez aussi une version plutôt impérative, dans laquelle vous allez enregistrer des tools avec du JavaScript. Imaginez : vous êtes sur une marketplace, vous avez votre agent avec vous et vous êtes sur une page qui liste plein d'articles. Votre agent, en appelant simplement ce tool, peut récupérer tous les détails.

Il n'a pas besoin de naviguer, de lire la page, de comprendre un petit peu quelles sont toutes les informations. Il appelle juste ce tool, il récupère les infos. Une fois de plus, on voit très bien que ça réutilise du code métier qui était déjà existant.

On pourrait le faire aussi pour ajouter des éléments dans le panier. Votre agent n'a même plus besoin de naviguer sur le site : il ajoute, et vous avez un panier.

On a pas mal, à la sortie de Muse notamment aujourd'hui, de sites e-commerce comme Leboncoin, Cdiscount qui se sont mis à s'intégrer. C'est ce genre d'intégrations et d'API qui sont hyper pratiques pour eux. Ça permet à un agent comme Muse, par exemple, d'aller beaucoup plus vite.

Sauf que c'est derrière un flag. Vous pouvez le mettre en place, personne ne pourra l'utiliser. Mais c'est sympa d'être un petit peu présent dans le futur.

[inaudible] On va l'activer. Maintenant que c'est activé, on peut jouer avec.

Vous me dites : « Personne ne l'utilise. » En fait, c'est faux. ChatGPT permet de jouer avec les WebMCP.

Là, on est dans l'application ChatGPT, tout ce qu'il y a de plus classique si vous utilisez ChatGPT. On a un mode work et je lui demande simplement d'aller sur code.soubiran.dev, qui est un site qui permet d'avoir des images à partir de code qu'on met dedans. Je lui ai demandé de lister s'il y avait des tools WebMCP.

Il se trouve qu'il y en a. Il en a trouvé trois : un qui permet de mettre le code dans l'éditeur de code, un qui permet de modifier les options qui sont en bas, et un qui permet de télécharger l'image.

Ce que j'ai fait ensuite, c'est que je lui ai demandé de mettre du code directement dans cette image, de changer un petit peu la couleur, le thème et ainsi de suite, puis à la fin de capturer l'image.

[inaudible] C'est rapide ? Il n'a pas eu besoin de lire la page. Il a juste appelé les différents tools et il a fait ce qu'il avait à faire.

Si demain vous voulez faire du shopping avec un assistant, il sera très content de trouver des tools plutôt que de devoir lire les milliers d'articles qu'il y a sur la page. Là, on le voit vraiment en mode assistant : il y a moi, il y a l'agent et il y a le web. On est un triptyque.

Qu'est-ce qu'on retient de toute cette première action ? Il faut rendre nos pages compréhensibles pour l'agent. On le faisait déjà avant en termes d'accessibilité pour être plus inclusifs sur le web.

Il se trouve que faire ça, c'est aussi permettre à nos agents, qui deviennent des utilisateurs largement prépondérants sur le web, d'utiliser nos outils. On peut aussi exposer, à travers le WebMCP, des actions directement de notre site. Enfin, on peut garder l'humain dans la boucle : c'est tout à fait possible, notamment quand on a besoin d'avoir des actions qui seraient plus sensibles.

Même sur le [inaudible], on peut donner accès à nos gestionnaires de mots de passe à nos agents.

Si on revient un petit peu sur le schéma qu'on avait tout au début, on a déplacé le MCP qui était juste ici dans le navigateur. Ça ne veut pas dire que tout va migrer comme ça. Ça veut juste dire que les deux vont coexister et que chacun a ses cas d'usage.

Maintenant, on peut aller encore plus loin, parce que si on reprend un petit peu ce schéma, on le voit : on a notre modèle de langage qui est sur notre service distant. Ça veut dire qu'il y a quelqu'un qui paye.

Soit c'est vous, avec un abonnement, soit c'est la personne qui opère le service. Dans les deux cas, ce n'est pas toujours agréable de payer.

Pourquoi ne pas faire tourner un peu d'inférence sur les machines des utilisateurs ? Ça rejoint notamment le talk qu'il y a eu la dernière fois sur le ML Kit dans Android.

Vous allez avoir dans Chrome une nouvelle API, qui est très loin d'être standard parce qu'ils ne sont pas tous d'accord. Chrome pousse très fort, mais Firefox freine un peu. C'est une nouvelle API qui va vous permettre de faire tourner de l'inférence, des LLM, directement sur votre machine, directement dans Chrome.

Globalement, ce que ça veut dire, c'est que ça va ressembler à ça : vous allez avoir votre boucle agentique directement dans votre navigateur, votre moteur d'inférence directement dans votre navigateur et vos tools directement dans votre navigateur.

Tout tournera en local. Ça veut dire que si vous êtes gestionnaire de site web, vous n'avez plus besoin de payer. C'est une très bonne expérience aussi pour l'utilisateur, qui peut utiliser votre site en local et faire tout ce qu'il veut directement depuis sa machine, sans forcément avoir besoin de payer un abonnement pour le faire.

Sauf qu'encore une fois, c'est derrière un flag. C'est accessible à personne, si ce n'est vous, si vous l'activez dans votre navigateur.

Il y a un autre point : aujourd'hui, il faut des machines qui sont vraiment puissantes. Dans Chrome, c'est directement Chrome qui va détecter votre catégorie de device et qui va télécharger le bon modèle.

V3, j'ai perdu le nom, mais des V3, des [inaudible] ou un truc comme ça, globalement. Sur les Intel, AMD, je ne sais pas, mais c'est à partir des Mac M2, M3 qu'on commence à taper les Gemma. [inaudible]

Ils sont cons comme leurs pieds. Mais ce n'est pas très grave. On peut quand même s'amuser un peu avec si on a notamment un Mac récent.

À quoi l'API ressemble ? Elle ressemble à ça : vous avez un nouvel objet global, vous commencez à créer une session, puis vous le promptez et vous avez du texte qui sort. C'est aussi simple que ça. En trois lignes, c'est fini.

On peut aller un peu plus loin : on peut utiliser l'AI SDK de Vercel. Ça, c'est développé par les équipes de Chrome. Vous mettez en tant que modèle browserAI, c'est lui qui s'occupe de télécharger le modèle en local, de faire en sorte que ce soit bon.

Vous pouvez utiliser ça pour vérifier si c'est compatible avec le device, quel modèle va être utilisé et ainsi de suite. Puis vous faites un prompt et vous récupérez votre texte.

Si vous allez encore un peu plus loin dans l'utilisation de l'AI SDK, vous pouvez faire en 15 lignes une boucle agentique directement dans votre navigateur, avec inférence locale. Ça, c'est super chouette. Ça n'a pas de cas d'usage parce que je suis derrière un flag, mais c'est super chouette.

[inaudible] Concrètement, à quoi ça ressemble ? Si on vient sur notre site de tout à l'heure, vous allez voir : les instructions sont horribles et il répond un peu difficilement. Il m'a fallu une bonne heure pour réussir à faire en sorte que la conversation soit bonne.

C'est notamment ce qui a été dit déjà au dernier meetup : quand vous avez trop de tools, donc à partir de six, il se perd. Quand les instructions, notamment du système d'instructions, sont trop longues, il se perd aussi. Trop long, c'est 15 lignes.

C'est très dur de les faire fonctionner, mais on sent que ça va arriver petit à petit et qu'on va finir par avoir des choses très intéressantes.

Là, on est dans un assistant qui tourne entièrement en local, avec des tools qui sont récupérés via le WebMCP. En plus, vous pouvez réutiliser ce que vous aviez déjà fait avec le WebMCP.

On lui demande de mettre en place le code. Vous voyez, il nous répond ça. Mais il a bien changé toutes les options, puis à la fin, on lui demande de télécharger l'image.

Il arrive à nous télécharger l'image sur notre machine, et moi, j'ai juste agi avec le chat.

Qu'est-ce qu'on retient de tout ça et de toutes ces 20 minutes, peut-être un peu plus ? Finalement, le web est en train d'apprendre à agir et nous, on est en train d'apprendre à donner nos intentions plutôt que de réellement naviguer comme on l'a fait jusqu'à maintenant. Peut-être que le navigateur ne sera plus un navigateur.

Il faut commencer à se poser la question de savoir si on ne peut pas exposer des compétences, des capacités de nos sites pour les agents. On le voit déjà : ChatGPT supporte déjà les WebMCP. Cloudflare, avec son Browser Run, permet aussi d'utiliser les WebMCP.

C'est très pratique quand vous construisez des agents dans ces écosystèmes-là. Vous allez aussi devoir vous poser maintenant la question d'où tourne la boucle agentique : sur le device de l'utilisateur, sur votre serveur, et peut-être même les deux.

Merci à tous, c'était Estéban Soubiran. Je suis agent builder chez Takima, je crée pas mal de projets pour faire plein de trucs. Vous avez ma newsletter et, si vous voulez laisser un petit feedback, c'est juste ici.

Merci. Je crois que j'ai beaucoup dépassé.

Merci, merci. Oui, question.

[inaudible] J'ai trouvé le meetup grâce à ChatGPT. Niveau authentification, comment est-ce qu'il gère ? Est-ce que c'est la même chose que le MCP ? Parce que le MCP, il y a beaucoup…

Sur le WebMCP ? Ouais. Comme c'est dans ton navigateur, ça réutilise tout ce qu'il y a déjà dans ton navigateur. Comme si c'était toi qui cliquais, mais c'est un agent.

OK. Troisième point : au niveau de la publicité, parce qu'il y a beaucoup de sites internet qui n'existent que grâce à la publicité, comment ça va se passer maintenant ? Si vous avez une réponse ou une idée, mais c'est vrai que c'est chaud pour eux.

Sur les slides, c'est du Slidev et tout est open source sur mon GitHub. Sur la partie pub, je n'en sais absolument rien, puisque même Google est en train de développer une interface de Google qui pourrait être le futur de Google, sur laquelle ce ne sont que des chats et vous n'avez que Google Assistant.

Pour l'instant, il n'y a pas de pub dans ce truc-là. C'est une grande question et je n'en sais rien du tout.

[inaudible] Ça va vraiment disparaître de l'écosystème et être remplacé par une couche IA qui va vraiment aller chercher l'information, comme il le fait dans le chat ?

Il y a eu, pendant un temps, et c'est un peu la vision que j'avais, cette idée que tout va devenir un chat. Tout va devenir une espèce de textbox et, sur tous les sites où vous allez arriver, ce sera juste une textbox. Dans les faits, ce ne sera pas le cas, parce que vous devez parler à plusieurs catégories de personnes.

Aujourd'hui, faire connecter un MCP à monsieur et madame Tout-le-Monde, c'est inenvisageable. Par contre, faire utiliser à monsieur et madame Tout-le-Monde l'application ChatGPT et dire à l'agent « utilise le site », et sur le site, vous, en tant que développeurs, vous avez mis vos WebMCP, ça, c'est beaucoup plus naturel.

Les interfaces vont évoluer, c'est sûr, mais il va rester des interfaces autres que juste des textbox. [inaudible]

On verra, c'est une vision, donc on verra. D'autres ?

Je vais te poser la question par rapport au WebMCP : est-ce que tu penses que les CAPTCHA vont disparaître ? Tu prends un CAPTCHA DataDome : est-ce que tu penses que ça va changer des choses ?

La question est marrante parce qu'au moment où Dots a été introduit, si vous êtes dans votre Dots, votre assistant, il y a un petit check : « Bypasser les CAPTCHA ». Voilà, c'est bon, la boucle est bouclée, il n'y a plus besoin de CAPTCHA.

Non, c'est une vraie question sur les CAPTCHA, et c'est pour ça, notamment, qu'on a besoin de cette couche d'intégration entre le système agentique, qui est un utilisateur mais pas vraiment, et les sites web tels qu'on les connaît. Comment des solutions comme DataDome vont vivre, ça, je n'en sais rien.

Quand tu essaies d'automatiser des choses dans ton navigateur avec un agent qui tourne même sur ta machine, qui essaie juste d'ouvrir un navigateur, Google le détecte tout de suite, il ne veut pas te laisser te connecter. ChatGPT, par exemple, tu as le CAPTCHA de Cloudflare en boucle, tu ne peux rien faire du tout. Il est obligé de passer par ta propre session, ton navigateur directement installé sur ta machine.

C'est une bonne question, mais je pense que les réponses sont dans le WebMCP.

Vous avez une autre question ?

Il y a une partie où il fallait activer les WebMCP, je pense. C'est dans Chrome, c'est ça, qu'on peut les activer ?

Tu cherches WebMCP et tu peux l'activer.

[inaudible] D'exposer la fonctionnalité WebMCP qui pourrait être consommée par un agent type ChatGPT, etc. Dans ce cas-là, à quoi sert le navigateur en local ?

Si tu passes par le navigateur dans l'application ChatGPT, le flag est déjà activé et ChatGPT est capable d'utiliser ce qu'il faut. La question, c'est à quoi sert le flag ?

Oui, dans quel cas on l'active ou pas ? Parce que si on a un ChatGPT, on peut utiliser des WebMCP.

C'est juste que les flags dans Chrome permettent simplement aux équipes de Chrome de développer des features, à nous en tant que développeurs de les tester et de commencer à mettre en place ce qu'il faut sur nos différents sites. Derrière, eux, ils ouvriront le flag à tout le monde.

C'est aussi au niveau local, on pourra vraiment faire de la logique directement avec des applicatifs sans avoir un agent ?

Mais pas qu'au niveau local : si tu actives le flag dans ton Chrome et que tu vas sur code.soubiran.dev, ce que j'ai montré tout à l'heure, tu auras les WebMCP qui seront disponibles, tu auras l'assistant qui sera disponible, alors que le site est en production. [inaudible]

Une dernière au fond, et après je serai là avec une bière et vous pouvez venir me parler.

Bonjour, merci beaucoup pour la présentation. Je voulais te demander par rapport au WebMCP et à l'accessibility tree. Je voulais juste vérifier, et corrigez-moi si je me trompe, mais ce que j'ai compris, c'est que c'est le WebMCP qui permet [inaudible].

[inaudible] C'est le WebMCP qui permet juste à l'agent de le voir ? L'arbre d'accessibilité existe déjà dans son navigateur ?

Tu vas ici, état, accessibilité, et là tu peux voir l'arbre d'accessibilité. C'est juste une autre manière de rendre ton DOM.

Mais ça n'a rien à voir avec le WebMCP. La liseuse va lire tout ce texte-là.

Voilà, merci [inaudible] !
