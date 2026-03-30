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
Certaines parties du code initial étaient trop volumineuses et difficiles à maintenir. La refactorisation a été longue et complexe, mais elle nous a permis de structurer le projet de manière plus modulable et claire. 

### 2.2 Synchronisation multi-joueur
La mise en place du mode multi-joueur sur plusieurs machines a posé des difficultés, nous avons rélglé notre problème en relisant le cours. 

### 2.3 Gestion des ennemis et de leur IA
L’implémentation des ennemis et de leur intelligence artificielle a nécessité plusieurs ajustements pour équilibrer la difficulté et faire en sorte que leurs pattern soit bien respecté.

### 2.4 Déplacement du joueur
Permettre un déplacement fluide à été complexe, les hitbox nous on posé des problème, par exemple, nous avons fait en sorte que les entité vise le centre du personnage au lieu des bords.

---

## 3. Points d’amélioration / d’achèvement

### Points d’amélioration
- Ajouter plus d'enemis, boss, etc.
- Implémenter une IA plus dévelloppé.
- Ajouter des effets sonores et une bande sonore immersive pour renforcer l’expérience de jeu.  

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