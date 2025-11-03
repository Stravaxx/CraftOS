@echo off
REM Script de développement pour Minecraft Panel
REM Lance le backend et le frontend en parallèle

echo Démarrage de CraftOS en mode développement...

REM Vérifier si Node.js est installé
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Node.js n'est pas installé. Veuillez l'installer d'abord.
    echo Téléchargez Node.js depuis: https://nodejs.org/
    pause
    exit /b 1
)

REM Vérifier si npm est installé
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo npm n'est pas installé. Veuillez l'installer d'abord.
    pause
    exit /b 1
)

REM Aller dans le répertoire racine du projet
cd /d "%~dp0\.."

REM Installer les dépendances si nécessaire
if not exist "core\node_modules" (
    echo Installation des dépendances du backend...
    cd core && npm install && cd ..
)

if not exist "ui\node_modules" (
    echo Installation des dépendances du frontend...
    cd ui && npm install && cd ..
)

echo Démarrage du backend (port 3000)...
start "Backend" cmd /k "cd core && npm run dev"

echo Démarrage du frontend (port 3001)...
start "Frontend" cmd /k "cd ui && npm run dev"

echo Services démarrés !
echo Frontend: http://localhost:3001
echo Backend API: http://localhost:3000
echo.
echo Fermez les fenêtres de commande pour arrêter les services...
pause