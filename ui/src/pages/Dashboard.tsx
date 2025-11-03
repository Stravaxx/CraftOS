import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Button } from '../components/ui/button'
import { Plus, Server as ServerIcon, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { serverService, Server } from '../services/serverService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

export function Dashboard() {
  const [servers, setServers] = useState<Server[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newServer, setNewServer] = useState({
    name: '',
    type: 'minecraft',
    version: '1.20.1',
    maxPlayers: 50,
    ram: 8,
    gamemode: 'survival',
    difficulty: 'normal',
    loader: 'vanilla',
    nodeId: ''
  })
  const navigate = useNavigate()
  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  useEffect(() => {
    loadServers()
  }, [])

  const loadServers = async () => {
    setLoading(true)
    await handleApiCall(async () => {
      const serverList = await serverService.getServers()
      setServers(serverList)
    })
    setLoading(false)
  }

  const handleCreateServer = async () => {
    if (!newServer.name.trim()) {
      addNotification('error', 'Server name is required')
      return
    }

    setCreating(true)
    const success = await handleApiCall(async () => {
      const server = await serverService.createServer({
        ...newServer,
        ip: '0.0.0.0',
        port: 25565,
        currentPlayers: 0,
        status: 'offline'
      })
      
      setServers(prev => [...prev, server])
      setCreateDialogOpen(false)
      setNewServer({
        name: '',
        type: 'minecraft',
        version: '1.20.1',
        maxPlayers: 50,
        ram: 8,
        gamemode: 'survival',
        difficulty: 'normal',
        loader: 'vanilla',
        nodeId: ''
      })
      
      addNotification('success', `Server "${server.name}" created successfully!`)
      return server
    }, {
      errorMessage: 'Failed to create server'
    })
    
    setCreating(false)
  }

  const handleServerAction = async (serverId: string, action: 'start' | 'stop' | 'restart') => {
    await handleApiCall(async () => {
      switch (action) {
        case 'start':
          await serverService.startServer(serverId)
          break
        case 'stop':
          await serverService.stopServer(serverId)
          break
        case 'restart':
          await serverService.restartServer(serverId)
          break
      }
      
      // Update server status optimistically
      setServers(prev => prev.map(server => 
        server.id === serverId 
          ? { ...server, status: action === 'stop' ? 'stopping' : 'starting' }
          : server
      ))
      
      // Reload servers after a delay to get updated status
      setTimeout(loadServers, 2000)
    }, {
      successMessage: `Server ${action} initiated`,
      errorMessage: `Failed to ${action} server`
    })
  }

  const handleDeleteServer = async (serverId: string) => {
    if (!confirm('Are you sure you want to delete this server? This action cannot be undone.')) {
      return
    }

    await handleApiCall(async () => {
      await serverService.deleteServer(serverId)
      setServers(prev => prev.filter(server => server.id !== serverId))
    }, {
      successMessage: 'Server deleted successfully',
      errorMessage: 'Failed to delete server'
    })
  }

  const ServerCard = ({ server }: { server: Server }) => {
    const isOnline = server.status === 'online'
    
    return (
      <div className="relative backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--theme-color)]/20 cursor-pointer"
           onClick={() => navigate(`/server/${server.id}`)}>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl pointer-events-none" />
        
        {/* Server header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Server icon */}
            <div className="relative w-16 h-16 bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 rounded-lg flex items-center justify-center">
              <div className="absolute inset-0 bg-[var(--theme-color)]/5 blur-lg" />
              <ServerIcon className="w-8 h-8 text-[var(--theme-color)] relative z-10" />
            </div>

            {/* Server info */}
            <div>
              <h3 className="text-white mb-1">{server.name}</h3>
              <p className="text-white/60 text-sm">{server.ip}:{server.port}</p>
            </div>
          </div>

          {/* Status badge */}
          <div className={`px-3 py-1 rounded-full border text-xs ${
            isOnline 
              ? 'bg-[var(--theme-color)]/10 border-[var(--theme-color)]/30 text-[var(--theme-color)]' 
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {isOnline ? 'ONLINE' : 'OFFLINE'}
          </div>
        </div>

        {/* Server stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="space-y-1">
            <p className="text-white/40 text-xs">Players</p>
            <p className="text-white">{server.currentPlayers}/{server.maxPlayers}</p>
          </div>
          <div className="space-y-1">
            <p className="text-white/40 text-xs">Version</p>
            <p className="text-white">{server.version}</p>
          </div>
          <div className="space-y-1">
            <p className="text-white/40 text-xs">RAM</p>
            <p className="text-white">{server.ram} GB</p>
          </div>
        </div>

        {/* Server details */}
        <div className="flex items-center gap-4 text-xs text-white/40">
          <span className="px-2 py-1 bg-white/5 rounded border border-white/10">{server.loader}</span>
          <span>{server.gamemode}</span>
          <span>{server.difficulty}</span>
        </div>
      </div>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white mb-2">Servers</h1>
            <p className="text-white/60">Manage your Minecraft servers</p>
          </div>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                <Plus className="w-4 h-4 mr-2" />
                Create Server
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/95 border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Server</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-white/80">Server Name</Label>
                  <Input
                    value={newServer.name}
                    onChange={(e) => setNewServer({ ...newServer, name: e.target.value })}
                    placeholder="My Minecraft Server"
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div>
                  <Label className="text-white/80">Loader</Label>
                  <Select value={newServer.loader} onValueChange={(v) => setNewServer({ ...newServer, loader: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vanilla">Vanilla</SelectItem>
                      <SelectItem value="paper">Paper</SelectItem>
                      <SelectItem value="spigot">Spigot</SelectItem>
                      <SelectItem value="forge">Forge</SelectItem>
                      <SelectItem value="fabric">Fabric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-white/80">Version</Label>
                  <Input
                    value={newServer.version}
                    onChange={(e) => setNewServer({ ...newServer, version: e.target.value })}
                    placeholder="1.20.1"
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white/80">Max Players</Label>
                    <Input
                      type="number"
                      value={newServer.maxPlayers}
                      onChange={(e) => setNewServer({ ...newServer, maxPlayers: parseInt(e.target.value) })}
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-white/80">RAM (GB)</Label>
                    <Input
                      type="number"
                      value={newServer.ram}
                      onChange={(e) => setNewServer({ ...newServer, ram: parseInt(e.target.value) })}
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-white/80">Gamemode</Label>
                  <Select value={newServer.gamemode} onValueChange={(v) => setNewServer({ ...newServer, gamemode: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="survival">Survival</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                      <SelectItem value="adventure">Adventure</SelectItem>
                      <SelectItem value="spectator">Spectator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-white/80">Difficulty</Label>
                  <Select value={newServer.difficulty} onValueChange={(v) => setNewServer({ ...newServer, difficulty: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="peaceful">Peaceful</SelectItem>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleCreateServer}
                  className="w-full bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
                  disabled={!newServer.name || creating}
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Server'
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Servers grid */}
        {loading ? (
          <div className="text-white/60 text-center py-12">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin" />
            Loading servers...
          </div>
        ) : servers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-white/60 mb-4">No servers yet</p>
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Server
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servers.map((server) => (
              <ServerCard key={server.id} server={server} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
