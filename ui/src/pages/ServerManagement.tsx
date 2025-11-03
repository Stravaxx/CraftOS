import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Switch } from '../components/ui/switch'
import { 
  Terminal as TerminalIcon, FileText, Puzzle, Settings as SettingsIcon, 
  Users, ShieldAlert, Play, Square, RotateCcw, Trash2,
  Upload, Download, Save, Plus, Minus, Server as ServerIcon, Loader2
} from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/dialog'
import { Alert, AlertDescription } from '../components/ui/alert'
import { MinecraftAddons } from '../components/MinecraftAddons'
import { FileBrowser } from '../components/FileBrowser'
import { MOTDEditor } from '../components/MOTDEditor'
import { serverService, Server, ConsoleLog } from '../services/serverService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

export function ServerManagement() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [server, setServer] = useState<Server | null>(null)
  const [loading, setLoading] = useState(true)
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([])
  const [command, setCommand] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [whitelistUsers, setWhitelistUsers] = useState<string[]>([])
  const [blacklistUsers, setBlacklistUsers] = useState<string[]>([])
  const [newUser, setNewUser] = useState('')
  const [whitelistEnabled, setWhitelistEnabled] = useState(false)
  
  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  useEffect(() => {
    if (id) {
      loadServer(id)
      loadServerLogs(id)
    }
  }, [id])

  const loadServer = async (serverId: string) => {
    setLoading(true)
    const serverData = await handleApiCall(async () => {
      const server = await serverService.getServer(serverId)
      setServer(server)
      setWhitelistUsers(server.whitelist || [])
      setBlacklistUsers(server.blacklist || [])
      setWhitelistEnabled(server.whitelistEnabled || false)
      return server
    })
    
    if (!serverData) {
      navigate('/dashboard')
    }
    setLoading(false)
  }

  const loadServerLogs = async (serverId: string) => {
    await handleApiCall(async () => {
      const logs = await serverService.getServerLogs(serverId, 50)
      setConsoleLogs(logs)
    })
  }

  const updateServer = async (updates: Partial<Server>) => {
    if (!server || !id) return

    await handleApiCall(async () => {
      const updatedServer = await serverService.updateServer(id, updates)
      setServer(updatedServer)
    }, {
      successMessage: 'Server updated successfully',
      errorMessage: 'Failed to update server'
    })
  }

  const updateServerProperties = async (properties: Record<string, any>) => {
    if (!server || !id) return

    await handleApiCall(async () => {
      await serverService.updateServerProperties(id, properties)
      // Update local server state
      setServer(prev => prev ? {
        ...prev,
        properties: { ...prev.properties, ...properties }
      } : null)
    }, {
      successMessage: 'Server properties updated successfully',
      errorMessage: 'Failed to update server properties'
    })
  }

  const sendCommand = async () => {
    if (!command.trim() || !server?.id) return

    const newLog: ConsoleLog = {
      timestamp: new Date().toISOString(),
      type: 'command',
      message: `> ${command}`
    }

    setConsoleLogs(prev => [...prev, newLog])

    await handleApiCall(async () => {
      await serverService.sendCommand(server.id, command)
      
      const responseLog: ConsoleLog = {
        timestamp: new Date().toISOString(),
        type: 'info',
        message: `Command executed: ${command}`
      }
      
      setConsoleLogs(prev => [...prev, responseLog])
      setCommand('')
      
      // Reload logs after a short delay to get server response
      setTimeout(() => loadServerLogs(server.id), 1000)
    }, {
      errorMessage: 'Failed to send command'
    })
  }

  const handleServerAction = async (action: 'start' | 'stop' | 'restart') => {
    if (!server?.id) return

    await handleApiCall(async () => {
      switch (action) {
        case 'start':
          await serverService.startServer(server.id)
          break
        case 'stop':
          await serverService.stopServer(server.id)
          break
        case 'restart':
          await serverService.restartServer(server.id)
          break
      }
      
      // Update server status optimistically
      setServer(prev => prev ? { ...prev, status: action === 'stop' ? 'stopping' : 'starting' } : null)
      
      // Reload server data after a delay
      setTimeout(() => loadServer(server.id), 2000)
    }, {
      successMessage: `Server ${action} initiated`,
      errorMessage: `Failed to ${action} server`
    })
  }

  const handleWhitelistUpdate = async () => {
    if (!server?.id) return

    await handleApiCall(async () => {
      await serverService.updateWhitelist(server.id, whitelistUsers, whitelistEnabled)
      setServer(prev => prev ? { ...prev, whitelist: whitelistUsers, whitelistEnabled } : null)
    }, {
      successMessage: 'Whitelist updated successfully',
      errorMessage: 'Failed to update whitelist'
    })
  }

  const handleBlacklistUpdate = async () => {
    if (!server?.id) return

    await handleApiCall(async () => {
      await serverService.updateBlacklist(server.id, blacklistUsers)
      setServer(prev => prev ? { ...prev, blacklist: blacklistUsers } : null)
    }, {
      successMessage: 'Blacklist updated successfully',
      errorMessage: 'Failed to update blacklist'
    })
  }

  const addToWhitelist = () => {
    if (newUser.trim() && !whitelistUsers.includes(newUser.trim())) {
      setWhitelistUsers(prev => [...prev, newUser.trim()])
      setNewUser('')
    }
  }

  const removeFromWhitelist = (username: string) => {
    setWhitelistUsers(prev => prev.filter(user => user !== username))
  }

  const addToBlacklist = () => {
    if (newUser.trim() && !blacklistUsers.includes(newUser.trim())) {
      setBlacklistUsers(prev => [...prev, newUser.trim()])
      setNewUser('')
    }
  }

  const removeFromBlacklist = (username: string) => {
    setBlacklistUsers(prev => prev.filter(user => user !== username))
  }

  const deleteServer = async () => {
    if (!server?.id) return

    await handleApiCall(async () => {
      await serverService.deleteServer(server.id)
      navigate('/dashboard')
    }, {
      successMessage: 'Server deleted successfully',
      errorMessage: 'Failed to delete server'
    })
    
    setDeleteDialogOpen(false)
  }

  if (loading) {
    return (
      <Layout>
        <div className="text-white/60">Loading server...</div>
      </Layout>
    )
  }

  if (!server) {
    return (
      <Layout>
        <div className="text-white/60">Server not found</div>
      </Layout>
    )
  }

  const isOnline = server.status === 'online'

  return (
    <Layout>
      <div className="space-y-6">
        {/* Server Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 rounded-lg flex items-center justify-center">
              <ServerIcon className="w-8 h-8 text-[var(--theme-color)]" />
            </div>
            <div>
              <h1 className="text-white mb-1">{server.name}</h1>
              <p className="text-white/60">{server.ip}:{server.port}</p>
            </div>
            <div className={`px-3 py-1 rounded-full border text-xs ${
              isOnline 
                ? 'bg-[var(--theme-color)]/10 border-[var(--theme-color)]/30 text-[var(--theme-color)]' 
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => handleServerAction(isOnline ? 'stop' : 'start')}
              className={isOnline ? 'bg-red-500 hover:bg-red-600' : 'bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black'}
              disabled={server.status === 'starting' || server.status === 'stopping'}
            >
              {server.status === 'starting' || server.status === 'stopping' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : isOnline ? (
                <Square className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {server.status === 'starting' ? 'Starting...' : 
               server.status === 'stopping' ? 'Stopping...' :
               isOnline ? 'Stop' : 'Start'}
            </Button>
            <Button 
              onClick={() => handleServerAction('restart')} 
              variant="outline" 
              className="border-white/10"
              disabled={server.status === 'starting' || server.status === 'stopping'}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Restart
            </Button>
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-black/95 border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle className="text-white">Delete Server</DialogTitle>
                </DialogHeader>
                <Alert>
                  <AlertDescription>
                    Are you sure you want to delete this server? This action cannot be undone.
                  </AlertDescription>
                </Alert>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                  <Button variant="destructive" onClick={deleteServer}>Delete Server</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/40 text-sm mb-1">Players</p>
            <p className="text-white">{server.currentPlayers}/{server.maxPlayers}</p>
          </div>
          <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/40 text-sm mb-1">Version</p>
            <p className="text-white">{server.version}</p>
          </div>
          <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/40 text-sm mb-1">RAM</p>
            <p className="text-white">{server.ram} GB</p>
          </div>
          <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/40 text-sm mb-1">Loader</p>
            <p className="text-white">{server.loader}</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="console" className="w-full">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="console"><TerminalIcon className="w-4 h-4 mr-2" />Console</TabsTrigger>
            <TabsTrigger value="files"><FileText className="w-4 h-4 mr-2" />Files</TabsTrigger>
            <TabsTrigger value="plugins"><Puzzle className="w-4 h-4 mr-2" />Plugins</TabsTrigger>
            <TabsTrigger value="players"><Users className="w-4 h-4 mr-2" />Players</TabsTrigger>
            <TabsTrigger value="settings"><SettingsIcon className="w-4 h-4 mr-2" />Settings</TabsTrigger>
            <TabsTrigger value="motd"><FileText className="w-4 h-4 mr-2" />MOTD</TabsTrigger>
          </TabsList>

          {/* Console Tab */}
          <TabsContent value="console" className="space-y-4">
            <div className="backdrop-blur-sm bg-black/50 border border-white/10 rounded-xl p-4 h-[400px] overflow-y-auto font-mono text-sm">
              {consoleLogs.map((log, i) => (
                <div key={i} className="mb-1">
                  <span className="text-white/40">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                  <span className={`ml-2 ${
                    log.type === 'error' ? 'text-red-400' :
                    log.type === 'warn' ? 'text-yellow-400' :
                    log.type === 'command' ? 'text-[var(--theme-color)]' :
                    'text-white/80'
                  }`}>{log.message}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendCommand()}
                placeholder="Enter command..."
                className="bg-white/5 border-white/10 text-white font-mono"
                disabled={!isOnline}
              />
              <Button onClick={sendCommand} disabled={!isOnline} className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                Send
              </Button>
            </div>
          </TabsContent>

          {/* Files Tab */}
          <TabsContent value="files">
            <FileBrowser serverId={server.id} />
          </TabsContent>

          {/* Plugins Tab */}
          <TabsContent value="plugins">
            <MinecraftAddons 
              serverVersion={server.version} 
              serverId={server.id}
              loader={server.loader}
            />
          </TabsContent>

          {/* Players Tab */}
          <TabsContent value="players" className="space-y-4">
            {/* Online Players */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6">
              <h3 className="text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Online Players ({server.currentPlayers})
              </h3>
              <p className="text-white/60 text-center">No players online</p>
            </div>

            {/* Whitelist Management */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" />
                  Whitelist
                </h3>
                <div className="flex items-center gap-2">
                  <Label className="text-white/60">Enable Whitelist</Label>
                  <Switch
                    checked={whitelistEnabled}
                    onCheckedChange={setWhitelistEnabled}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Input
                  value={newUser}
                  onChange={(e) => setNewUser(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToWhitelist()}
                  placeholder="Enter username..."
                  className="bg-white/5 border-white/10 text-white"
                />
                <Button onClick={addToWhitelist} className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {whitelistUsers.map((username, index) => (
                  <div key={index} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-3">
                    <span className="text-white">{username}</span>
                    <Button
                      onClick={() => removeFromWhitelist(username)}
                      variant="destructive"
                      size="sm"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {whitelistUsers.length === 0 && (
                  <p className="text-white/60 text-center py-4">No users in whitelist</p>
                )}
              </div>

              <Button onClick={handleWhitelistUpdate} className="w-full bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                <Save className="w-4 h-4 mr-2" />
                Save Whitelist
              </Button>
            </div>

            {/* Blacklist Management */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-400" />
                Blacklist
              </h3>

              <div className="flex gap-2">
                <Input
                  value={newUser}
                  onChange={(e) => setNewUser(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToBlacklist()}
                  placeholder="Enter username..."
                  className="bg-white/5 border-white/10 text-white"
                />
                <Button onClick={addToBlacklist} className="bg-red-500 hover:bg-red-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Ban
                </Button>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {blacklistUsers.map((username, index) => (
                  <div key={index} className="flex items-center justify-between bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                    <span className="text-white">{username}</span>
                    <Button
                      onClick={() => removeFromBlacklist(username)}
                      variant="outline"
                      size="sm"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {blacklistUsers.length === 0 && (
                  <p className="text-white/60 text-center py-4">No banned users</p>
                )}
              </div>

              <Button onClick={handleBlacklistUpdate} className="w-full bg-red-500 hover:bg-red-600">
                <Save className="w-4 h-4 mr-2" />
                Save Blacklist
              </Button>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            {/* Basic Settings */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-foreground font-semibold">Basic Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Server Name</Label>
                  <Input
                    value={server.name}
                    onChange={(e) => updateServer({ name: e.target.value })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">MOTD</Label>
                  <Input
                    value={server.motd || ''}
                    onChange={(e) => updateServer({ motd: e.target.value })}
                    className="bg-white/5 border-white/10 text-foreground"
                    placeholder="Welcome to the server!"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Server IP</Label>
                  <Input
                    value={server.ip || '0.0.0.0'}
                    onChange={(e) => updateServer({ ip: e.target.value })}
                    className="bg-white/5 border-white/10 text-foreground"
                    placeholder="0.0.0.0"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Port</Label>
                  <Input
                    type="number"
                    value={server.port || 25565}
                    onChange={(e) => updateServer({ port: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Max Players</Label>
                  <Input
                    type="number"
                    value={server.maxPlayers}
                    onChange={(e) => updateServer({ maxPlayers: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">RAM (GB)</Label>
                  <Input
                    type="number"
                    value={server.ram}
                    onChange={(e) => updateServer({ ram: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Gameplay Settings */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-foreground font-semibold">Gameplay Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Gamemode</Label>
                  <Select value={server.gamemode} onValueChange={(v) => updateServer({ gamemode: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/10">
                      <SelectItem value="survival">Survival</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                      <SelectItem value="adventure">Adventure</SelectItem>
                      <SelectItem value="spectator">Spectator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground">Difficulty</Label>
                  <Select value={server.difficulty} onValueChange={(v) => updateServer({ difficulty: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/10">
                      <SelectItem value="peaceful">Peaceful</SelectItem>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground">World Name</Label>
                  <Input
                    value={server.properties?.levelName || 'world'}
                    onChange={(e) => updateServerProperties({ levelName: e.target.value })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">View Distance</Label>
                  <Input
                    type="number"
                    value={server.properties?.viewDistance || 10}
                    onChange={(e) => updateServerProperties({ viewDistance: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                    min="3"
                    max="32"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Simulation Distance</Label>
                  <Input
                    type="number"
                    value={server.properties?.simulationDistance || 10}
                    onChange={(e) => updateServerProperties({ simulationDistance: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                    min="3"
                    max="32"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Max World Size</Label>
                  <Input
                    type="number"
                    value={server.properties?.maxWorldSize || 29999984}
                    onChange={(e) => updateServerProperties({ maxWorldSize: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Performance Settings */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-foreground font-semibold">Performance Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Max Tick Time (ms)</Label>
                  <Input
                    type="number"
                    value={server.properties?.maxTickTime || 60000}
                    onChange={(e) => updateServerProperties({ maxTickTime: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Max Chained Neighbor Updates</Label>
                  <Input
                    type="number"
                    value={server.properties?.maxChainedNeighborUpdates || 1000000}
                    onChange={(e) => updateServerProperties({ maxChainedNeighborUpdates: parseInt(e.target.value) })}
                    className="bg-white/5 border-white/10 text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-foreground font-semibold">Security Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Enable Whitelist</Label>
                  <Switch
                    checked={server.whitelistEnabled || false}
                    onCheckedChange={(enabled) => updateServer({ whitelistEnabled: enabled })}
                  />
                </div>

                <div>
                  <Label className="text-foreground">Online Mode</Label>
                  <Switch
                    checked={server.properties?.onlineMode !== false}
                    onCheckedChange={(enabled) => updateServerProperties({ onlineMode: enabled })}
                  />
                </div>

                <div>
                  <Label className="text-foreground">Prevent Proxy Connections</Label>
                  <Switch
                    checked={server.properties?.preventProxyConnections || false}
                    onCheckedChange={(enabled) => updateServerProperties({ preventProxyConnections: enabled })}
                  />
                </div>

                <div>
                  <Label className="text-foreground">Enforce Secure Profile</Label>
                  <Switch
                    checked={server.properties?.enforceSecureProfile || false}
                    onCheckedChange={(enabled) => updateServerProperties({ enforceSecureProfile: enabled })}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </TabsContent>

          {/* MOTD Tab */}
          <TabsContent value="motd">
            <MOTDEditor 
              serverId={server.id} 
              initialMotd={server.motd || '§aWelcome to §b' + server.name + '§a!'} 
              onSave={(motd) => updateServer({ motd })}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
