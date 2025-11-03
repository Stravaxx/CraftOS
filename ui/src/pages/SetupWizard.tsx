import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group'
import { useConfig } from '../contexts/ConfigContext'
import { AppConfig } from '../config.tsx'
import { ChevronRight, ChevronLeft, Check } from 'lucide-react'

export function SetupWizard() {
  const navigate = useNavigate()
  const { config, updateConfig } = useConfig()
  const [step, setStep] = useState(1)
  const [setupData, setSetupData] = useState<Partial<AppConfig>>({
    appName: config.appName,
    database: { ...config.database },
    admin: { ...config.admin },
    security: { ...config.security },
    plugins: []
  })
  const [isRestoring, setIsRestoring] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const totalSteps = 5
  const progress = (step / totalSteps) * 100

  const validatePassword = () => {
    if (password !== confirmPassword) {
      alert('Passwords do not match')
      return false
    }
    if (password.length < setupData.security!.minPasswordLength) {
      alert(`Password must be at least ${setupData.security!.minPasswordLength} characters`)
      return false
    }
    if (setupData.security!.requireUppercase && !/[A-Z]/.test(password)) {
      alert('Password must contain at least one uppercase letter')
      return false
    }
    if (setupData.security!.requireLowercase && !/[a-z]/.test(password)) {
      alert('Password must contain at least one lowercase letter')
      return false
    }
    if (setupData.security!.requireNumbers && !/[0-9]/.test(password)) {
      alert('Password must contain at least one number')
      return false
    }
    return true
  }

  const handleNext = async () => {
    if (step === 2 && isRestoring === null) {
      alert('Please select an option')
      return
    }

    if (step === 2 && !isRestoring) {
      if (!setupData.admin?.firstName || !setupData.admin?.email || !password) {
        alert('Please fill in all required fields')
        return
      }
      if (!validatePassword()) return
      
      // Hash password (simplified - in production use proper hashing)
      setSetupData({
        ...setupData,
        admin: {
          ...setupData.admin!,
          passwordHash: btoa(password) // Simple base64 for demo
        }
      })
    }

    if (step === 3) {
      if (!setupData.database?.type || !setupData.database?.name || !setupData.database?.dataLocation) {
        alert('Please fill in all required database fields')
        return
      }
      if (setupData.database.type !== 'sqlite') {
        if (!setupData.database.host || !setupData.database.port || !setupData.database.user || !setupData.database.password) {
          alert('Please fill in all database connection fields')
          return
        }
      }
    }

    if (step === totalSteps) {
      // Save configuration
      const finalConfig: AppConfig = {
        ...config,
        ...setupData,
        configured: true
      } as AppConfig

      await updateConfig(finalConfig)
      navigate('/login')
      return
    }

    setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <Card className="w-full max-w-2xl bg-black/80 backdrop-blur-xl border-white/10">
        <CardHeader>
          <div className="mb-4">
            <Progress value={progress} className="h-2" />
            <p className="text-white/60 text-sm mt-2">Step {step} of {totalSteps}</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Welcome */}
          {step === 1 && (
            <div className="text-center space-y-6 py-12">
              <h1 className="text-4xl text-white mb-4">
                Welcome to {setupData.appName}
              </h1>
              <p className="text-white/60 text-lg mb-8">
                Let's get your Minecraft server panel configured
              </p>
              <div className="w-24 h-24 mx-auto mb-8 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 rounded-2xl flex items-center justify-center">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="var(--theme-color)">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          )}

          {/* Step 2: Restore or Create Admin */}
          {step === 2 && (
            <div className="space-y-6">
              {isRestoring === null ? (
                <>
                  <CardTitle className="text-white">Setup Type</CardTitle>
                  <CardDescription className="text-white/60">
                    Are you restoring from a backup or starting fresh?
                  </CardDescription>
                  <RadioGroup className="space-y-4">
                    <div 
                      onClick={() => setIsRestoring(false)}
                      className="flex items-center space-x-3 p-4 rounded-lg border border-white/10 hover:bg-white/5 cursor-pointer"
                    >
                      <RadioGroupItem value="new" id="new" />
                      <Label htmlFor="new" className="text-white cursor-pointer flex-1">
                        <div>
                          <p className="font-medium">Create New Setup</p>
                          <p className="text-sm text-white/60">Start with a fresh installation</p>
                        </div>
                      </Label>
                    </div>
                    <div 
                      onClick={() => setIsRestoring(true)}
                      className="flex items-center space-x-3 p-4 rounded-lg border border-white/10 hover:bg-white/5 cursor-pointer"
                    >
                      <RadioGroupItem value="restore" id="restore" />
                      <Label htmlFor="restore" className="text-white cursor-pointer flex-1">
                        <div>
                          <p className="font-medium">Restore from Backup</p>
                          <p className="text-sm text-white/60">Import previous configuration</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </>
              ) : isRestoring ? (
                <>
                  <CardTitle className="text-white">Restore from Backup</CardTitle>
                  <CardDescription className="text-white/60">
                    Upload your backup file to restore
                  </CardDescription>
                  <div className="border-2 border-dashed border-white/20 rounded-lg p-12 text-center hover:border-white/40 transition-colors cursor-pointer">
                    <p className="text-white mb-2">Click to upload or drag and drop</p>
                    <p className="text-sm text-white/60">Backup file (.zip)</p>
                  </div>
                </>
              ) : (
                <>
                  <CardTitle className="text-white">Create Admin Account</CardTitle>
                  <CardDescription className="text-white/60">
                    Set up the administrator account
                  </CardDescription>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white">First Name / Pseudo *</Label>
                      <Input
                        value={setupData.admin?.firstName || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          admin: { ...setupData.admin!, firstName: e.target.value }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white">Last Name (Optional)</Label>
                      <Input
                        value={setupData.admin?.lastName || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          admin: { ...setupData.admin!, lastName: e.target.value }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Email Address *</Label>
                    <Input
                      type="email"
                      value={setupData.admin?.email || ''}
                      onChange={(e) => setSetupData({
                        ...setupData,
                        admin: { ...setupData.admin!, email: e.target.value }
                      })}
                      className="bg-white/5 border-white/10 text-white"
                      placeholder="admin@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Password *</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-white/5 border-white/10 text-white"
                      placeholder="Enter password"
                    />
                    <p className="text-xs text-white/60">
                      Min {setupData.security?.minPasswordLength} characters
                      {setupData.security?.requireUppercase && ', uppercase'}
                      {setupData.security?.requireLowercase && ', lowercase'}
                      {setupData.security?.requireNumbers && ', numbers'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Confirm Password *</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-white/5 border-white/10 text-white"
                      placeholder="Confirm password"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 3: Database Configuration */}
          {step === 3 && (
            <div className="space-y-6">
              <CardTitle className="text-white">Database Configuration</CardTitle>
              <CardDescription className="text-white/60">
                Configure your database connection
              </CardDescription>
              
              <div className="space-y-2">
                <Label className="text-white">Database Type</Label>
                <Select 
                  value={setupData.database?.type} 
                  onValueChange={(v: any) => setSetupData({
                    ...setupData,
                    database: { ...setupData.database!, type: v }
                  })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black/90 border-white/10">
                    <SelectItem value="sqlite">SQLite</SelectItem>
                    <SelectItem value="postgresql">PostgreSQL</SelectItem>
                    <SelectItem value="mariadb">MariaDB</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {setupData.database?.type !== 'sqlite' && (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2 space-y-2">
                      <Label className="text-white">Host Address</Label>
                      <Input
                        value={setupData.database?.host || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          database: { ...setupData.database!, host: e.target.value }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="localhost"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white">Port</Label>
                      <Input
                        type="number"
                        value={setupData.database?.port || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          database: { ...setupData.database!, port: parseInt(e.target.value) }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="5432"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Database Name</Label>
                    <Input
                      value={setupData.database?.name || ''}
                      onChange={(e) => setSetupData({
                        ...setupData,
                        database: { ...setupData.database!, name: e.target.value }
                      })}
                      className="bg-white/5 border-white/10 text-white"
                      placeholder="minecraft_panel"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white">Username</Label>
                      <Input
                        value={setupData.database?.user || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          database: { ...setupData.database!, user: e.target.value }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="dbuser"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white">Password</Label>
                      <Input
                        type="password"
                        value={setupData.database?.password || ''}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          database: { ...setupData.database!, password: e.target.value }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="•��••••••"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label className="text-white">Data Location</Label>
                <Input
                  value={setupData.database?.dataLocation || ''}
                  onChange={(e) => setSetupData({
                    ...setupData,
                    database: { ...setupData.database!, dataLocation: e.target.value }
                  })}
                  className="bg-white/5 border-white/10 text-white"
                  placeholder="/var/lib/minecraft-panel"
                />
              </div>
            </div>
          )}

          {/* Step 4: Plugins */}
          {step === 4 && (
            <div className="space-y-6">
              <CardTitle className="text-white">Add Plugins</CardTitle>
              <CardDescription className="text-white/60">
                Select plugins to install (optional)
              </CardDescription>
              
              <div className="space-y-3">
                {[
                  { id: 'discord', name: 'Discord Integration', description: 'Connect with Discord webhooks and bots' },
                  { id: 'backup', name: 'Auto Backup', description: 'Automated backup scheduling' },
                  { id: 'monitoring', name: 'Advanced Monitoring', description: 'Detailed performance analytics' },
                  { id: 'firewall', name: 'Firewall Manager', description: 'Manage server firewall rules' }
                ].map(plugin => (
                  <div 
                    key={plugin.id}
                    onClick={() => {
                      const plugins = setupData.plugins || []
                      const index = plugins.indexOf(plugin.id)
                      if (index > -1) {
                        plugins.splice(index, 1)
                      } else {
                        plugins.push(plugin.id)
                      }
                      setSetupData({ ...setupData, plugins: [...plugins] })
                    }}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      setupData.plugins?.includes(plugin.id)
                        ? 'bg-[var(--theme-color)]/10 border-[var(--theme-color)]/40'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium">{plugin.name}</p>
                        <p className="text-sm text-white/60">{plugin.description}</p>
                      </div>
                      {setupData.plugins?.includes(plugin.id) && (
                        <Check className="w-5 h-5 text-[var(--theme-color)]" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white">
                Check for Updates
              </Button>
            </div>
          )}

          {/* Step 5: Final Settings */}
          {step === 5 && (
            <div className="space-y-6">
              <CardTitle className="text-white">Final Settings</CardTitle>
              <CardDescription className="text-white/60">
                Review and confirm your configuration
              </CardDescription>

              <div className="space-y-4">
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-white/60 text-sm mb-1">Admin Account</p>
                  <p className="text-white">{setupData.admin?.firstName} {setupData.admin?.lastName}</p>
                  <p className="text-white/60 text-sm">{setupData.admin?.email}</p>
                </div>

                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-white/60 text-sm mb-1">Database</p>
                  <p className="text-white">{setupData.database?.type?.toUpperCase()}</p>
                  <p className="text-white/60 text-sm">{setupData.database?.dataLocation}</p>
                </div>

                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-white/60 text-sm mb-1">Plugins</p>
                  <p className="text-white">{setupData.plugins?.length || 0} plugin(s) selected</p>
                </div>
              </div>

              <div className="p-4 bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 rounded-lg">
                <p className="text-[var(--theme-color)] text-sm">
                  ✓ Configuration is complete and ready to be saved
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t border-white/10">
            <Button
              onClick={handleBack}
              disabled={step === 1}
              variant="ghost"
              className="text-white/60 hover:text-white hover:bg-white/5"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white"
            >
              {step === totalSteps ? 'Finish' : 'Continue'}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
