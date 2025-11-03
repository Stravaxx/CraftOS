import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Separator } from '../components/ui/separator'
import { connectedAppService } from '../services/connectedAppService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [oauthProviders, setOauthProviders] = useState<Array<{ id: string; name: string }>>([])
  const { signUp } = useAuth()
  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()
  const navigate = useNavigate()

  useEffect(() => {
    loadOAuthProviders()
  }, [])

  const loadOAuthProviders = async () => {
    await handleApiCall(async () => {
      const providers = await connectedAppService.getOAuthProviders()
      setOauthProviders(providers)
    })
  }

  const handleOAuthRegister = async (provider: string) => {
    await handleApiCall(async () => {
      const { authUrl } = await connectedAppService.getOAuthUrl(provider)
      window.location.href = authUrl
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const result = await signUp(email, password, name)
    
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-zinc-900 to-black p-4">
      {/* Pixelated background effect */}
      <div className="fixed inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: `
               linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent),
               linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent)
             `,
             backgroundSize: '4px 4px',
           }}
      />

      <div className="w-full max-w-md relative">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-green-500/20 blur-3xl rounded-full" />
        
        {/* Register card */}
        <div className="relative backdrop-blur-xl bg-black/60 border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/30 blur-xl" />
              <div className="relative w-20 h-20 bg-green-500/20 border-2 border-green-500/40 rounded-xl flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-12 h-12" style={{ imageRendering: 'pixelated' }}>
                  <rect x="4" y="4" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="4" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="12" y="4" width="4" height="4" fill="#05DF72" />
                  <rect x="16" y="4" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="4" y="8" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="16" y="8" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="4" y="12" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="12" width="8" height="4" fill="#05DF72" opacity="0.5" />
                  <rect x="16" y="12" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="16" width="8" height="4" fill="#05DF72" opacity="0.7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl text-white mb-2 tracking-wide" style={{ imageRendering: 'pixelated' }}>
              Create Account
            </h1>
          </div>

          {/* OAuth Register */}
          {oauthProviders.length > 0 && (
            <div className="space-y-4">
              {oauthProviders.map((provider) => (
                <Button
                  key={provider.id}
                  type="button"
                  onClick={() => handleOAuthRegister(provider.id)}
                  className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white"
                >
                  Sign up with {provider.name}
                </Button>
              ))}

              <div className="relative">
                <Separator className="bg-white/10" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-black/60 px-2 text-xs text-white/60">or</span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name" className="text-white/80">Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-green-500/50 focus:ring-green-500/20"
                placeholder="Steve"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-green-500/50 focus:ring-green-500/20"
                placeholder="steve@minecraft.net"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-green-500/50 focus:ring-green-500/20"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-white/80">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-green-500/50 focus:ring-green-500/20"
                placeholder="••••••••"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500/20 border border-green-500/40 hover:bg-green-500/30 text-white shadow-lg shadow-green-500/20"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm text-white/60 hover:text-white transition-colors"
              >
                Already have an account? <span className="text-green-500">Sign in</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
