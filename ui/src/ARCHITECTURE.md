# Architecture CraftOS

## Vue d'ensemble

CraftOS est une application React monolithique avec une architecture en couches.

## Structure des dossiers

### `/components`
Composants React réutilisables :
- `Layout.tsx` - Layout principal avec sidebar et navbar
- `Navbar.tsx` - Barre de navigation supérieure
- `Sidebar.tsx` - Menu latéral de navigation
- `MobileMenu.tsx` - Menu hamburger pour mobile
- `MOTDEditor.tsx` - Éditeur de Message du jour
- `FileEditor.tsx` - Éditeur de fichiers
- `MinecraftAddons.tsx` - Gestionnaire d'addons

### `/components/ui`
Composants UI de Shadcn/UI (ne pas modifier directement)

### `/pages`
Pages de l'application :
- `Dashboard.tsx` - Tableau de bord principal
- `ServerManagement.tsx` - Gestion détaillée d'un serveur
- `Nodes.tsx` - Gestion des nœuds
- `Terminal.tsx` - Terminal SSH
- `Addons.tsx` - Gestionnaire d'addons global
- `Settings.tsx` - Paramètres de l'application
- `Users.tsx` - Gestion des utilisateurs
- `Database.tsx` - Administration de la base de données
- `About.tsx` - À propos de l'application
- `Login.tsx` / `Register.tsx` - Authentification
- `SetupWizard.tsx` - Assistant de configuration initiale

### `/contexts`
Contextes React pour la gestion d'état global :
- `AuthContext.tsx` - Authentification et gestion des utilisateurs
- `ThemeContext.tsx` - Thème et apparence
- `NotificationContext.tsx` - Notifications toast
- `I18nContext.tsx` - Internationalisation
- `ConfigContext.tsx` - Configuration de l'application

### `/backend`
Services backend (API externes) :
- `modrinth.ts` - API Modrinth pour les mods
- `curseforge.ts` - API CurseForge pour les mods

### `/config.ts`
Configuration globale de l'application

### `/styles`
Fichiers de styles globaux (Tailwind CSS)

## Flux de données

```
User Action
    ↓
Component
    ↓
Context (if global state needed)
    ↓
LocalStorage (persistence)
```

## Système d'authentification

L'authentification utilise LocalStorage pour stocker :
- Token d'authentification
- Données utilisateur
- Liste des utilisateurs (pour simulation)

## Système de thèmes

6 couleurs disponibles :
- Vert (#05DF72) - par défaut
- Rouge (#EF4444)
- Rose (#EC4899)
- Bleu (#3B82F6)
- Orange (#F97316)
- Gris (#6B7280)

3 types de backgrounds :
- Dégradé animé
- Grille pixelisée
- Lignes de code animées

## Internationalisation

5 langues supportées :
- en (English)
- fr (Français) 
- de (Deutsch)
- es (Español)
- it (Italiano)

Les traductions sont embarquées dans I18nContext.tsx

## État actuel du développement

### ✅ Implémenté
- Interface utilisateur complète
- Système de thèmes
- Authentification locale
- Internationalisation
- Design responsive
- Navigation et routing
- Gestion basique des serveurs (mock data)

### 🚧 En développement
- API Backend complète
- OAuth2 (Microsoft, GitHub, Google)
- SMTP pour emails
- Terminal SSH réel
- Intégration Modrinth/CurseForge
- Système de permissions avancé
- Backups automatiques

### 📋 À faire
- Tests unitaires
- Documentation API
- Guide de déploiement
- Docker support
- CI/CD pipeline
