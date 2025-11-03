import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { AppConfig, loadConfig, saveConfig, defaultConfig } from '../config.tsx'

interface ConfigContextType {
  config: AppConfig
  updateConfig: (config: AppConfig) => Promise<void>
  isConfigured: boolean
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined)

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig>(defaultConfig)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadConfig().then(loadedConfig => {
      setConfig(loadedConfig)
      setLoading(false)
    })
  }, [])

  const updateConfig = async (newConfig: AppConfig) => {
    await saveConfig(newConfig)
    setConfig(newConfig)
  }

  if (loading) {
    return null
  }

  return (
    <ConfigContext.Provider value={{ config, updateConfig, isConfigured: config.configured }}>
      {children}
    </ConfigContext.Provider>
  )
}

export function useConfig() {
  const context = useContext(ConfigContext)
  if (!context) {
    throw new Error('useConfig must be used within ConfigProvider')
  }
  return context
}
