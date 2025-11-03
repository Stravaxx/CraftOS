import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Label } from '../components/ui/label'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Switch } from '../components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Separator } from '../components/ui/separator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { 
  Save, 
  User, 
  Shield, 
  Bell, 
  Database as DatabaseIcon, 
  Link as LinkIcon, 
  Palette,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  Calendar,
  Clock,
  Trash2,
  Plus
} from 'lucide-react'
import { useTheme, type ColorTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'
import { useI18n } from '../contexts/I18nContext'
import { connectedAppService, type ConnectedApp } from '../services/connectedAppService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

export function Settings() {
  const { user } = useAuth()
  const { theme, setTheme, colorTheme, setColorTheme, backgroundType, setBackgroundType, backgroundColor, setBackgroundColor } = useTheme()
  const { language, setLanguage, t } = useI18n()
  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  const isAdmin = user?.role === 'admin'
  
  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    username: user?.email?.split('@')[0] || '',
    email: user?.email || '',
    language: language,
    timezone: 'UTC',
  })

  // Security settings
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    sessionTimeout: '30',
    loginNotifications: true,
    allowedIPs: '',
    minPasswordLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
  })

  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    serverStatus: true,
    serverErrors: true,
    backupComplete: true,
    playerActivity: false,
    resourceAlerts: true,
    securityAlerts: true,
  })

  // Backup settings
  const [backupSettings, setBackupSettings] = useState({
    autoBackup: true,
    backupFrequency: 'daily',
    backupRetention: '7',
    backupLocation: 'cloud',
    networkConfig: {
      type: 'sftp' as 'sftp' | 'ftp' | 'ssh',
      host: '',
      port: 22,
      username: '',
      password: '',
      remotePath: '/backups'
    }
  })

  // Connected apps
  const [connectedApps, setConnectedApps] = useState<ConnectedApp[]>([])
  const [oauthProviders, setOauthProviders] = useState<Array<{ id: string; name: string }>>([])
  const [showAddAppDialog, setShowAddAppDialog] = useState(false)
  const [newAppData, setNewAppData] = useState({
    provider: 'curseforge' as ConnectedApp['provider'],
    accessToken: '',
    refreshToken: '',
    expiresAt: '',
    scope: ''
  })

  const colorThemes: { value: ColorTheme; label: string; color: string }[] = [
    { value: 'green', label: 'Green', color: '#05DF72' },
    { value: 'red', label: 'Red', color: '#EF4444' },
    { value: 'pink', label: 'Pink', color: '#EC4899' },
    { value: 'blue', label: 'Blue', color: '#3B82F6' },
    { value: 'orange', label: 'Orange', color: '#F97316' },
    { value: 'grey', label: 'Grey', color: '#6B7280' },
  ]

  // Load connected apps and OAuth providers on component mount
  useEffect(() => {
    loadConnectedApps()
    loadOAuthProviders()
  }, [])

  const loadConnectedApps = async () => {
    await handleApiCall(async () => {
      const apps = await connectedAppService.getConnectedApps()
      setConnectedApps(apps)
    })
  }

  const handleAddConnectedApp = async () => {
    await handleApiCall(async () => {
      const app = await connectedAppService.createConnectedApp(newAppData)
      setConnectedApps(prev => [...prev, app])
      setShowAddAppDialog(false)
      setNewAppData({
        provider: 'curseforge',
        accessToken: '',
        refreshToken: '',
        expiresAt: '',
        scope: ''
      })
      addNotification('success', 'Connected app added successfully')
    })
  }

  const handleDeleteConnectedApp = async (id: string) => {
    await handleApiCall(async () => {
      await connectedAppService.deleteConnectedApp(id)
      setConnectedApps(prev => prev.filter(app => app.id !== id))
      addNotification('success', 'Connected app removed successfully')
    })
  }

  const loadOAuthProviders = async () => {
    await handleApiCall(async () => {
      const providers = await connectedAppService.getOAuthProviders()
      setOauthProviders(providers)
    })
  }

  const handleOAuthConnect = async (provider: string) => {
    await handleApiCall(async () => {
      const { authUrl } = await connectedAppService.getOAuthUrl(provider)
      // Open OAuth URL in new window
      window.open(authUrl, '_blank', 'width=600,height=700')
    })
  }

  const getProviderDisplayName = (provider: string) => {
    const names = {
      curseforge: 'CurseForge',
      modrinth: 'Modrinth',
      google: 'Google Drive',
      microsoft: 'OneDrive',
      github: 'GitHub'
    }
    return names[provider as keyof typeof names] || provider
  }

  const handleSaveGeneral = () => {
    console.log('Saving general settings:', generalSettings)
    // TODO: Save to backend
  }

  const handleSaveSecurity = () => {
    console.log('Saving security settings:', securitySettings)
    // TODO: Save to backend
  }

  const handleSaveNotifications = () => {
    console.log('Saving notification settings:', notificationSettings)
    // TODO: Save to backend
  }

  const handleSaveBackups = () => {
    console.log('Saving backup settings:', backupSettings)
    // TODO: Save to backend
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account and application settings</p>
        </div>

        {/* Settings Tabs */}
        <Tabs defaultValue={isAdmin ? "general" : "appearance"} className="space-y-6">
          <TabsList className={`bg-white/5 border border-white/10 p-1 ${isAdmin ? 'grid grid-cols-6' : 'grid grid-cols-1'}`}>
            {isAdmin && (
              <>
                <TabsTrigger value="general" className="data-[state=active]:bg-[var(--theme-color)]/20">
                  <User className="w-4 h-4 mr-2" />
                  General
                </TabsTrigger>
                <TabsTrigger value="security" className="data-[state=active]:bg-[var(--theme-color)]/20">
                  <Shield className="w-4 h-4 mr-2" />
                  Security
                </TabsTrigger>
                <TabsTrigger value="notifications" className="data-[state=active]:bg-[var(--theme-color)]/20">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="backups" className="data-[state=active]:bg-[var(--theme-color)]/20">
                  <DatabaseIcon className="w-4 h-4 mr-2" />
                  Backups
                </TabsTrigger>
                <TabsTrigger value="connected-apps" className="data-[state=active]:bg-[var(--theme-color)]/20">
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Connected Apps
                </TabsTrigger>
              </>
            )}
            <TabsTrigger value="appearance" className="data-[state=active]:bg-[var(--theme-color)]/20">
              <Palette className="w-4 h-4 mr-2" />
              Appearance
            </TabsTrigger>
          </TabsList>

          {/* Admin-only Tabs */}
          {isAdmin && (
            <>
              {/* General Tab */}
              <TabsContent value="general" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">General Settings</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Update your account information and preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-foreground">Username</Label>
                  <Input
                    value={generalSettings.username}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, username: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Email</Label>
                  <Input
                    type="email"
                    value={generalSettings.email}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, email: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white">{t('settings.language')}</Label>
                    <Select value={language} onValueChange={(v: any) => { setLanguage(v); setGeneralSettings({ ...generalSettings, language: v }) }}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black/90 border-white/10">
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="de">Deutsch</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="it">Italiano</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Timezone</Label>
                    <Select value={generalSettings.timezone} onValueChange={(v) => setGeneralSettings({ ...generalSettings, timezone: v })}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black/90 border-white/10">
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">Eastern Time</SelectItem>
                        <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                        <SelectItem value="Europe/London">London</SelectItem>
                        <SelectItem value="Europe/Paris">Paris</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <Button onClick={handleSaveGeneral} className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">Security Settings</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Manage your account security and access control
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-white">Two-Factor Authentication</Label>
                    <p className="text-sm text-white/60">Add an extra layer of security to your account</p>
                  </div>
                  <Switch
                    checked={securitySettings.twoFactorEnabled}
                    onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, twoFactorEnabled: checked })}
                  />
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-white">Session Timeout (minutes)</Label>
                  <Input
                    type="number"
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                  />
                  <p className="text-sm text-white/60">Automatically log out after period of inactivity</p>
                </div>

                <Separator className="bg-white/10" />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-white">Login Notifications</Label>
                    <p className="text-sm text-white/60">Receive alerts for new login attempts</p>
                  </div>
                  <Switch
                    checked={securitySettings.loginNotifications}
                    onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, loginNotifications: checked })}
                  />
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-white">Allowed IP Addresses</Label>
                  <Input
                    placeholder="192.168.1.1, 10.0.0.1"
                    value={securitySettings.allowedIPs}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, allowedIPs: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                  />
                  <p className="text-sm text-white/60">Comma-separated list of IPs. Leave empty to allow all</p>
                </div>

                <Separator className="bg-white/10" />

                <Button onClick={handleSaveSecurity} className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white">
                  <Save className="w-4 h-4 mr-2" />
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Notification Preferences</CardTitle>
                <CardDescription className="text-white/60">
                  Choose what notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-white">Email Notifications</Label>
                    <p className="text-sm text-white/60">Receive notifications via email</p>
                  </div>
                  <Switch
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailNotifications: checked })}
                  />
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <Label className="text-white">Notification Types</Label>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Server Status Changes</p>
                        <p className="text-xs text-white/60">Online/offline status updates</p>
                      </div>
                      <Switch
                        checked={notificationSettings.serverStatus}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, serverStatus: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Server Errors</p>
                        <p className="text-xs text-white/60">Critical errors and crashes</p>
                      </div>
                      <Switch
                        checked={notificationSettings.serverErrors}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, serverErrors: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Backup Complete</p>
                        <p className="text-xs text-white/60">Backup completion notifications</p>
                      </div>
                      <Switch
                        checked={notificationSettings.backupComplete}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, backupComplete: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Player Activity</p>
                        <p className="text-xs text-white/60">Player joins and leaves</p>
                      </div>
                      <Switch
                        checked={notificationSettings.playerActivity}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, playerActivity: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Resource Alerts</p>
                        <p className="text-xs text-white/60">High CPU/RAM usage warnings</p>
                      </div>
                      <Switch
                        checked={notificationSettings.resourceAlerts}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, resourceAlerts: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">Security Alerts</p>
                        <p className="text-xs text-white/60">Suspicious activity and login attempts</p>
                      </div>
                      <Switch
                        checked={notificationSettings.securityAlerts}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, securityAlerts: checked })}
                      />
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <Button onClick={handleSaveNotifications} className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white">
                  <Save className="w-4 h-4 mr-2" />
                  Save Notification Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Backups Tab */}
          <TabsContent value="backups" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Backup Settings</CardTitle>
                <CardDescription className="text-white/60">
                  Configure automatic backups for your servers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-white">Automatic Backups</Label>
                    <p className="text-sm text-white/60">Enable scheduled automatic backups</p>
                  </div>
                  <Switch
                    checked={backupSettings.autoBackup}
                    onCheckedChange={(checked) => setBackupSettings({ ...backupSettings, autoBackup: checked })}
                  />
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-white">Backup Frequency</Label>
                  <Select value={backupSettings.backupFrequency} onValueChange={(v) => setBackupSettings({ ...backupSettings, backupFrequency: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/10">
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Backup Retention (days)</Label>
                  <Input
                    type="number"
                    value={backupSettings.backupRetention}
                    onChange={(e) => setBackupSettings({ ...backupSettings, backupRetention: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                  />
                  <p className="text-sm text-white/60">Number of days to keep old backups</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Backup Location</Label>
                  <Select value={backupSettings.backupLocation} onValueChange={(v) => setBackupSettings({ ...backupSettings, backupLocation: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/10">
                      <SelectItem value="cloud">Cloud Storage</SelectItem>
                      <SelectItem value="local">Local Server</SelectItem>
                      <SelectItem value="network">Network Server</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {backupSettings.backupLocation === 'network' && (
                  <div className="space-y-4 p-4 bg-white/5 border border-white/10 rounded-lg">
                    <Label className="text-white">Network Configuration</Label>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white text-sm">Protocol</Label>
                        <Select
                          value={backupSettings.networkConfig.type}
                          onValueChange={(value: 'sftp' | 'ftp' | 'ssh') =>
                            setBackupSettings(prev => ({
                              ...prev,
                              networkConfig: { ...prev.networkConfig, type: value }
                            }))
                          }
                        >
                          <SelectTrigger className="bg-white/5 border-white/10 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-black/90 border-white/10">
                            <SelectItem value="sftp">SFTP</SelectItem>
                            <SelectItem value="ftp">FTP</SelectItem>
                            <SelectItem value="ssh">SSH</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-white text-sm">Port</Label>
                        <Input
                          type="number"
                          value={backupSettings.networkConfig.port}
                          onChange={(e) => setBackupSettings(prev => ({
                            ...prev,
                            networkConfig: { ...prev.networkConfig, port: parseInt(e.target.value) }
                          }))}
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-white text-sm">Host</Label>
                      <Input
                        value={backupSettings.networkConfig.host}
                        onChange={(e) => setBackupSettings(prev => ({
                          ...prev,
                          networkConfig: { ...prev.networkConfig, host: e.target.value }
                        }))}
                        placeholder="example.com or 192.168.1.100"
                        className="bg-white/5 border-white/10 text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white text-sm">Username</Label>
                        <Input
                          value={backupSettings.networkConfig.username}
                          onChange={(e) => setBackupSettings(prev => ({
                            ...prev,
                            networkConfig: { ...prev.networkConfig, username: e.target.value }
                          }))}
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>

                      <div>
                        <Label className="text-white text-sm">Password</Label>
                        <Input
                          type="password"
                          value={backupSettings.networkConfig.password}
                          onChange={(e) => setBackupSettings(prev => ({
                            ...prev,
                            networkConfig: { ...prev.networkConfig, password: e.target.value }
                          }))}
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-white text-sm">Remote Path</Label>
                      <Input
                        value={backupSettings.networkConfig.remotePath}
                        onChange={(e) => setBackupSettings(prev => ({
                          ...prev,
                          networkConfig: { ...prev.networkConfig, remotePath: e.target.value }
                        }))}
                        placeholder="/backups/minecraft"
                        className="bg-white/5 border-white/10 text-white"
                      />
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full bg-white/5 border-white/10 hover:bg-white/10 text-white"
                    >
                      Test Connection
                    </Button>
                  </div>
                )}

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <Label className="text-white">Recent Backups</Label>
                  <div className="space-y-2">
                    {[
                      { name: 'Survival Server', date: '2024-10-31 14:30', size: '2.4 GB' },
                      { name: 'Creative Server', date: '2024-10-31 14:30', size: '1.8 GB' },
                      { name: 'Skyblock Server', date: '2024-10-31 14:30', size: '3.1 GB' },
                    ].map((backup, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg">
                        <div>
                          <p className="text-white text-sm">{backup.name}</p>
                          <p className="text-xs text-white/60">{backup.date} • {backup.size}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" className="text-white/60 hover:text-white">
                            Download
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <Button onClick={handleSaveBackups} className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white">
                  <Save className="w-4 h-4 mr-2" />
                  Save Backup Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Connected Apps Tab */}
          <TabsContent value="connected-apps" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">Connected Applications</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Manage third-party app integrations for enhanced functionality
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {connectedApps.length === 0 ? (
                  <div className="text-center py-8">
                    <LinkIcon className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/60">No connected applications yet</p>
                    <p className="text-white/40 text-sm">Connect your accounts to access additional features</p>
                  </div>
                ) : (
                  connectedApps.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 rounded-lg flex items-center justify-center">
                          <LinkIcon className="w-6 h-6" style={{ color: 'var(--theme-color)' }} />
                        </div>
                        <div>
                          <p className="text-white font-medium">{getProviderDisplayName(app.provider)}</p>
                          <p className="text-xs text-white/60">
                            Connected on {new Date(app.createdAt).toLocaleDateString()}
                            {app.expiresAt && ` • Expires ${new Date(app.expiresAt).toLocaleDateString()}`}
                          </p>
                          {app.scope && (
                            <p className="text-xs text-white/40">Scope: {app.scope}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className="bg-[var(--theme-color)]/20 text-[var(--theme-color)] border-[var(--theme-color)]/30">
                          <Check className="w-3 h-3 mr-1" />
                          Connected
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-400 hover:text-red-300"
                          onClick={() => handleDeleteConnectedApp(app.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))
                )}

                <Separator className="bg-white/10" />

                {/* OAuth Providers */}
                <div>
                  <h4 className="text-white font-medium mb-3">Connect with OAuth</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {oauthProviders.map((provider) => {
                      const isConnected = connectedApps.some(app => app.provider === provider.id)
                      return (
                        <Button
                          key={provider.id}
                          variant="outline"
                          className={`justify-start ${isConnected ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                          onClick={() => !isConnected && handleOAuthConnect(provider.id)}
                          disabled={isConnected}
                        >
                          <LinkIcon className="w-4 h-4 mr-2" />
                          {isConnected ? 'Connected' : `Connect ${provider.name}`}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <Button
                  className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white"
                  onClick={() => setShowAddAppDialog(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add API Integration
                </Button>
              </CardContent>
            </Card>

            {/* Add Connected App Dialog */}
            {showAddAppDialog && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <Card className="bg-black/90 border-white/10 w-full max-w-md mx-4">
                  <CardHeader>
                    <CardTitle className="text-white">Add Connected Application</CardTitle>
                    <CardDescription className="text-white/60">
                      Connect your account to enable additional features
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-white">Provider</Label>
                      <Select
                        value={newAppData.provider}
                        onValueChange={(value: ConnectedApp['provider']) =>
                          setNewAppData(prev => ({ ...prev, provider: value }))
                        }
                      >
                        <SelectTrigger className="bg-white/5 border-white/10 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-black/90 border-white/10">
                          <SelectItem value="curseforge">CurseForge</SelectItem>
                          <SelectItem value="modrinth">Modrinth</SelectItem>
                          <SelectItem value="google">Google Drive</SelectItem>
                          <SelectItem value="microsoft">OneDrive</SelectItem>
                          <SelectItem value="github">GitHub</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-white">Access Token</Label>
                      <Input
                        type="password"
                        value={newAppData.accessToken}
                        onChange={(e) => setNewAppData(prev => ({ ...prev, accessToken: e.target.value }))}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="Enter access token"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Refresh Token (Optional)</Label>
                      <Input
                        type="password"
                        value={newAppData.refreshToken}
                        onChange={(e) => setNewAppData(prev => ({ ...prev, refreshToken: e.target.value }))}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="Enter refresh token"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Expires At (Optional)</Label>
                      <Input
                        type="datetime-local"
                        value={newAppData.expiresAt}
                        onChange={(e) => setNewAppData(prev => ({ ...prev, expiresAt: e.target.value }))}
                        className="bg-white/5 border-white/10 text-white"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Scope (Optional)</Label>
                      <Input
                        value={newAppData.scope}
                        onChange={(e) => setNewAppData(prev => ({ ...prev, scope: e.target.value }))}
                        className="bg-white/5 border-white/10 text-white"
                        placeholder="Enter OAuth scope"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={handleAddConnectedApp}
                        className="flex-1 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white"
                      >
                        Add Integration
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setShowAddAppDialog(false)}
                        className="flex-1 text-white/60 hover:text-white"
                      >
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
            </>
          )}

          {/* User Settings */}
          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Appearance Settings</CardTitle>
                <CardDescription className="text-white/60">
                  Customize the look and feel of your panel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-white">Theme</Label>
                  <div className="flex gap-4">
                    <Button
                      onClick={() => setTheme('dark')}
                      className={`flex-1 ${theme === 'dark' ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40' : 'bg-white/5 border-white/10'}`}
                    >
                      Dark
                    </Button>
                    <Button
                      onClick={() => setTheme('light')}
                      className={`flex-1 ${theme === 'light' ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40' : 'bg-white/5 border-white/10'}`}
                    >
                      Light
                    </Button>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-white">Color Theme</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {colorThemes.map((ct) => (
                      <button
                        key={ct.value}
                        onClick={() => setColorTheme(ct.value)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          colorTheme === ct.value
                            ? 'border-[var(--theme-color)] bg-[var(--theme-color)]/10'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div
                          className="w-full h-8 rounded mb-2"
                          style={{ backgroundColor: ct.color }}
                        />
                        <p className="text-white text-sm text-center">{ct.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-white">Background Type</Label>
                  <div className="flex gap-4">
                    <Button
                      onClick={() => setBackgroundType('default')}
                      className={`flex-1 ${backgroundType === 'default' ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40' : 'bg-white/5 border-white/10'}`}
                    >
                      Default
                    </Button>
                    <Button
                      onClick={() => setBackgroundType('color')}
                      className={`flex-1 ${backgroundType === 'color' ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40' : 'bg-white/5 border-white/10'}`}
                    >
                      Color
                    </Button>
                    <Button
                      onClick={() => setBackgroundType('image')}
                      className={`flex-1 ${backgroundType === 'image' ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40' : 'bg-white/5 border-white/10'}`}
                    >
                      Image
                    </Button>
                  </div>
                </div>

                {backgroundType === 'color' && (
                  <div className="space-y-2">
                    <Label className="text-white">Background Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="w-20 h-10 bg-white/5 border-white/10"
                      />
                      <Input
                        type="text"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="flex-1 bg-white/5 border-white/10 text-white"
                      />
                    </div>
                  </div>
                )}

                {backgroundType === 'image' && (
                  <div className="space-y-2">
                    <Label className="text-white">Background Image</Label>
                    <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-white/40 transition-colors cursor-pointer">
                      <ImageIcon className="w-12 h-12 text-white/40 mx-auto mb-4" />
                      <p className="text-white mb-2">Upload Background Image</p>
                      <p className="text-sm text-white/60">PNG, JPG up to 10MB</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
