# Syck Sai-Vhen

## 1. Diagrammes de séquence

### Connexion initiale

![Diagramme de séquence](/ReadmeIMG/Connexion-initiale.png)

---

### Gestion des salles

![Diagramme de séquence](/ReadmeIMG/gestionSalle.png)
---

### Mise à jour des actions du joueur

![Diagramme de séquence](/ReadmeIMG/MajJoueur.png)

---

### Contrôle du jeu (démarrage, reset, arrêt, difficulté, username)

![Diagramme de séquence](/ReadmeIMG/ControleJeu.png)

---

### Mises à jour du serveur vers le client

![Diagramme de séquence](/ReadmeIMG/MajServ.png)


---
## 2. Difficultés techniques et solutions
### 2.1 Gestion et refactorisation des fichiers
Certaines parties du code initial étaient trop volumineuses et difficiles à maintenir. Nous avons effectué une refactorisation en séparant les responsabilités, ce qui a permis d’obtenir un code plus modulaire, lisible et maintenable.

### 2.2  Synchronisation multi-joueur   
La synchronisation entre plusieurs joueurs sur différentes machines a été une difficulté importante.
Pour résoudre ce problème, nous avons :
relu le cours,
analysé le fonctionnement des WebSockets lors des TP,
corrigé notre implémentation en nous appuyant sur ces bases.

### 2.3 Gestion des ennemis et de leur IA
L’implémentation des ennemis et de leur intelligence artificielle a nécessité de nombreux ajustements.
Nous avons passé du temps à modifier différents paramètres (vitesse, durée des actions, comportements) afin que les ennemis paraissent cohérents et “réalistes”, tout en conservant un bon équilibrage du jeu et en évitant qu’ils soient trop faciles ou trop difficiles.

### 2.4 Mise en place des Hitbox
Déplacement du joueur et gestion des hitbox

Le déplacement du joueur a été une source de complexité, notamment à cause :

des hitbox
de la gestion combinée clavier / souris
de certains bugs d’animation

Nous avons rencontré des problèmes de collisions et de ciblage, notamment lorsque les entités visaient les bords du joueur.
Nous avons corrigé cela en faisant en sorte que les calculs se basent sur le centre du joueur, ce qui a rendu les interactions beaucoup plus fiables.

Concernant les contrôles, la gestion simultanée clavier et souris posait quelques incohérences.
Nous avons choisi une approche plus claire :

la souris sert à viser (curseur) 
le clavier permet de se déplacer
le clic gauche permet tout de même de bouger


---

## 3. Points d’amélioration / d’achèvement

### Points d’amélioration
 - Ajouter davantage d’ennemis et de boss.
 - Développer une intelligence artificielle plus avancée.
 - Ajouter des effets sonores et une bande sonore immersive pour améliorer l’expérience utilisateur.

### Points d’achèvement
- Déplacement des avatars contrôlable à la fois par clavier et souris avec choix de la direction de tir.  
- Gestion complète des ennemis, de leur IA et de leur comportement.  
- Système de bonus fonctionnel .  
- Gestion des projectiles et collisions entre joueurs, ennemis et bonus.  
- Affichage et sauvegarde du tableau des meilleurs scores (top 10) avec pseudo et date.  
- Intégration d’un boss avec IA spécifique et apparition dans la partie.  
- Mise en place d’une architecture serveur/clients via websocket.  

---

## 4. Ce dont nous sommes le plus fier

- La mise en place d’un boss qui apparaît après un certain temps et l’IA des ennemis, qui apportent du challenge et du dynamisme au jeu.  
- L’originalité et l’audace du nom du jeu, qui reflète notre identité et marque les esprits.  
- Réalisation de tout les assets du jeu par nous mêmes.