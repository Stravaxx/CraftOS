import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Language = 'en' | 'fr' | 'de' | 'es' | 'it'

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  translations: any
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

// Load translations from JSON files
const loadTranslations = async (lang: Language): Promise<any> => {
  try {
    const response = await fetch(`/i18n/${lang}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load ${lang} translations`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error loading ${lang} translations:`, error);
    // Fallback to embedded translations
    return getFallbackTranslations(lang);
  }
};

const getFallbackTranslations = (lang: Language): any => {
  const fallbacks: Record<Language, any> = {
    en: {
      app: { name: "CraftOS", welcome: "Welcome to CraftOS", description: "Minecraft Server Management Panel" },
      nav: { dashboard: "Dashboard", servers: "Servers", nodes: "Nodes", terminal: "Terminal", addons: "Addons", settings: "Settings", users: "Users", database: "Database", about: "About" },
      auth: { login: "Login", register: "Register", logout: "Logout", email: "Email", password: "Password", confirmPassword: "Confirm Password", firstName: "First Name", lastName: "Last Name", forgotPassword: "Forgot Password?", noAccount: "Don't have an account?", hasAccount: "Already have an account?", loginWith: "Login with", or: "or" },
      server: { name: "Server Name", status: "Status", type: "Type", version: "Version", players: "Players", cpu: "CPU", ram: "RAM", storage: "Storage", uptime: "Uptime", start: "Start", stop: "Stop", restart: "Restart", console: "Console", files: "Files", addons: "Addons", settings: "Settings", users: "Users", admin: "Admin", public: "Public", private: "Private" },
      node: { name: "Node Name", location: "Location", status: "Status", type: "Type", master: "Master", backup: "Backup", resources: "Resources", public: "Public Node", private: "Private Node" },
      common: { add: "Add", edit: "Edit", delete: "Delete", save: "Save", cancel: "Cancel", confirm: "Confirm", search: "Search", filter: "Filter", actions: "Actions", status: "Status", online: "Online", offline: "Offline", loading: "Loading...", error: "Error", success: "Success", warning: "Warning", info: "Info" },
      settings: { general: "General", security: "Security", notifications: "Notifications", backups: "Backups", appearance: "Appearance", language: "Language", theme: "Theme", colorTheme: "Color Theme" },
      about: { version: "Version", build: "Build", libraries: "Libraries", github: "GitHub", gitlab: "GitLab", documentation: "Documentation", support: "Support", license: "License" }
    },
  fr: {
    app: { name: "CraftOS", welcome: "Bienvenue sur CraftOS", description: "Panneau de gestion de serveurs Minecraft" },
    nav: { dashboard: "Tableau de bord", servers: "Serveurs", nodes: "Nœuds", terminal: "Terminal", addons: "Extensions", settings: "Paramètres", users: "Utilisateurs", database: "Base de données", about: "À propos" },
    auth: { login: "Connexion", register: "Inscription", logout: "Déconnexion", email: "Email", password: "Mot de passe", confirmPassword: "Confirmer le mot de passe", firstName: "Prénom", lastName: "Nom", forgotPassword: "Mot de passe oublié ?", noAccount: "Pas de compte ?", hasAccount: "Déjà un compte ?", loginWith: "Se connecter avec", or: "ou" },
    server: { name: "Nom du serveur", status: "Statut", type: "Type", version: "Version", players: "Joueurs", cpu: "CPU", ram: "RAM", storage: "Stockage", uptime: "Temps de fonctionnement", start: "Démarrer", stop: "Arrêter", restart: "Redémarrer", console: "Console", files: "Fichiers", addons: "Extensions", settings: "Paramètres", users: "Utilisateurs", admin: "Admin", public: "Public", private: "Privé" },
    node: { name: "Nom du nœud", location: "Emplacement", status: "Statut", type: "Type", master: "Maître", backup: "Sauvegarde", resources: "Ressources", public: "Nœud public", private: "Nœud privé" },
    common: { add: "Ajouter", edit: "Modifier", delete: "Supprimer", save: "Enregistrer", cancel: "Annuler", confirm: "Confirmer", search: "Rechercher", filter: "Filtrer", actions: "Actions", status: "Statut", online: "En ligne", offline: "Hors ligne", loading: "Chargement...", error: "Erreur", success: "Succès", warning: "Avertissement", info: "Info" },
    settings: { general: "Général", security: "Sécurité", notifications: "Notifications", backups: "Sauvegardes", appearance: "Apparence", language: "Langue", theme: "Thème", colorTheme: "Thème de couleur" },
    about: { version: "Version", build: "Build", libraries: "Bibliothèques", github: "GitHub", gitlab: "GitLab", documentation: "Documentation", support: "Support", license: "Licence" }
  },
  de: {
    app: { name: "CraftOS", welcome: "Willkommen bei CraftOS", description: "Minecraft-Server-Verwaltungspanel" },
    nav: { dashboard: "Dashboard", servers: "Server", nodes: "Knoten", terminal: "Terminal", addons: "Erweiterungen", settings: "Einstellungen", users: "Benutzer", database: "Datenbank", about: "Über" },
    auth: { login: "Anmelden", register: "Registrieren", logout: "Abmelden", email: "E-Mail", password: "Passwort", confirmPassword: "Passwort bestätigen", firstName: "Vorname", lastName: "Nachname", forgotPassword: "Passwort vergessen?", noAccount: "Kein Konto?", hasAccount: "Bereits ein Konto?", loginWith: "Anmelden mit", or: "oder" },
    server: { name: "Servername", status: "Status", type: "Typ", version: "Version", players: "Spieler", cpu: "CPU", ram: "RAM", storage: "Speicher", uptime: "Betriebszeit", start: "Starten", stop: "Stoppen", restart: "Neustarten", console: "Konsole", files: "Dateien", addons: "Erweiterungen", settings: "Einstellungen", users: "Benutzer", admin: "Admin", public: "Öffentlich", private: "Privat" },
    node: { name: "Knotenname", location: "Standort", status: "Status", type: "Typ", master: "Master", backup: "Backup", resources: "Ressourcen", public: "Öffentlicher Knoten", private: "Privater Knoten" },
    common: { add: "Hinzufügen", edit: "Bearbeiten", delete: "Löschen", save: "Speichern", cancel: "Abbrechen", confirm: "Bestätigen", search: "Suchen", filter: "Filtern", actions: "Aktionen", status: "Status", online: "Online", offline: "Offline", loading: "Lädt...", error: "Fehler", success: "Erfolg", warning: "Warnung", info: "Info" },
    settings: { general: "Allgemein", security: "Sicherheit", notifications: "Benachrichtigungen", backups: "Backups", appearance: "Erscheinungsbild", language: "Sprache", theme: "Thema", colorTheme: "Farbthema" },
    about: { version: "Version", build: "Build", libraries: "Bibliotheken", github: "GitHub", gitlab: "GitLab", documentation: "Dokumentation", support: "Support", license: "Lizenz" }
  },
  es: {
    app: { name: "CraftOS", welcome: "Bienvenido a CraftOS", description: "Panel de gestión de servidores Minecraft" },
    nav: { dashboard: "Panel", servers: "Servidores", nodes: "Nodos", terminal: "Terminal", addons: "Complementos", settings: "Configuración", users: "Usuarios", database: "Base de datos", about: "Acerca de" },
    auth: { login: "Iniciar sesión", register: "Registrarse", logout: "Cerrar sesión", email: "Correo electrónico", password: "Contraseña", confirmPassword: "Confirmar contraseña", firstName: "Nombre", lastName: "Apellido", forgotPassword: "¿Olvidaste tu contraseña?", noAccount: "¿No tienes cuenta?", hasAccount: "¿Ya tienes cuenta?", loginWith: "Iniciar sesión con", or: "o" },
    server: { name: "Nombre del servidor", status: "Estado", type: "Tipo", version: "Versión", players: "Jugadores", cpu: "CPU", ram: "RAM", storage: "Almacenamiento", uptime: "Tiempo activo", start: "Iniciar", stop: "Detener", restart: "Reiniciar", console: "Consola", files: "Archivos", addons: "Complementos", settings: "Configuración", users: "Usuarios", admin: "Admin", public: "Público", private: "Privado" },
    node: { name: "Nombre del nodo", location: "Ubicación", status: "Estado", type: "Tipo", master: "Maestro", backup: "Respaldo", resources: "Recursos", public: "Nodo público", private: "Nodo privado" },
    common: { add: "Agregar", edit: "Editar", delete: "Eliminar", save: "Guardar", cancel: "Cancelar", confirm: "Confirmar", search: "Buscar", filter: "Filtrar", actions: "Acciones", status: "Estado", online: "En línea", offline: "Fuera de línea", loading: "Cargando...", error: "Error", success: "Éxito", warning: "Advertencia", info: "Info" },
    settings: { general: "General", security: "Seguridad", notifications: "Notificaciones", backups: "Copias de seguridad", appearance: "Apariencia", language: "Idioma", theme: "Tema", colorTheme: "Tema de color" },
    about: { version: "Versión", build: "Build", libraries: "Bibliotecas", github: "GitHub", gitlab: "GitLab", documentation: "Documentación", support: "Soporte", license: "Licencia" }
  },
  it: {
    app: { name: "CraftOS", welcome: "Benvenuto su CraftOS", description: "Pannello di gestione server Minecraft" },
    nav: { dashboard: "Dashboard", servers: "Server", nodes: "Nodi", terminal: "Terminale", addons: "Componenti aggiuntivi", settings: "Impostazioni", users: "Utenti", database: "Database", about: "Informazioni" },
    auth: { login: "Accedi", register: "Registrati", logout: "Disconnetti", email: "Email", password: "Password", confirmPassword: "Conferma password", firstName: "Nome", lastName: "Cognome", forgotPassword: "Password dimenticata?", noAccount: "Non hai un account?", hasAccount: "Hai già un account?", loginWith: "Accedi con", or: "o" },
    server: { name: "Nome server", status: "Stato", type: "Tipo", version: "Versione", players: "Giocatori", cpu: "CPU", ram: "RAM", storage: "Archiviazione", uptime: "Tempo di attività", start: "Avvia", stop: "Ferma", restart: "Riavvia", console: "Console", files: "File", addons: "Componenti aggiuntivi", settings: "Impostazioni", users: "Utenti", admin: "Admin", public: "Pubblico", private: "Privato" },
    node: { name: "Nome nodo", location: "Posizione", status: "Stato", type: "Tipo", master: "Master", backup: "Backup", resources: "Risorse", public: "Nodo pubblico", private: "Nodo privato" },
    common: { add: "Aggiungi", edit: "Modifica", delete: "Elimina", save: "Salva", cancel: "Annulla", confirm: "Conferma", search: "Cerca", filter: "Filtra", actions: "Azioni", status: "Stato", online: "Online", offline: "Offline", loading: "Caricamento...", error: "Errore", success: "Successo", warning: "Avviso", info: "Info" },
    settings: { general: "Generale", security: "Sicurezza", notifications: "Notifiche", backups: "Backup", appearance: "Aspetto", language: "Lingua", theme: "Tema", colorTheme: "Tema colore" },
    about: { version: "Versione", build: "Build", libraries: "Librerie", github: "GitHub", gitlab: "GitLab", documentation: "Documentazione", support: "Supporto", license: "Licenza" }
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')
  const [translations, setTranslations] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeLanguage = async () => {
      const savedLang = localStorage.getItem('language') as Language
      const lang = savedLang || 'en'
      setLanguageState(lang)

      try {
        const loadedTranslations = await loadTranslations(lang)
        setTranslations(loadedTranslations)
      } catch (error) {
        console.error('Failed to load translations, using fallbacks')
        setTranslations(getFallbackTranslations(lang))
      } finally {
        setLoading(false)
      }
    }

    initializeLanguage()
  }, [])

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('language', lang)

    try {
      const loadedTranslations = await loadTranslations(lang)
      setTranslations(loadedTranslations)
    } catch (error) {
      console.error('Failed to load translations, using fallbacks')
      setTranslations(getFallbackTranslations(lang))
    }
  }

  const t = (key: string): string => {
    if (!translations) return key

    const keys = key.split('.')
    let value = translations

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        return key
      }
    }

    return typeof value === 'string' ? value : key
  }

  if (loading) {
    return <div>Loading translations...</div>
  }

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, translations }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider')
  }
  return context
}
