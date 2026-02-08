# POC GPS Tracker Sound

Application React de suivi GPS avec alertes sonores lors du franchissement de zones circulaires.

## 🎯 Fonctionnalités

- **Enregistrement GPS initial** : Capture la position GPS au démarrage
- **Mise à jour toutes les 15 secondes** : 
  - Affichage des coordonnées GPS actuelles
  - Calcul de la distance par rapport au point initial (formule de Haversine)
  - Visualisation de la zone actuelle
- **Carte OpenStreetMap interactive** :
  - Point de départ (marqueur vert)
  - Position actuelle (marqueur rouge)
  - Cercle de 300m (zone intérieure - vert)
  - Cercle de 600m (zone intermédiaire - orange)
- **Alertes vocales automatiques** :
  - Message 1 : "Attention, vous entrez dans la zone interdite" (franchissement de 300m)
  - Message 2 : "Parfait, vous voilà en zone sécurisée" (franchissement de 600m)
  - Lecture automatique via synthèse vocale (pas de fichiers audio nécessaires)

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Lancer l'application en mode développement
npm start
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## 📦 Build pour production

```bash
npm run build
```

Crée une version optimisée dans le dossier `build/`.

## 🔧 Dépendances principales

- React 18
- React-Leaflet 4.2.1 (pour les cartes OpenStreetMap)
- Leaflet 1.9.4 (bibliothèque de cartes)

## 📱 Utilisation

1. Ouvrez l'application dans un navigateur moderne
2. Acceptez l'autorisation de géolocalisation
3. La carte s'initialise avec votre position actuelle
4. Déplacez-vous et l'application :
   - Met à jour votre position toutes les 15 secondes
   - Calcule la distance parcourue
   - Joue un son lorsque vous franchissez les cercles de 300m et 600m

## ⚠️ Prérequis

- Node.js (version 14 ou supérieure)
- Navigateur avec support de la géolocalisation
- Connexion HTTPS (requise pour l'API de géolocalisation en production)

## 🔍 Résolution de problèmes

### La carte ne s'affiche pas

Si vous voyez un espace vide à la place de la carte :

1. Vérifiez que le CSS de Leaflet est bien chargé (voir index.html)
2. Ouvrez la console du navigateur (F12) pour voir les erreurs
3. Vérifiez que vous avez bien installé les dépendances : `npm install`
4. Essayez de forcer un rafraîchissement : Ctrl+F5 (ou Cmd+Shift+R sur Mac)

### Erreur de géolocalisation

- Vérifiez que vous avez autorisé l'accès à la localisation dans votre navigateur
- Sur Chrome, la géolocalisation nécessite HTTPS en production
- En développement local (localhost), HTTP est accepté

### Les alertes vocales ne fonctionnent pas

- La synthèse vocale est supportée par tous les navigateurs modernes
- Vérifiez que le volume n'est pas coupé
- Sur certains navigateurs, une interaction utilisateur initiale peut être requise
- La voix française sera utilisée automatiquement si disponible sur votre système

## 🎨 Design

Interface "outdoor/navigation" avec :
- Police monospace type instrument
- Palette terreuse (gris ardoise, orange cuivré)
- Interface sombre optimisée pour la lecture en extérieur
- Responsive design

## 📄 License

MIT
