# CraftOS - Minecraft Server Management Panel

Un panel de gestion moderne et élégant pour serveurs Minecraft avec un thème glassmorphism rétro-pixelisé.

## Fonctionnalités

### Gestion des serveurs
- Création et gestion de serveurs Minecraft
- Support pour Paper, Spigot, Fabric, Forge, Vanilla
- Monitoring en temps réel (CPU, RAM, Stockage, Joueurs)
- Console SSH intégrée
- Gestion des fichiers
- Éditeur MOTD avec prévisualisation

### Système de nœuds
- Nodes maîtres et de sauvegarde
- Monitoring des ressources
- Nœuds publics et privés

### Addons et Mods
- Intégration Modrinth (prochainement)
- Intégration CurseForge (prochainement)
- Installation facile de mods et modpacks

### Système d'utilisateurs
- Gestion des utilisateurs et groupes
- Permissions personnalisées
- Limites de ressources par utilisateur
- OAuth2 (Microsoft, GitHub, Google) - en développement

### Apparence
- Thèmes Dark/Light
- 6 thèmes de couleur (Vert, Bleu, Violet, Rouge, Jaune, Cyan)
- 3 types de backgrounds (Dégradé, Pixelisé, Ligne de code)
- Background personnalisable par couleur
- Design responsive avec menu mobile

### Multilingue
- Anglais (en)
- Français (fr)
- Allemand (de)
- Espagnol (es)
- Italien (it)

## Installation

### Prérequis
- Node.js 16+
- Un navigateur moderne

### Démarrage rapide

1. L'application se lance automatiquement
2. Suivez l'assistant de configuration lors du premier lancement
3. Créez votre compte administrateur
4. Configurez votre base de données (SQLite, PostgreSQL ou MariaDB)
5. Commencez à gérer vos serveurs Minecraft !

## Compte par défaut

Pour les tests, un compte administrateur par défaut est disponible :
- Email: `admin@craftos.local`
- Mot de passe: `admin`

**Important:** Changez ce mot de passe en production !

## Technologies utilisées

- React 18
- TypeScript
- Tailwind CSS
- Shadcn/UI
- React Router
- Lucide Icons
- Recharts (pour les graphiques)

## Base de données

Le panel supporte 3 types de bases de données :
- **SQLite** (localStorage simulation pour le développement)
- **PostgreSQL** (recommandé pour la production)
- **MariaDB** (alternative compatible MySQL)

## Fonctionnalités à venir

- [ ] API REST complète
- [ ] Authentification OAuth2 complète
- [ ] Système SMTP pour les emails
- [ ] API Modrinth/CurseForge fonctionnelle
- [ ] Terminal SSH réel
- [ ] Backups automatiques
- [ ] Statistiques avancées
- [ ] Notifications push
- [ ] Mode sombre/clair automatique selon l'heure

## Structure du projet

```
/
├── components/      # Composants React réutilisables
├── pages/          # Pages de l'application
├── contexts/       # Contextes React (Auth, Theme, I18n, etc.)
├── backend/        # Services backend (API Modrinth, CurseForge)
├── styles/         # Fichiers CSS globaux
└── config.ts       # Configuration de l'application
```

## Licence

MIT

## Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub.

## Crédits

Développé avec ❤️ pour la communauté Minecraft
