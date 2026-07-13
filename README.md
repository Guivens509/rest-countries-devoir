# Atlas Mondial Interactif

Projet réalisé pour LOG3500 — Devoir 2.

## Objectif

Cette application permet de rechercher un pays et d’afficher une fiche d’identité avec :
- drapeau
- capitale
- population
- région
- monnaie
- langues

Le projet illustre aussi comment contourner une restriction CORS et protéger une clé API côté serveur.

## Pourquoi utiliser un serveur Node ?

REST Countries v5 exige une clé API envoyée via un en-tête `Authorization`.
En mode navigateur seul, la requête vers l’API peut être bloquée par les règles CORS et expose la clé côté client.

Pour cette raison, `app.js` joue le rôle de :

- serveur web local sur `http://localhost:3000`
- proxy API pour l’appel à REST Countries v5
- point d’entrée principal de l’application

La page côté client ne communique donc qu’avec le serveur local, qui transmet ensuite la requête sécurisée à l’API externe.

## Comment ça marche

1. L’utilisateur saisit un nom de pays dans le formulaire.
2. Le navigateur envoie la requête à `http://localhost:3000/country?name=...`.
3. Le serveur Node dans `app.js` récupère le pays via REST Countries v5.
4. Le serveur ajoute l’en-tête `Authorization` avec la clé API.
5. Le résultat est renvoyé au navigateur et affiché sous forme de carte responsive.

## Structure du projet

- `app.js` : serveur Node + proxy API
- `index.html` : structure HTML de la page côté client
- `css/style.css` : styles CSS responsive
- `js/main.js` : logique d’interaction et requête vers le proxy local

> Note : le serveur Node sert désormais les fichiers statiques `index.html`, `css/style.css` et `js/main.js`. Cela clarifie la séparation client/serveur et évite de mélanger HTML/CSS dans le code serveur.

## Lancer le projet

1. Ouvrir un terminal dans le dossier du projet.
2. Exécuter `node app.js`.
3. Aller sur `http://localhost:3000` dans le navigateur.

## Remarques importantes

- L’API REST Countries v5 nécessite une clé API valide.
- La clé est configurée dans `app.js` via la constante `API_KEY`.
- Si la clé change, remplacez-la dans `app.js`.

## Responsive et design

Le rendu est conçu pour être lisible sur mobile et desktop :
- formulaire et bouton empilés sur petit écran
- carte pays en une colonne sur mobile
- champs `dt` / `dd` alignés pour une lecture claire
