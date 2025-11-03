#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Démarrage du Minecraft Panel en mode développement...');

// Vérifier si Node.js est disponible
try {
    require('child_process').execSync('node --version', { stdio: 'ignore' });
} catch (error) {
    console.error('❌ Node.js n\'est pas installé. Veuillez l\'installer d\'abord.');
    console.error('💡 Téléchargez Node.js depuis: https://nodejs.org/');
    process.exit(1);
}

// Vérifier si npm est disponible
try {
    require('child_process').execSync('npm --version', { stdio: 'ignore' });
} catch (error) {
    console.error('❌ npm n\'est pas installé. Veuillez l\'installer d\'abord.');
    process.exit(1);
}

const projectRoot = path.join(__dirname, '..');
const coreDir = path.join(projectRoot, 'core');
const uiDir = path.join(projectRoot, 'ui');

// Fonction pour installer les dépendances si nécessaire
async function installDependenciesIfNeeded(dir, name) {
    const nodeModulesPath = path.join(dir, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
        console.log(`📦 Installation des dépendances du ${name}...`);
        return new Promise((resolve, reject) => {
            const npmInstall = spawn('npm', ['install'], { 
                cwd: dir, 
                stdio: 'inherit',
                shell: true 
            });
            npmInstall.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Installation failed for ${name}`));
                }
            });
        });
    }
}

// Fonction pour démarrer un service
function startService(dir, name, port) {
    console.log(`🔧 Démarrage du ${name} (port ${port})...`);
    const service = spawn('npm', ['run', 'dev'], { 
        cwd: dir, 
        stdio: 'inherit',
        shell: true 
    });
    
    service.on('error', (error) => {
        console.error(`❌ Erreur lors du démarrage du ${name}:`, error.message);
    });
    
    return service;
}

// Fonction de nettoyage
function cleanup() {
    console.log('\n🛑 Arrêt des services...');
    process.exit(0);
}

// Capturer les signaux d'arrêt
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Démarrage principal
async function main() {
    try {
        // Installer les dépendances si nécessaire
        await installDependenciesIfNeeded(coreDir, 'backend');
        await installDependenciesIfNeeded(uiDir, 'frontend');
        
        // Démarrer les services
        const backend = startService(coreDir, 'backend', 3000);
        const frontend = startService(uiDir, 'frontend', 3001);
        
        console.log('\n✅ Services démarrés !');
        console.log('📱 Frontend: http://localhost:3001');
        console.log('🔌 Backend API: http://localhost:3000');
        console.log('\nAppuyez sur Ctrl+C pour arrêter les services...\n');
        
        // Attendre que les processus se terminent
        await Promise.all([
            new Promise(resolve => backend.on('close', resolve)),
            new Promise(resolve => frontend.on('close', resolve))
        ]);
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
        process.exit(1);
    }
}

main();