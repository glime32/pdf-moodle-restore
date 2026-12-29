<p align="center"><img src="docs/banner-pdf-moodle-restore.png" alt="PDF Moodle Restore" width="100%"></p>

<p align="center"><img src="https://img.shields.io/badge/browser-Chromium%20%C2%B7%20Helium-000000?style=flat-square" alt="browser"> <img src="https://img.shields.io/badge/manifest-v3-610089?style=flat-square" alt="mv3"> <img src="https://img.shields.io/badge/Moodle-Universit%C3%A9%20de%20Montpellier-f98012?style=flat-square" alt="moodle"> <img src="https://img.shields.io/badge/license-MIT-610089?style=flat-square" alt="license"></p>

<p align="center"><a href="README.md">🇬🇧 English version</a></p>

**Tes PDF Moodle rouverts tout seuls après un redémarrage du navigateur.** Pour [Helium](https://github.com/imputnet/helium) ou tout navigateur Chromium avec l'extension *PDF Viewer* (pdf.js), sur le Moodle de l'Université de Montpellier.

## Le problème

Après un redémarrage, le navigateur restaure les onglets PDF Moodle… mais la session Moodle est perdue. Le lecteur PDF reçoit la page de connexion au lieu du PDF, donc tous les onglets sont vides.

## Ce que fait l'extension

<p align="center"><img src="docs/pdf-moodle-flux.png" width="100%" alt="fonctionnement"></p>

Au démarrage, si des PDF Moodle sont ouverts et que tu n'es plus connecté (et que l'extension *Nouvel onglet*, si elle est là, n'a pas pu te connecter sans rien afficher) :

1. elle ouvre directement la page de connexion CAS au premier plan (les onglets que ton lecteur PDF peut afficher depuis une copie locale ne comptent pas) ;
2. Bitwarden remplit l'identifiant et le mot de passe, l'extension clique sur « Se connecter » ;
3. dès que Moodle renvoie un PDF, elle ferme l'onglet CAS, **revient sur ton onglet** et recharge les PDF sur place.

**Aucun mot de passe n'est stocké par l'extension** : c'est Bitwarden qui remplit. Garde-fous : un essai de connexion max toutes les 30 s (pas de spam si le mot de passe est faux), rien n'est envoyé si tu tapes toi-même ou si CAS affiche une erreur, abandon au bout de 2 minutes, et la page CAS est rechargée si le Wi-Fi n'était pas encore prêt au démarrage.

## Installation

**Télécharger :** [dernière version](https://github.com/glime32/pdf-moodle-restore/releases/latest), prêt à servir.

```bash
curl -fsSL https://raw.githubusercontent.com/glime32/pdf-moodle-restore/main/install.sh | bash
```

Puis, **la première fois seulement** : `chrome://extensions` → Mode développeur → Charger l'extension non empaquetée → `~/extensions/pdf-fix`.

**Réglages Bitwarden** : Remplissage automatique → *Remplissage automatique au chargement de la page* activé ; Sécurité → *Délai d'expiration du coffre* : Jamais (sinon le coffre est verrouillé au démarrage).

## Mises à jour

`install.sh` crée un timer systemd utilisateur qui fait `git pull` à l'ouverture de session puis toutes les heures. L'extension voit la nouvelle version sur le disque et se recharge toute seule.

```bash
systemctl --user status pdf-moodle-restore-maj.timer
```

## Journal

L'extension garde un petit journal local (session déjà ouverte ou non, onglet CAS ouvert, durée, erreurs) pour comprendre une connexion ratée. Ni adresse, ni identifiant, ni titre de page, et rien ne sort du navigateur. Si un hôte natif `com.glime.journaux` est installé, les lignes vont dans un fichier au lieu du stockage de l'extension ; sans lui, tout marche pareil.

## Désinstaller

```bash
systemctl --user disable --now pdf-moodle-restore-maj.timer
rm ~/.config/systemd/user/pdf-moodle-restore-maj.*
rm -rf ~/extensions/pdf-fix
```

Puis retirer l'extension dans `chrome://extensions`. Pour une autre université : changer les adresses de Moodle et de CAS dans `background.js`, celle de Moodle dans `manifest.json`, et le texte du bouton CAS dans `login.js`.
