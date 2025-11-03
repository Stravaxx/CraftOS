import React, { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import { useTheme } from '../contexts/ThemeContext'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { theme, backgroundType, backgroundColor, backgroundImage } = useTheme()

  const getBackgroundStyle = () => {
    if (backgroundType === 'color' && backgroundColor) {
      return { backgroundColor }
    }
    if (backgroundType === 'image' && backgroundImage) {
      return {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    }
    // Default: gradient background
    return {
      background: theme === 'dark' 
        ? 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)'
        : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    }
  }

  return (
    <div className="relative min-h-screen" style={getBackgroundStyle()}>
      {/* Pixelated overlay for retro effect */}
      <div className="fixed inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: `
               linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent),
               linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent)
             `,
             backgroundSize: '4px 4px',
           }}
      />
      
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <Navbar />
      
      <main className="md:ml-64 mt-16 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
