// Application Configuration
// This file can be modified by the user or by the application

export interface AppConfig {
  configured: boolean
  appName: string
  database: {
    type: 'sqlite' | 'postgresql' | 'mariadb'
    host?: string
    port?: number
    name: string
    user?: string
    password?: string
    dataLocation: string
  }
  admin: {
    firstName: string
    lastName?: string
    email: string
    passwordHash: string
  }
  security: {
    minPasswordLength: number
    requireUppercase: boolean
    requireLowercase: boolean
    requireNumbers: boolean
    requireSpecialChars: boolean
    sessionTimeout: number // minutes
    twoFactorEnabled: boolean
  }
  plugins: string[]
  version: string
}

export const defaultConfig: AppConfig = {
  configured: false,
  appName: 'CraftOS',
  database: {
    type: 'sqlite',
    name: 'panel.db',
    dataLocation: './data'
  },
  admin: {
    firstName: '',
    email: '',
    passwordHash: ''
  },
  security: {
    minPasswordLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
    sessionTimeout: 30,
    twoFactorEnabled: false
  },
  plugins: [],
  version: '1.0.0'
}

// Load config from storage
export async function loadConfig(): Promise<AppConfig> {
  try {
    const stored = localStorage.getItem('app_config')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error loading config:', error)
  }
  return defaultConfig
}

// Save config to storage
export async function saveConfig(config: AppConfig): Promise<void> {
  try {
    localStorage.setItem('app_config', JSON.stringify(config))
  } catch (error) {
    console.error('Error saving config:', error)
  }
}
