<img src="header.jpg">


## Sommaire <!-- omit in toc -->
- [A. Objectif](#a-objectif)
- [B. Arborescence](#b-arborescence)
- [C. Fonctionnalités](#c-fonctionnalités)
	- [C.1. Page d'Accueil / formulaire de connexion](#c1-page-daccueil--formulaire-de-connexion)
	- [C.2. Jeu](#c2-jeu)
		- [Ennemis](#ennemis)
		- [Bonus](#bonus)
		- [Avatar](#avatar)
	- [C.3. Écran "Rejouer"](#c3-écran-rejouer)
	- [C.4. Tableau des meilleurs scores](#c4-tableau-des-meilleurs-scores)
	- [C.5. Crédits](#c5-crédits)
- [D. Précisions techniques](#d-précisions-techniques)
	- [D.1. Stack technique](#d1-stack-technique)
	- [D.2. Déplacement](#d2-déplacement)
	- [D.3. Design / UI](#d3-design--ui)
- [E. Pistes d'amélioration](#e-pistes-damélioration)
- [F. Critères d'évaluation](#f-critères-dévaluation)
- [G. Modalités de rendu et deadline](#g-modalités-de-rendu-et-deadline)
	- [G.1. Date de rendu](#g1-date-de-rendu)
	- [G.2. Rapport](#g2-rapport)
	- [G.3. Soutenance](#g3-soutenance)
- [H. Tips](#h-tips)
- [I. Questions](#i-questions)


## A. Objectif
**Au cours de cette SAÉ vous aurez à réaliser un jeu en ligne multi-joueur de type "shoot them up".**

Ce projet sera réalisé par équipe de 3 étudiant·es.

> ℹ️ _Des équipes de 4 pourront être exceptionnellement acceptées sous réserve de possibilité par rapport à l'effectif total de votre groupe TP (les équipes de 1 ou 2 ne sont pas autorisées...). Attention cependant car nous serons plus exigeants pour des équipes de 4, la grille d'évaluation sera plus sévère et une attention toute particulière sera portée à la bonne répartition du travail !_

## B. Arborescence
Le jeu sera composé au minimum de 5 vues :
```
Accueil / formulaire de connexion
	├─ Jeu
	│  └─ Écran "rejouer"
	├─ Tableau des meilleurs scores
	└─ Crédits
```

Si vous pensez à des vues supplémentaires que vous trouveriez pertinentes, vous pouvez tout à fait en ajouter.

## C. Fonctionnalités

### C.1. Page d'Accueil / formulaire de connexion
Sur la page d'accueil on doit pouvoir voir :
- **un formulaire de connexion** permettant de choisir un pseudo (_vous pouvez éventuellement permettre à la personne qui va jouer de choisir d'autres options comme par exemple sa couleur, une image pour représenter son "personnage" dans le jeu, etc._)

- **la possibilité de rejoindre une partie en cours (co-op) ou de démarrer une nouvelle partie**

- **la difficulté** du jeu (nombre de vies, nombre d'ennemis..)

### C.2. Jeu

**Le jeu se présente sous la forme d'un plateau, en deux dimensions, sur lequel on peut déplacer un avatar. Le background du jeu peut être mobile ou pas.**

#### Ennemis
Sur le plateau de jeu apparaissent des ennemis que l'on doit éviter. Les ennemis évoluent au fur et à mesure de l'avancée dans le jeu pour augmenter progressivement la difficulté. Il faudra faire évoluer :
- leur rythme d'apparition (délai entre l'apparition de deux ennemis)
- leur façon de se déplacer (trajectoire, vitesse)
- leur capacité ou non à tirer des projectiles plus ou moins difficiles à éviter par les joueur·euses

#### Bonus
Des bonus qui permettent d'améliorer les chances du personnage (invincibilité, nouvelles armes, nouvelles vies...) apparaissent également dans le jeu.

#### Avatar

**Chaque joueur ou joueuse peut déplacer son avatar sur l'écran à l'aide de la souris ou du clavier** (cf. chapitre [D.2. Déplacement](#d2-déplacement)) :
- si son avatar passe au dessus d'un bonus, il récupère la capacité correspondant
- si son avatar entre en collision avec un ennemi, les deux sont détruits et le joueur perd une vie. S'il n'a plus de vie, le jeu s'arrête et on arrive sur la vue "rejouer"
- si son avatar reçoit un tir d'un ennemi, il perd une vie. S'il n'a plus de vie, le jeu s'arrête et on arrive sur la vue "rejouer".
- si son avatar entre en collision avec un partenaire (autre joueur·euse), aucun des deux ne perd de vie

L'avatar peut aussi tirer sur les ennemis et les détruire plus ou moins facilement. La nature de son tir et son mode de fonctionnement dépend des bonus récupérés.

### C.3. Écran "Rejouer"

L'écran "Rejouer" affiche un message indiquant à l'utilisateur.rice :
- **le temps** pendant lequel il a survécu
- **le nombre d'ennemis abattus**
- **un "score"** calculé sur la base des deux critères ci-dessus (_règle de calcul de votre choix_)
- **un bouton** permettant de rejoindre à nouveau la partie en repartant du départ

### C.4. Tableau des meilleurs scores

Cet écran permet de consulter l'historique des 10 meilleurs scores réalisés par les joueuses et joueurs, affichés par ordre décroissants (_le plus grand en premier_).

Pour chaque ligne du tableau de score on a :
- le pseudo
- le score
- la date


### C.5. Crédits

Sur cet écran vous présentez les membres de votre équipe. Pour chaque membre, vous devez indiquer :
- prénom
- nom
- groupe
- surnom
- jeu vidéo préféré
- pourcentage de la note du groupe qui lui sera attribué en fonction de son implication dans le projet
	> ⚠️ _En cas de désaccord -ça peut arriver- signalez le simplement à votre encadrant·e de TP et nous arbitrerons._

## D. Précisions techniques

### D.1. Stack technique
Comme expliqué en amphi, vous devrez utiliser pour ce jeu :
- une balise canvas
- un serveur Node.js avec Socket.io
- des tests unitaires

Plutôt que de foncer tête baissée dans chaque sujet dès le lancement de la SAÉ, nous vous conseillons plutôt :
- **D'avancer au rythme des cours, TD et TPs encadrés.**

	**Vous allez notamment démarrer par un TD de gestion de projet** pour vous aider à organiser la production de votre jeu, le découper en tâches, etc. Cela vous aidera par la suite à répartir les tâches et à suivre l'avancement du développement.

	**Vous aurez aussi des TP "techniques".** Au moment de la publication de ce sujet, aucun de ces TP "technique" n'est encore passé, attendez-donc le premier TP (_sur le `canvas`_) avant de commencer à coder. Cela vous permettra de démarrer la partie "front" de votre jeu en suivant les bonnes pratiques et en évitant les pièges classiques dans lesquels tombent souvent les débutants.

	> 💡 _Si vous souhaitez faire de la veille technique sur les différents sujets en amont des TD/TP pas de soucis bien sûr, mais évitez d'intégrer vos découvertes dans votre projet avant le cours/TD/TP correspondant pour ne pas avoir à "défaire" ce que vous avez fait !_

- **De profiter du temps que vous avez de disponible pour commencer à réfléchir** à la structure de votre projet, les règles du jeu que vous voulez proposer, le nom de votre jeu, le design de l'interface et des différents éléments, le contenu de l'écran "Crédits", la répartition des tâches et/ou pair programming, etc.

### D.2. Déplacement

**Le déplacement de l'avatar se contrôle à l'aide de la souris ou du clavier** (_les deux doivent être possibles_).

**Si la personne qui joue choisi un déplacement avec la souris,** c'est la position du curseur de la souris par rapport à celle de l'avatar qui détermine la direction et la vitesse de déplacement :
- si la souris est à droite de l'avatar, il se déplace vers la droite, si elle est à gauche, l'avatar se déplace à gauche, etc.
- il est possible de contrôler la direction de déplacement à 360° et pas seulement sur les 4 points cardinaux
- plus le curseur de la souris est proche de l'avatar plus celui-ci ralentit, plus le curseur s'éloigne plus l'avatar accélère.

**Si il/elle choisi un déplacement avec le clavier,** c'est l'appui sur les flèches gauche ⬅️ /droite ➡️ / haut ⬆️ / bas ⬇️ (ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd>) qui permettent de contrôler la direction de déplacement :
- il est possible d'appuyer en même temps sur plusieurs touches pour se déplacer en diagonale
- la vitesse de déplacement de l'avatar dépend de la durée d'appui sur les touches (effet d'inertie/accélération)
- lorsqu'on relâche les touches, l'avatar continue de se déplacer pendant un court instant dans la même direction (inertie/décélération)

**Dans les deux cas :**
- la vitesse de l'avatar sera limitée à un maximum fixé par vous selon la jouabilité désirée.
- le déplacement de l'avatar ne pourra pas se faire au delà au limites de l'écran de jeu (_il n'est pas possible de sortir du cadre_)

### D.3. Design / UI
**Vous êtes libres du design de votre application.** Si vous êtes en manque d'inspiration, vous pouvez tout à fait vous inspirer de jeux ou de sites grand public.

En ce qui concerne les styles CSS vous avez le choix d'utiliser un framework CSS, un préprocesseur CSS (Sass, less) ou de partir de zéro.

Même si le but est d'évaluer vos compétences en développement JS, nous savons tous et toutes qu'une application, même la meilleure, si elle n'a pas **une interface agréable** n'aura pas le succès qu'elle mérite. Ici votre public, c'est nous, et nous ne sommes pas spécialement bon public, justement. Nous porterons donc une attention particulière à la qualité de mise en page et au design de votre jeu !

> ⚠️ 🤖 _**Pour autant, nous déconseillons vivement l'utilisation d'IA génératives** pour la création des éléments graphiques de votre jeu car ces IAG s'appuient sur le pillage du travail d'artistes sur lequel elles ont été entraînées sans le consentement ni la rémunération de ces dits-artistes. **Nous privilégieront donc dans la notation les équipes qui ont travaillé avec leurs mains et leur cerveaux à l'élaboration d'un design original de leur jeu, sans IAG.**_
>
> _Si vraiment vous ne vous sentez pas l'âme d'un artiste, vous pouvez trouver facilement sur le net des ressources libres de droit et gratuites, créées par des vrais graphistes, par exemple sur [itch.io](https://itch.io/game-assets/free/lang-fr), [gamemaker](https://gamemaker.io/fr/bundles) ou [plein d'autres](https://www.rokoko.com/fr/insights/top-9-game-asset-sites-free-2d-3d-game-assets)._

## E. Pistes d'amélioration
Si vous avez besoin d'idées pour rendre votre jeu encore meilleur, voici quelques pistes d'amélioration :
- permettre de jouer sur téléphone avec l'orientation du téléphone / gyroscope  (cf. [le mdn](https://developer.mozilla.org/fr/docs/Web/API/Device_orientation_events/Detecting_device_orientation))
- ajouter des effets sonores dans le jeu (quand on récupère un bonus, quand on tue un ennemi, etc.)
- ajout de niveaux
- ...

## F. Critères d'évaluation
Vous serez évalués sur :
- le respect du cahier des charges
- la qualité du code de votre application ([DRY](https://fr.wikipedia.org/wiki/Ne_vous_r%C3%A9p%C3%A9tez_pas), [YAGNI](https://fr.wikipedia.org/wiki/YAGNI), [KISS](https://fr.wikipedia.org/wiki/Principe_KISS))
- le découpage des issues / milestones
- la beauté de votre log Git et la participation des différents membre de l'équipe
- les tests
- les performances
- la propreté du design de votre application et son ergonomie
- l'absence de similitudes avec le code des autres équipes ou du code trouvé en ligne
- votre capacité à prouver votre maîtrise du code que vous avez produit 🤖
- la tête du client

> ℹ️  _L'ordre d'apparition des différents points ci-dessus n'est pas en rapport avec le nombre de points qu'ils pèsent dans la note finale._

## G. Modalités de rendu et deadline
**Vos projets sont à développer dans un repo qui a été créé spécialement pour vous dans : https://gitlab.univ-lille.fr/jsae/2025-2026/projets/**

Dans ce dossier figure un sous-dossier pour chaque groupe TP (G,H,I) et dans chacun de ces sous-dossier se trouvent des repo pour chaque équipe (equipe-1, equipe-2, equipe-3).

Lors du premier TD de gestion de projet une personne parmi chaque équipe se verra donner les droits Maintainer sur le repo de son équipe. Elle devra ensuite donner à son tour les droits aux autres membres de son équipe.

> ℹ️ _Pas besoin d'ajouter les droits pour l'équipe enseignante, nous avons déjà accès à tous les repos._

> ⚠️ _**Attention :** hormis les enseignant·es, seuls les membres de votre équipe doivent avoir accès à ce repo !_

### G.1. Date de rendu
Vos derniers commits sur le projet doivent être faits **avant le 30 mars à 20h00**.

Tout commit passé cette date ne sera **PAS** pris en compte.

### G.2. Rapport
Votre dépôt doit contenir un fichier `README.md` avec les éléments suivants :
- Des diagrammes de séquence pour expliquer les échanges entre le client et le serveur via les websocket
- Expliquez les difficultés techniques auxquelles vous avez été confrontés et comment vous les avez surmontées
- Indiquez les points d'amélioration/d'achèvement de votre projet
- Enfin, expliquez ce dont vous êtes le plus fier/fière

### G.3. Soutenance
**Vos projets seront présentés en soutenance le 31 mars 2026** \
L'heure de passage de votre équipe vous sera notifié par email.

Lors de cette soutenance, nous reprendrons les points précisés dans ce cahier des charges, et vérifierons leur fonctionnement.


## H. Tips

- **Commencez par choisir un nom de jeu qui impressionne** et marque les esprits
- **Utilisez ensuite le système d'issues (tickets) et de milestones (jalons) de gitlab pour lister toutes les tâches à réaliser** et vous répartir ainsi le travail, ainsi que cela vous sera présenté en TD de gestion de projet.

	Veillez à créer des issues suffisamment **précises** : une grosse issue trop vague avec comme intitulé juste `"jeu"` ne va pas vous aider à répartir le travail, au contraire de tâches plus "fines" comme par exemple `"contrôle orientation déplacement"`, `"contrôle vitesse déplacement"`, `"affichage bonus"`, `"détection collision bonus"`, etc. vous permettront de travailler en parallèle sur plusieurs sujets.

	Nous vous recommandons d'utiliser ensuite la page "Issues" > "Board" qui offre un tableau kanban ("à la Trello") pour suivre l'affectation et l'avancement des tickets.

- **Pour simplifier le setup de votre projet** (_configuration de vite, prettier, etc._) **le plus simple est probablement de repartir du code de vos TPs** puis de le **nettoyer** pour enlever les éléments inutiles

	> ℹ️ _N'oubliez pas que nos TPs contiennent des fichiers de configuration qui sont cachés ( `.vscode`, `.prettierrc`, ...) et qu'un copier/coller depuis l'explorateur de fichier peut facilement "oublier" ces fichiers. Faites attention en particulier à ne pas oublier le fichier `.gitignore` (ça devrait vous permettre d'éviter de commit par erreur le dossier `/build` ou -pire- le dossier `/node_modules`_ 😬 _)._

	> ⚠️ _**ATTENTION** en revanche à ne **SURTOUT PAS** copier le dossier `.git` d'un TP dans votre nouveau projet !_

## I. Questions

En cas de questions, n'hésitez pas à nous en faire part par email ou lors des séances TP.

(_notez qu'il est possible que ce sujet évolue au fur et à mesure de l'avancée de la SAÉ, si c'est le cas vous serez aussi prévenu·es par email_)

C'est parti !

<img src="https://media.giphy.com/media/ztujni1w6RR96/giphy.gif">
