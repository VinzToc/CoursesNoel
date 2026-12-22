# 🎄 Courses de Noël

Application web installable (PWA) : total des courses de Noël et prix par personne en temps réel, export Excel.

## Vos données
Elles restent sur votre appareil : aucun serveur ne les reçoit.

| Navigateur | Enregistrement |
|---|---|
| Chrome / Edge (ordinateur, Android récent) | automatique dans un fichier `courses-noel.json` que vous créez dans l'application |
| Safari (iPhone), Firefox | automatique dans le stockage du navigateur ; copie `.json` à télécharger à la main |

Après une fermeture, le navigateur peut redemander l'autorisation d'écrire : toucher « Réactiver l'enregistrement automatique ».

## Mise en ligne avec GitHub Pages
Settings > Pages > Source : *Deploy from a branch*, branche `main`, dossier `/ (root)`.

## Installation
- Android (Chrome) : menu > Installer l'application
- iPhone (Safari) : Partager > Sur l'écran d'accueil

## Test local
`python3 -m http.server` puis http://localhost:8000

Après une modification, augmenter le numéro de version dans `sw.js`.
