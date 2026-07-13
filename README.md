# Atlas Mondial Interactif

Projet réalisé pour LOG3500 — Devoir 2.

## Fonctionnement

- La page permet de saisir le nom d’un pays.
- Elle interroge l’API REST Countries v5 via l’endpoint de recherche `q` avec une clé API.
- Elle affiche ensuite une fiche d’identité complète : drapeau, capitale, population, région, monnaie et langues.

## Structure

- index.html : structure HTML de la page
- style.css : styles responsive
- app.js : logique de recherche et rendu

## Remarque importante

L’API REST Countries v5 nécessite une clé API. Remplacez la clé présente dans app.js si nécessaire.
