import React, { createContext, useContext, useState, useEffect } from 'react'

export type ColorTheme = 'green' | 'red' | 'pink' | 'blue' | 'orange' | 'grey'
export type ThemeMode = 'light' | 'dark'
export type BackgroundType = 'default' | 'color' | 'image'

interface ThemePreferences {
  theme: ThemeMode
  colorTheme: ColorTheme
  backgroundType: BackgroundType
  backgroundColor: string
  backgroundImage: string
}

interface ThemeContextType extends ThemePreferences {
  setTheme: (theme: ThemeMode) => void
  setColorTheme: (colorTheme: ColorTheme) => void
  setBackgroundType: (type: BackgroundType) => void
  setBackgroundColor: (color: string) => void
  setBackgroundImage: (image: string) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const colorThemes: Record<ColorTheme, string> = {
  green: '#05DF72',
  red: '#EF4444',
  pink: '#EC4899',
  blue: '#3B82F6',
  orange: '#F97316',
  grey: '#6B7280',
}

const THEME_STORAGE_KEY = 'craftos_theme_preferences'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark')
  const [colorTheme, setColorThemeState] = useState<ColorTheme>('green')
  const [backgroundType, setBackgroundTypeState] = useState<BackgroundType>('default')
  const [backgroundColor, setBackgroundColorState] = useState('')
  const [backgroundImage, setBackgroundImageState] = useState('')

  useEffect(() => {
    loadPreferences()
  }, [])

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.style.setProperty('--theme-color', colorThemes[colorTheme])
  }, [colorTheme])

  const loadPreferences = () => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY)
      if (stored) {
        const prefs: ThemePreferences = JSON.parse(stored)
        setThemeState(prefs.theme || 'dark')
        setColorThemeState(prefs.colorTheme || 'green')
        setBackgroundTypeState(prefs.backgroundType || 'default')
        setBackgroundColorState(prefs.backgroundColor || '')
        setBackgroundImageState(prefs.backgroundImage || '')
      }
    } catch (error) {
      console.error('Error loading preferences:', error)
    }
  }

  const savePreferences = (prefs: ThemePreferences) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(prefs))
    } catch (error) {
      console.error('Error saving preferences:', error)
    }
  }

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme)
    savePreferences({ theme: newTheme, colorTheme, backgroundType, backgroundColor, backgroundImage })
  }

  const setColorTheme = (newColorTheme: ColorTheme) => {
    setColorThemeState(newColorTheme)
    savePreferences({ theme, colorTheme: newColorTheme, backgroundType, backgroundColor, backgroundImage })
  }

  const setBackgroundType = (type: BackgroundType) => {
    setBackgroundTypeState(type)
    savePreferences({ theme, colorTheme, backgroundType: type, backgroundColor, backgroundImage })
  }

  const setBackgroundColor = (color: string) => {
    setBackgroundColorState(color)
    savePreferences({ theme, colorTheme, backgroundType, backgroundColor: color, backgroundImage })
  }

  const setBackgroundImage = (image: string) => {
    setBackgroundImageState(image)
    savePreferences({ theme, colorTheme, backgroundType, backgroundColor, backgroundImage: image })
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colorTheme,
        backgroundType,
        backgroundColor,
        backgroundImage,
        setTheme,
        setColorTheme,
        setBackgroundType,
        setBackgroundColor,
        setBackgroundImage,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
