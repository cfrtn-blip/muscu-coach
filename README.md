# Muscu Coach

Carnet d'entraînement et coach sportif personnel — musculation (Push / Pull /
Legs, hypertrophie) et course à pied, **100 % hors ligne**, pensé pour
l'utilisation sur iPhone à l'Espace Sportif Pontoise.

Aucun compte, aucun serveur, aucune API distante : toutes les données restent
sur l'appareil (IndexedDB).

## Fonctionnalités

- **Accueil** : prochaine séance, calendrier de la semaine, volume
  musculaire et distance courue de la semaine, dernière séance, records
  personnels, bouton de démarrage rapide.
- **Programme** : planning hebdomadaire modifiable (jour ↔ type de séance),
  détail des 3 séances Push/Pull/Legs (exercices, séries, répétitions,
  repos, échauffement), objectif course hebdomadaire, bibliothèque
  d'exercices filtrable par groupe musculaire (illustration, muscles
  sollicités, matériel, exécution, erreurs à éviter, alternatives).
- **Entraîner** : mode séance guidée — échauffement, recommandation de
  charge par double progression, saisie/édition/suppression de chaque
  série (poids, reps, RIR), navigation entre exercices, chronomètre de
  récupération (auto-démarrage configurable, son + vibration, hors ligne),
  sauvegarde automatique après chaque série, abandon de séance avec
  conservation des données ; enregistrement des sorties de course
  (distance, durée, allure calculée automatiquement, ressenti).
- **Progression** : filtres temporels (1/3/6 mois, tout), nombre de
  séances, volume total, distance courue, courbe de charge par exercice,
  volume par séance, volume par groupe musculaire, évolution des sorties
  de course, records personnels, historique complet des séances.
- **Profil** : informations de profil, objectif course, réglages du
  chronomètre, journal facultatif piscine/sauna (séparé des statistiques
  de musculation), export JSON (sauvegarde complète), export CSV
  (séances + courses), restauration depuis une sauvegarde JSON,
  suppression des données avec double confirmation.

Le programme utilise exclusivement le matériel disponible à l'Espace
Sportif Pontoise (haltères, kettlebells, banc, banc de développé avec
assistance, butterfly, machine d'extension de cuisses, poulie) et des
exercices au poids du corps. Chaque séance dure entre 50 et 55 minutes,
échauffement compris.

## Stack technique

React + TypeScript + Vite, Tailwind CSS, Dexie (IndexedDB), Recharts,
`vite-plugin-pwa` (service worker + manifest). Aucune dépendance à un CDN,
aucune police ni image chargée depuis Internet au moment de l'utilisation :
tout est packagé dans le build.

## Développement

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Installation sur iPhone

1. Ouvrir l'URL de l'application dans **Safari** sur l'iPhone (pas Chrome :
   seul Safari permet l'installation PWA complète sur iOS).
2. Attendre le chargement complet de la page au moins une fois, avec une
   connexion Wi-Fi ou données mobiles — c'est à ce moment que toutes les
   ressources (code, styles, icônes) sont mises en cache par le service
   worker.
3. Appuyer sur le bouton **Partager** (carré avec flèche vers le haut).
4. Choisir **Sur l'écran d'accueil**, puis **Ajouter**.
5. L'icône « Muscu Coach » apparaît sur l'écran d'accueil. L'app s'ouvre
   alors en plein écran, comme une app native.

### Vérifier la mise en cache initiale

Avant de couper le réseau, rouvrir l'app une seconde fois (toujours avec
réseau) pour laisser le service worker terminer la mise en cache de toutes
les ressources. Ensuite, activer le mode avion et relancer l'app depuis
l'écran d'accueil : elle doit s'ouvrir et fonctionner normalement (ce
comportement a été testé en conditions réelles : navigation entre les 5
onglets, démarrage d'une séance, saisie de séries, tout fonctionne sans
réseau une fois l'installation effectuée).

## Sauvegarde et restauration des données

Toutes les données (séances, courses, récupération, profil, planning)
vivent uniquement dans l'IndexedDB de l'appareil. Elles survivent à la
fermeture de l'app, mais **pas** à une désinstallation ou à un effacement
des données de Safari.

- **Sauvegarder** : onglet Profil → *Export JSON (sauvegarde complète)*.
  Le fichier `muscu-coach-sauvegarde-AAAA-MM-JJ.json` contient l'intégralité
  des données. À conserver (iCloud Drive, Fichiers, e-mail à soi-même...).
- **Export CSV** : onglet Profil → *Export CSV* génère deux fichiers
  (séances détaillées et courses) exploitables dans un tableur.
- **Restaurer** : onglet Profil → *Restaurer depuis une sauvegarde JSON* →
  sélectionner un fichier exporté précédemment. **Attention : cela
  remplace entièrement les données actuelles** (une confirmation est
  demandée avant toute restauration).
- **Supprimer les données** : onglet Profil → *Supprimer toutes les données
  d'entraînement* (séances, courses, récupération). Double confirmation
  requise ; le profil et le planning sont conservés.

## Limites techniques connues (spécificités iOS / PWA)

- **Installation uniquement via Safari.** Les autres navigateurs iOS
  (Chrome, Firefox...) utilisent le même moteur que Safari mais ne
  proposent pas toujours l'option « Ajouter à l'écran d'accueil » avec le
  même niveau de support PWA.
- **Vibration du chronomètre** : l'API `navigator.vibrate` n'est pas
  supportée par Safari/WebKit sur iOS. Le retour sonore (bip) fonctionne
  dans tous les cas ; la vibration s'activera automatiquement si Apple
  l'ajoute un jour à WebKit, sans action nécessaire de votre part.
- **Stockage** : iOS peut théoriquement purger les données d'un site
  rarement ouvert (politique de stockage de Safari). Une app installée sur
  l'écran d'accueil et ouverte régulièrement n'est pas concernée en
  pratique, mais il est recommandé d'exporter une sauvegarde JSON de temps
  en temps par sécurité.
- **Minuteur en arrière-plan** : si l'iPhone se verrouille pendant le
  décompte de récupération, le chronomètre visuel se resynchronise au
  retour sur l'app, mais le signal sonore/vibration ne se déclenche pas
  pendant que l'écran est verrouillé (limitation des navigateurs mobiles,
  pas spécifique à cette app).
- **Taille du bundle** : le JavaScript applicatif (~850 Ko avant
  compression, ~250 Ko gzippés) est mis en cache une seule fois à
  l'installation ; les ouvertures suivantes sont instantanées et hors
  ligne.

## Tests effectués

Installation et mise en cache, utilisation complète hors réseau (mode
avion simulé), démarrage d'une séance Push, saisie/modification/suppression
de séries, chronomètre (démarrage auto, pause, +15s/-15s, son), abandon de
séance avec conservation des données, enregistrement d'une sortie de
course avec calcul d'allure, calcul du volume musculaire, affichage des
graphiques de progression, fermeture/réouverture avec conservation des
données, export JSON, export CSV, modification du planning hebdomadaire,
filtrage de la bibliothèque d'exercices, suppression des données avec
double confirmation.
