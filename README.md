# Minecraft Panel

Un panel complet et moderne pour gérer des serveurs Minecraft, inspiré de Pterodactyl, développé avec **Node.js (TypeScript)** pour le backend et **React (TypeScript)** pour le frontend.  

Il permet la gestion des serveurs, des Nodes/Machines, des utilisateurs, des clés API/TOTP, des fichiers, des addons, et inclut un système de monitoring, CLI bidirectionnelle et failover pour clusters multi-machines.

---

## Fonctionnalités principales

### Backend
- Gestion des **Nodes/Machines** : ajout, suppression, statut, master/backup.
- Gestion des **utilisateurs** :
  - Rôles : admin, user, custom
  - Groupes d’utilisateurs personnalisables
  - Clés API (ID + secret)
  - TOTP pour authentification forte
  - Auto-inscription configurable avec limites par défaut (1 serveur, 2Go RAM, 4Go stockage)
- **SMTP** pour notifications et récupération de mots de passe.
- Prévision de l’**Active Directory** pour intégration future.
- Gestion des **serveurs Minecraft** : start, stop, restart, logs, statut.
- Gestion **SFTP** et fichiers globaux/par serveur.
- CLI bidirectionnelle : panel ↔ OS, OS ↔ panel, historique complet.
- Monitoring serveur : CPU, RAM, stockage, activité réseau.
- API REST sécurisée avec JWT et rôles.
- Logger complet des actions utilisateurs et serveurs.
- Support **addons/plugins** : ajout de types de serveurs Docker ou Physique (compatible Eggs Pterodactyl).
- **Wake-on-LAN** pour clusters multi-machines.
- Système **master/backup** pour failover automatique.

### Frontend
- Dashboard principal avec :
  - Liste des serveurs avec CPU/RAM/uptime
  - Statut Nodes master/backup
  - Graphiques temps réel
  - Contrôles start/stop/restart/wake-up
- Gestion Nodes/Machines, serveurs, utilisateurs/groupes, fichiers, addons.
- Création et gestion de **clés API/TOTP**.
- Vue **status externe** (IP/domain/cluster health) sans connexion directe.
- UI moderne, responsive et animée.
- Notifications temps réel via WebSocket.
- Authentification JWT, logout, expiration de session.
- CLI bidirectionnelle intégrée au frontend.
- Support multilingue (FR/EN par défaut, extensible).

---

## Installation

### Pré-requis
- Node.js >= 20
- npm ou yarn
- Docker & Docker-Compose (pour prod)
- Git
- Linux recommandé pour prod, compatible Windows pour dev

### Installation rapide
1. Cloner le dépôt :
```bash
git clone <URL_DU_DEPOT>
cd minecraft-panel
```
2. Lancer le script l'installation :
```bash
scripts/install.sh
```
3. Choisir son répertoire de Données (pour les plus avancées) (par défaut **/var/data** sur linux)

### Démarrage

### Version Dev

```bash
npm run dev
```

- Lance le backend et le frontend en mode développement.

- Hot reload activé.

### Version Prod (Docker)

```bash
docker-compose -f docker/prod/docker-compose.yml up -d
```
- Configure automatiquement backend, frontend et base de données.

- Utilise .env pour la configuration.

### Configuration

- Répertoire Data : configurable lors de l’installation ou via .env

- Limites utilisateurs : ajustables par l’admin

- SMTP : host, port, user, password

- Auto-inscription : activée/désactivée

- Serveurs : RAM, stockage, type (Docker ou Physique)

### Addons

- Installer/désinstaller facilement via le dossier **addons/**.

- Types recommandés :

    - Serveurs Docker ou Physique compatibles “Eggs” Pterodactyl

    - Monitoring avancé

    - Backup automatisé

### API

- Authentification : JWT obligatoire

- Endpoints principaux :

    - **/users** : gestion utilisateurs

    - **/nodes** : gestion Nodes/Machines

    - **/servers** : gestion serveurs Minecraft

    - **/addons** : gestion addons

    - **/cli** : console bidirectionnelle

- Permissions basées sur **rôle** ou **groupe**

### Sécurité

- JWT + TOTP + Clés API (ID + secret)

- Audit trail et logs détaillés

- Rate-limiting API

- Protection failover/master pour clusters multi-machines

### CLI

- Commandes panel ↔ OS et OS ↔ panel

- Historique complet

- Permissions par rôle/groupe

- Accessible depuis le dashboard

### Multilangue et UI

- Français / Anglais par défaut

- Mode sombre/claire switchable

- Graphiques temps réel, notifications animées

### Tests

- Tests unitaires backend (tests/nodes, tests/servers, tests/users)

- Tests frontend avec Jest / React Testing Library

- Contributions

- Forker le dépôt

- Créer une branche pour chaque fonctionnalité

- Faire une Pull Request

- Respecter la structure backend/frontend et conventions - TypeScript

### License

- Open Source, gratuit

- Compatible avec les addons tiers (Eggs Pterodactyl)


---