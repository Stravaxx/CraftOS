import React, { createContext, useContext, useState, useEffect } from 'react'

interface User {
  id: string
  email: string
  firstName: string
  lastName?: string
  role: 'admin' | 'user' | 'custom'
  permissions: string[]
  groups?: string[]
  limits?: {
    servers: number
    ram: number
    storage: number
  }
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string, provider?: 'google' | 'github' | 'microsoft') => Promise<{ error?: string }>
  signUp: (email: string, password: string, firstName: string, lastName?: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Simple API client for auth
class AuthAPI {
  async login(email: string, password: string) {
    const users = this.getUsers()
    const user = users.find((u: any) => u.email === email)
    
    if (!user || user.passwordHash !== btoa(password)) {
      throw new Error('Invalid credentials')
    }

    const token = crypto.randomUUID()
    localStorage.setItem('auth_token', token)
    localStorage.setItem('current_user', JSON.stringify(user))
    
    return { user, token }
  }

  async register(data: { firstName: string; lastName?: string; email: string; password: string }) {
    const users = this.getUsers()
    if (users.find((u: any) => u.email === data.email)) {
      throw new Error('Email already exists')
    }

    const user = {
      id: crypto.randomUUID(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      passwordHash: btoa(data.password),
      role: 'user' as const,
      permissions: ['server.view', 'server.create'],
      limits: {
        servers: 1,
        ram: 2048,
        storage: 4096
      },
      createdAt: new Date().toISOString()
    }

    users.push(user)
    localStorage.setItem('users', JSON.stringify(users))
    
    return user
  }

  async logout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('current_user')
  }

  async getCurrentUser() {
    const token = localStorage.getItem('auth_token')
    if (!token) return null

    const userStr = localStorage.getItem('current_user')
    if (!userStr) return null

    try {
      return JSON.parse(userStr)
    } catch {
      return null
    }
  }

  private getUsers() {
    const usersStr = localStorage.getItem('users')
    if (!usersStr) {
      // Create default admin user
      const defaultUser = {
        id: 'admin',
        firstName: 'Admin',
        email: 'admin@craftos.local',
        passwordHash: btoa('admin'),
        role: 'admin' as const,
        permissions: ['*'],
        limits: {
          servers: 999,
          ram: 99999,
          storage: 99999
        },
        createdAt: new Date().toISOString()
      }
      localStorage.setItem('users', JSON.stringify([defaultUser]))
      return [defaultUser]
    }
    try {
      return JSON.parse(usersStr)
    } catch {
      return []
    }
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const api = new AuthAPI()

  useEffect(() => {
    checkSession()
  }, [])

  const checkSession = async () => {
    try {
      const currentUser = await api.getCurrentUser()
      setUser(currentUser)
    } catch (error) {
      console.error('Session check failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string, provider?: 'google' | 'github' | 'microsoft') => {
    try {
      if (provider) {
        return { error: 'OAuth2 authentication coming soon' }
      }

      const { user: loggedInUser } = await api.login(email, password)
      setUser(loggedInUser)
      return {}
    } catch (error: any) {
      return { error: error.message || 'Sign in failed' }
    }
  }

  const signUp = async (email: string, password: string, firstName: string, lastName?: string) => {
    try {
      await api.register({ email, password, firstName, lastName })
      return await signIn(email, password)
    } catch (error: any) {
      return { error: error.message || 'Sign up failed' }
    }
  }

  const signOut = async () => {
    await api.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
