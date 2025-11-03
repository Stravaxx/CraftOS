#!/bin/bash

# Script d'installation pour Minecraft Panel
# Configure l'environnement et installe toutes les dépendances

echo "🚀 Installation du Minecraft Panel..."

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer d'abord."
    echo "💡 Téléchargez Node.js depuis: https://nodejs.org/"
    exit 1
fi

# Vérifier la version de Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version $NODE_VERSION détectée. Version 18+ requise."
    echo "💡 Mettez à jour Node.js depuis: https://nodejs.org/"
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "✅ Node.js $(node -v) et npm $(npm -v) détectés"

# Aller dans le répertoire racine du projet
cd "$(dirname "$0")/.."

# Configuration du répertoire de données
echo ""
echo "📁 Configuration du répertoire de données..."
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    DEFAULT_DATA_DIR="/var/data/minecraft-panel"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    DEFAULT_DATA_DIR="C:/ProgramData/minecraft-panel"
else
    DEFAULT_DATA_DIR="$HOME/.minecraft-panel"
fi

read -p "Répertoire de données [$DEFAULT_DATA_DIR]: " DATA_DIR
DATA_DIR=${DATA_DIR:-$DEFAULT_DATA_DIR}

echo "📁 Création du répertoire de données: $DATA_DIR"
mkdir -p "$DATA_DIR"/{logs,backups,servers,uploads}

# Installation des dépendances racine
echo ""
echo "📦 Installation des dépendances racine..."
npm install

# Installation des dépendances du backend
echo ""
echo "📦 Installation des dépendances du backend..."
cd core
npm install
cd ..

# Installation des dépendances du frontend
echo ""
echo "📦 Installation des dépendances du frontend..."
cd ui
npm install
cd ..

# Création du fichier .env pour le backend
echo ""
echo "⚙️ Configuration de l'environnement..."
if [ ! -f "core/.env" ]; then
    cp core/.env.example core/.env
    echo "📝 Fichier .env créé dans core/"
    echo "💡 Pensez à configurer vos variables d'environnement dans core/.env"
else
    echo "📝 Fichier .env existant trouvé dans core/"
fi

# Rendre les scripts exécutables
echo ""
echo "🔧 Configuration des permissions des scripts..."
chmod +x scripts/*.sh

echo ""
echo "✅ Installation terminée avec succès !"
echo ""
echo "📋 Prochaines étapes:"
echo "1. Configurez vos variables d'environnement dans core/.env"
echo "2. Configurez votre base de données (PostgreSQL/MySQL recommandé)"
echo "3. Lancez les migrations: cd core && npm run migrate"
echo "4. Démarrez en mode développement: ./scripts/dev.sh"
echo ""
echo "📚 Documentation complète dans README.md"