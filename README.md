# 📧 Newsletter DataWave - Application Web Complète

## 🎯 Description du Projet

Application web moderne d'inscription à une newsletter développée avec **HTML**, **CSS**, **JavaScript (AJAX)** et **PHP**. Ce projet implémente une solution complète avec frontend responsive utilisant Bootstrap et backend API sécurisé.

## ✨ Fonctionnalités Principales

### 🎨 **Interface Utilisateur**
- Design moderne et responsive avec **Bootstrap 5.3.2**
- Interface épurée avec dégradés et effets visuels
- Thème adaptatif (mode sombre/clair)
- Icônes Bootstrap et animations fluides

### 📝 **Gestion des Inscriptions**
- Formulaire d'inscription avec validation en temps réel
- Champs : Nom, Prénom, Email (obligatoires)
- Validation côté client et serveur
- Affichage d'erreurs contextuelles et élégantes

### ⚡ **Technologies AJAX**
- **Empêchement du rechargement** de page
- **Validation avancée** des champs avec regex
- **Affichage d'erreurs** Bootstrap personnalisées
- **Requêtes AJAX** asynchrones avec fetch()
- Gestion des états de chargement (spinners)

### 🔧 **API Backend PHP**
- **API RESTful** complète (POST, PUT, DELETE, GET)
- **Validation serveur** sécurisée avec regex
- **Réponses JSON standardisées** avec `success` et `errors`
- **Sanitisation** et échappement des données
- **Stockage persistant** en fichier JSON
- Headers CORS configurés

### 📊 **Gestion des Données**
- Affichage en tableau Bootstrap responsive
- Recherche en temps réel avec debounce
- Édition et suppression d'inscriptions
- Stockage local (localStorage) + serveur (JSON)

## 🗂️ Structure du Projet

```
#Projet DataWave/
├── 📄 index.html           # Page principale avec Bootstrap
├── 🎨 main.css            # Styles personnalisés modernes
├── ⚡ script.js           # JavaScript AJAX optimisé
├── 🔧 newsletter.php      # API PHP complète
├── 🧪 test-api.html       # Interface de test de l'API
├── 📊 inscriptions.json   # Base de données JSON
├── 📁 src/               # Assets (logos, images)
├── 📁 data/              # Documentation du TP
└── 📖 README.md          # Documentation du projet
```

## 🛠️ Technologies Utilisées

### Frontend
- **HTML5** - Structure sémantique
- **CSS3** - Variables CSS, gradients, animations
- **Bootstrap 5.3.2** - Framework CSS responsive
- **Bootstrap Icons** - Iconographie moderne
- **JavaScript ES6+** - AJAX, Promises, async/await

### Backend
- **PHP 8+** - API RESTful
- **JSON** - Format d'échange et stockage
- **Regex** - Validation des données
- **Headers CORS** - Sécurité cross-origin

## 🎨 Fonctionnalités UX/UI

### Validation en Temps Réel
- Validation sur `blur` et `input` des champs
- Messages d'erreur contextuels sous chaque champ
- Classes Bootstrap `is-valid` / `is-invalid`
- Comptage et résumé des erreurs

### Notifications Élégantes
- Alertes Bootstrap avec auto-fermeture
- Positionnement fixe en haut à droite
- Types : success, danger, warning, info
- Animations d'apparition/disparition

### États de Chargement
- Spinners Bootstrap pendant les requêtes
- Désactivation des boutons en cours d'envoi
- Feedback visuel immédiat
- Protection contre les soumissions multiples

## 🔒 Sécurité Implémentée

### Côté Client
- Validation HTML5 native
- Échappement XSS avec `escapeHtml()`
- Validation regex stricte
- Nettoyage des données avec `trim()`

### Côté Serveur
- Sanitisation avec `htmlspecialchars()`
- Validation PHP avec `filter_var()`
- Patterns regex sécurisés
- Gestion d'erreurs robuste

## 📱 Responsive Design

- **Mobile First** avec Bootstrap Grid
- Breakpoints adaptatifs
- Navigation responsive
- Tableaux avec scroll horizontal
- Optimisation tactile

## 🧪 Tests et Validation

- Interface de test API (`test-api.html`)
- Tests automatisés des endpoints
- Validation des réponses JSON
- Gestion des cas d'erreur

## 🚀 Installation et Utilisation

### Prérequis
- Serveur web avec PHP 7.4+
- Navigateur moderne (ES6+)

### Installation
1. Cloner le projet
2. Placer dans le répertoire web
3. Vérifier les permissions d'écriture
4. Ouvrir `index.html` dans le navigateur

### Test de l'API
- Ouvrir `test-api.html` pour tester les endpoints
- Vérifier les réponses JSON
- Tester tous les cas d'usage

## 📈 Performances

- Debounce sur la recherche (300ms)
- Lazy loading des données
- Optimisation des requêtes
- Cache localStorage

## 🎯 Points Techniques Réalisés

1. ✅ **Formulaire HTML avec Bootstrap**
2. ✅ **Intégration Bootstrap pour la mise en forme**
3. ✅ **JavaScript : Empêchement rechargement, validation, erreurs, AJAX**
4. ✅ **PHP : Vérification données, réponses JSON avec success/errors**

## 👨‍💻 Développeur

**Spam** - Développement complet Frontend/Backend

---

*Projet réalisé dans le cadre du TP Newsletter AJAX/PHP - École Nouvelle*