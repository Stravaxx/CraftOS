#!/bin/bash

# Script de développement pour Minecraft Panel
# Lance le backend et le frontend en parallèle

echo "🚀 Démarrage du Minecraft Panel en mode développement..."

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

# Fonction pour nettoyer les processus en arrière-plan
cleanup() {
    echo "🛑 Arrêt des services..."
    kill $(jobs -p) 2>/dev/null
    exit 0
}

# Capturer Ctrl+C pour nettoyer proprement
trap cleanup SIGINT

# Aller dans le répertoire racine du projet
cd "$(dirname "$0")/.."

# Installer les dépendances si nécessaire
if [ ! -d "core/node_modules" ]; then
    echo "📦 Installation des dépendances du backend..."
    cd core && npm install && cd ..
fi

if [ ! -d "ui/node_modules" ]; then
    echo "📦 Installation des dépendances du frontend..."
    cd ui && npm install && cd ..
fi

echo "🔧 Démarrage du backend (port 3000)..."
cd core && npm run dev &
BACKEND_PID=$!

echo "🎨 Démarrage du frontend (port 3001)..."
cd ../ui && npm run dev &
FRONTEND_PID=$!

echo "✅ Services démarrés !"
echo "📱 Frontend: http://localhost:3001"
echo "🔌 Backend API: http://localhost:3000"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter les services..."

# Attendre que les processus se terminent
wait $BACKEND_PID $FRONTEND_PID