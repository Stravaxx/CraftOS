import React from 'react'
import { Bell, User, LogOut, Settings, Palette, Sun, Moon, Server, X, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme, type ColorTheme } from '../contexts/ThemeContext'
import { useNotifications } from '../contexts/NotificationContext'
import { useI18n } from '../contexts/I18nContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from './ui/dropdown-menu'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { ScrollArea } from './ui/scroll-area'
import { MobileMenu } from './MobileMenu'

export function Navbar() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { theme, setTheme, colorTheme, setColorTheme } = useTheme()
  const { notifications, removeNotification, clearAllNotifications, handleNotificationClick } = useNotifications()
  const { t } = useI18n()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const colorThemes: { value: ColorTheme; label: string; color: string }[] = [
    { value: 'green', label: 'Green', color: '#05DF72' },
    { value: 'red', label: 'Red', color: '#EF4444' },
    { value: 'pink', label: 'Pink', color: '#EC4899' },
    { value: 'blue', label: 'Blue', color: '#3B82F6' },
    { value: 'orange', label: 'Orange', color: '#F97316' },
    { value: 'grey', label: 'Grey', color: '#6B7280' },
  ]

  const isDark = theme === 'dark'
  const bgColor = isDark ? 'bg-black/30' : 'bg-white/50'
  const textColor = isDark ? 'text-white' : 'text-gray-900'
  const borderColor = isDark ? 'border-white/10' : 'border-gray-200'

  return (
    <div className={`fixed top-0 right-0 left-0 h-16 backdrop-blur-md ${bgColor} border-b ${borderColor} z-20`}>
      <div className="h-full px-4 md:px-6 flex items-center justify-between">
        <MobileMenu />
        
        <button
          onClick={() => navigate('/dashboard')}
          className={`flex items-center gap-2 ${textColor} hover:text-[var(--theme-color)] transition-colors`}
        >
          <div className="w-8 h-8 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 rounded flex items-center justify-center">
            <Server className="w-5 h-5" style={{ color: 'var(--theme-color)' }} />
          </div>
          <span className="tracking-wide text-xl hidden sm:inline">CraftOS</span>
        </button>

        <div className="flex items-center gap-2 md:gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <Bell className="w-5 h-5 text-white" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-[var(--theme-color)] rounded-full border-2 border-black" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-96 bg-black/90 backdrop-blur-md border-white/10 p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <DropdownMenuLabel className="text-white p-0">Notifications</DropdownMenuLabel>
                {notifications.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      clearAllNotifications()
                    }}
                    className="text-white/60 hover:text-white h-auto p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <ScrollArea className="max-h-96">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-white/40">
                    No notifications
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`relative group p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${
                        notif.link ? 'cursor-pointer' : ''
                      }`}
                      onClick={() => handleNotificationClick(notif)}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeNotification(notif.id)
                        }}
                        className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity text-white/40 hover:text-white hover:bg-white/10"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="flex items-start gap-3 pr-6">
                        {!notif.read && (
                          <div className="w-2 h-2 bg-[var(--theme-color)] rounded-full mt-2 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${notif.read ? 'text-white/60' : 'text-white'}`}>
                            {notif.message}
                          </p>
                          <p className="text-xs text-white/40 mt-1">
                            {new Date(notif.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </ScrollArea>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 p-2 pr-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <div className="w-8 h-8 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm text-white">{user?.email?.split('@')[0]}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-black/90 backdrop-blur-md border-white/10">
              <DropdownMenuLabel className="text-white">
                <div className="flex flex-col">
                  <span>{user?.email?.split('@')[0]}</span>
                  <span className="text-xs text-white/60">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              
              <DropdownMenuItem 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                {theme === 'dark' ? 'Light' : 'Dark'} Mode
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => navigate('/settings')}
                className="text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </DropdownMenuItem>
              
              <DropdownMenuSeparator className="bg-white/10" />
              
              <DropdownMenuItem 
                onClick={handleSignOut}
                className="text-red-400 hover:text-red-300 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
