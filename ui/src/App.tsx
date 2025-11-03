import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from './contexts/ConfigContext'
import { I18nProvider } from './contexts/I18nContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { NotificationProvider } from './contexts/NotificationContext'
import { useConfig } from './contexts/ConfigContext'
import { Dashboard } from './pages/Dashboard'
import { ServerManagement } from './pages/ServerManagement'
import { Nodes } from './pages/Nodes'
import { Terminal } from './pages/Terminal'
import { Addons } from './pages/Addons'
import { Settings } from './pages/Settings'
import { Users } from './pages/Users'
import { Database } from './pages/Database'
import { About } from './pages/About'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Status } from './pages/Status'
import { SetupWizard } from './pages/SetupWizard'
import { ErrorBoundary } from './components/ErrorBoundary'
import ErrorPage from './components/ErrorPage'
import { TestComponents } from '../test-components'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  const { user } = useAuth()
  const { isConfigured } = useConfig()

  // Redirect to setup if not configured
  if (!isConfigured) {
    return (
      <Routes>
        <Route path="/setup" element={<SetupWizard />} />
        <Route path="*" element={<Navigate to="/setup" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/setup" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/status" element={<Status />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/servers"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/server/:id"
        element={
          <ProtectedRoute>
            <ServerManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/nodes"
        element={
          <ProtectedRoute>
            <Nodes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/terminal"
        element={
          <ProtectedRoute>
            <Terminal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/addons"
        element={
          <ProtectedRoute>
            <Addons />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <Users />
          </ProtectedRoute>
        }
      />
      <Route
        path="/db"
        element={
          <ProtectedRoute>
            <Database />
          </ProtectedRoute>
        }
      />
      <Route
        path="/about"
        element={
          <ProtectedRoute>
            <About />
          </ProtectedRoute>
        }
      />
      <Route
        path="/test"
        element={
          <ProtectedRoute>
            <TestComponents />
          </ProtectedRoute>
        }
      />

      {/* Error pages */}
      <Route path="/error/404" element={<ErrorPage error={{ status: 404 }} onGoHome={() => window.location.href = '/dashboard'} />} />
      <Route path="/error/500" element={<ErrorPage error={{ status: 500 }} onGoHome={() => window.location.href = '/dashboard'} />} />
      <Route path="/error/403" element={<ErrorPage error={{ status: 403 }} onGoHome={() => window.location.href = '/dashboard'} />} />
      <Route path="/error/401" element={<ErrorPage error={{ status: 401 }} onGoHome={() => window.location.href = '/login'} />} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/error/404" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ConfigProvider>
          <I18nProvider>
            <ThemeProvider>
              <AuthProvider>
                <NotificationProvider>
                  <AppRoutes />
                </NotificationProvider>
              </AuthProvider>
            </ThemeProvider>
          </I18nProvider>
        </ConfigProvider>
      </Router>
    </ErrorBoundary>
  )
}
