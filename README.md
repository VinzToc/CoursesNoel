# 🎄 Courses de Noël

Application web installable (PWA) : total des courses de Noël et prix par personne en temps réel, export Excel.

## Vos données
Elles restent sur votre appareil, sauf si vous reliez un classeur Google Sheets (facultatif, voir plus bas).

| Navigateur | Enregistrement |
|---|---|
| Chrome / Edge (ordinateur, Android récent) | automatique dans un fichier `courses-noel.json` que vous créez dans l'application |
| Safari (iPhone), Firefox | automatique dans le stockage du navigateur ; copie `.json` à télécharger à la main |

Après une fermeture, le navigateur peut redemander l'autorisation d'écrire : toucher « Réactiver l'enregistrement automatique ».

## Google Sheets
1. Ouvrir le classeur, puis **Extensions > Apps Script**.
2. Remplacer le contenu de `Code.gs` par celui de [`apps-script/Code.gs`](apps-script/Code.gs), puis enregistrer.
3. Choisir la fonction **installer** et cliquer sur **Exécuter**. Autoriser le script, puis copier la clé affichée dans le journal. Les onglets `Achats` et `Réglages` sont créés.
4. **Déployer > Nouveau déploiement > Application Web** : exécuter en tant que *Moi*, accès *Tout le monde*. Copier l'adresse qui finit par `/exec`.
5. Dans l'application, saisir l'adresse et la clé, puis **Connecter**. À faire sur chaque appareil.

Ne publiez ni la clé ni l'adresse : ensemble, elles permettent de lire et de modifier la liste.
Après une modification du script : **Déployer > Gérer les déploiements > Modifier > Nouvelle version**.

## Mise en ligne avec GitHub Pages
Settings > Pages > Source : *Deploy from a branch*, branche `main`, dossier `/ (root)`.

## Installation
- Android (Chrome) : menu > Installer l'application
- iPhone (Safari) : Partager > Sur l'écran d'accueil

## Test local
`python3 -m http.server` puis http://localhost:8000

Après une modification, augmenter le numéro de version dans `sw.js`.
