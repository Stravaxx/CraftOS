#!/bin/bash

# Script de build pour Minecraft Panel
# Compile le backend et le frontend pour la production

echo "🏗️ Build du Minecraft Panel pour la production..."

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Aller dans le répertoire racine du projet
cd "$(dirname "$0")/.."

# Installer les dépendances si nécessaire
echo "📦 Installation des dépendances..."

if [ ! -d "core/node_modules" ]; then
    echo "📦 Installation des dépendances du backend..."
    cd core && npm install && cd ..
fi

if [ ! -d "ui/node_modules" ]; then
    echo "📦 Installation des dépendances du frontend..."
    cd ui && npm install && cd ..
fi

# Build du backend
echo "🔧 Build du backend..."
cd core
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Erreur lors du build du backend"
    exit 1
fi
cd ..

# Build du frontend
echo "🎨 Build du frontend..."
cd ui
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Erreur lors du build du frontend"
    exit 1
fi
cd ..

echo "✅ Build terminé avec succès !"
echo "📁 Backend compilé dans: core/dist/"
echo "📁 Frontend compilé dans: ui/dist/"