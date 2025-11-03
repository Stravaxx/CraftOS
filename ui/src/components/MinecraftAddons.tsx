import React, { useState, useEffect } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Search, Download, ExternalLink, Package, FileText, Trash2, Loader2, Star, Eye } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { pluginService, Plugin, SearchParams } from '../services/pluginService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

interface MinecraftAddonsProps {
  serverVersion: string
  serverId: string
  loader?: string
}

export function MinecraftAddons({ serverVersion, serverId, loader }: MinecraftAddonsProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<'all' | 'mod' | 'resourcepack' | 'datapack'>('all')
  const [selectedVersion, setSelectedVersion] = useState(serverVersion)
  const [selectedSource, setSelectedSource] = useState<'both' | 'curseforge' | 'modrinth'>('both')
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [popularPlugins, setPopularPlugins] = useState<Plugin[]>([])
  const [featuredPlugins, setFeaturedPlugins] = useState<Plugin[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('search')
  
  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  // Load initial data
  useEffect(() => {
    loadPopularPlugins()
    loadFeaturedPlugins()
  }, [selectedVersion, loader])

  // Search when query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      searchPlugins()
    } else {
      setPlugins([])
    }
  }, [searchQuery, selectedType, selectedVersion, selectedSource, loader])

  const loadPopularPlugins = async () => {
    await handleApiCall(async () => {
      const popular = await pluginService.getPopularPlugins(selectedVersion, loader)
      setPopularPlugins(popular)
    })
  }

  const loadFeaturedPlugins = async () => {
    await handleApiCall(async () => {
      const featured = await pluginService.getFeaturedPlugins(selectedVersion, loader)
      setFeaturedPlugins(featured)
    })
  }

  const searchPlugins = async () => {
    if (!searchQuery.trim()) return
    
    setLoading(true)
    await handleApiCall(async () => {
      const searchParams: SearchParams = {
        query: searchQuery,
        gameVersion: selectedVersion,
        loader: loader,
        source: selectedSource === 'both' ? undefined : selectedSource,
        limit: 20
      }
      
      if (selectedType !== 'all') {
        // Map UI types to API categories
        const categoryMap = {
          'mod': 'mods',
          'resourcepack': 'resourcepacks',
          'datapack': 'datapacks'
        }
        searchParams.category = categoryMap[selectedType]
      }
      
      const results = await pluginService.searchPlugins(searchParams)
      setPlugins(results)
    })
    setLoading(false)
  }

  const handleDownload = async (plugin: Plugin) => {
    await handleApiCall(async () => {
      // Get the latest compatible version
      const versions = await pluginService.getPluginVersions(
        plugin.source, 
        plugin.id, 
        selectedVersion, 
        loader
      )
      
      if (versions.length === 0) {
        throw new Error('No compatible versions found')
      }
      
      const latestVersion = versions[0]
      const result = await pluginService.downloadPlugin(
        plugin.source,
        plugin.id,
        latestVersion.id,
        serverId
      )
      
      if (result.success) {
        addNotification('success', `${plugin.name} downloaded successfully!`)
        // Update plugin as installed
        setPlugins(prev => prev.map(p => 
          p.id === plugin.id ? { ...p, installed: true } : p
        ))
        setPopularPlugins(prev => prev.map(p => 
          p.id === plugin.id ? { ...p, installed: true } : p
        ))
        setFeaturedPlugins(prev => prev.map(p => 
          p.id === plugin.id ? { ...p, installed: true } : p
        ))
      }
    })
  }

  const handleViewDetails = (plugin: Plugin) => {
    window.open(plugin.detailsUrl, '_blank')
  }

  const getDisplayPlugins = () => {
    switch (activeTab) {
      case 'popular':
        return popularPlugins
      case 'featured':
        return featuredPlugins
      case 'search':
      default:
        return plugins
    }
  }

  const formatDownloads = (downloads: number) => {
    if (downloads >= 1000000) {
      return `${(downloads / 1000000).toFixed(1)}M`
    }
    if (downloads >= 1000) {
      return `${(downloads / 1000).toFixed(1)}K`
    }
    return downloads.toString()
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'mod':
        return <Package className="w-4 h-4" />
      case 'resourcepack':
        return <FileText className="w-4 h-4" />
      case 'datapack':
        return <FileText className="w-4 h-4" />
      default:
        return <Package className="w-4 h-4" />
    }
  }

  const PluginCard = ({ plugin }: { plugin: Plugin }) => (
    <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {plugin.iconUrl && (
                <img src={plugin.iconUrl} alt={plugin.name} className="w-8 h-8 rounded" />
              )}
              <CardTitle className="text-white">{plugin.name}</CardTitle>
              <Badge className="bg-white/10 text-white/60 border-white/20">
                {getTypeIcon(plugin.type)}
                <span className="ml-1">{plugin.type}</span>
              </Badge>
              <Badge className={`text-xs ${plugin.source === 'curseforge' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
                {plugin.source}
              </Badge>
            </div>
            <CardDescription className="text-white/60 line-clamp-2">
              {plugin.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {plugin.categories.slice(0, 3).map(cat => (
            <Badge key={cat} className="bg-[var(--theme-color)]/10 text-[var(--theme-color)] border-[var(--theme-color)]/30 text-xs">
              {cat}
            </Badge>
          ))}
          {plugin.categories.length > 3 && (
            <Badge className="bg-white/10 text-white/60 border-white/20 text-xs">
              +{plugin.categories.length - 3}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-white/60">
          <span>by {plugin.author}</span>
          <span>•</span>
          <span>{formatDownloads(plugin.downloads)} downloads</span>
          <span>•</span>
          <span>v{plugin.latestVersion}</span>
        </div>

        <div className="flex gap-2">
          {plugin.installed ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                disabled
                className="flex-1 bg-green-500/20 border border-green-500/30 text-green-400"
              >
                <Package className="w-4 h-4 mr-2" />
                Installed
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleViewDetails(plugin)}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Details
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                onClick={() => handleDownload(plugin)}
                className="flex-1 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleViewDetails(plugin)}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Details
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
          <Input
            placeholder="Search mods, resource packs, datapacks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white"
          />
        </div>

        <Select value={selectedType} onValueChange={(v: any) => setSelectedType(v)}>
          <SelectTrigger className="bg-white/5 border-white/10 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-black/90 border-white/10">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="mod">Mods</SelectItem>
            <SelectItem value="resourcepack">Resource Packs</SelectItem>
            <SelectItem value="datapack">Data Packs</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedSource} onValueChange={(v: any) => setSelectedSource(v)}>
          <SelectTrigger className="bg-white/5 border-white/10 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-black/90 border-white/10">
            <SelectItem value="both">Both Sources</SelectItem>
            <SelectItem value="curseforge">CurseForge</SelectItem>
            <SelectItem value="modrinth">Modrinth</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white/5 border border-white/10">
          <TabsTrigger value="search" className="data-[state=active]:bg-[var(--theme-color)]/20">
            <Search className="w-4 h-4 mr-2" />
            Search ({plugins.length})
          </TabsTrigger>
          <TabsTrigger value="popular" className="data-[state=active]:bg-[var(--theme-color)]/20">
            <Star className="w-4 h-4 mr-2" />
            Popular ({popularPlugins.length})
          </TabsTrigger>
          <TabsTrigger value="featured" className="data-[state=active]:bg-[var(--theme-color)]/20">
            <Eye className="w-4 h-4 mr-2" />
            Featured ({featuredPlugins.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          {loading ? (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="py-12 text-center">
                <Loader2 className="w-8 h-8 text-white/40 mx-auto mb-4 animate-spin" />
                <p className="text-white/60">Searching plugins...</p>
              </CardContent>
            </Card>
          ) : plugins.length === 0 ? (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="py-12 text-center">
                <Search className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/60">
                  {searchQuery.trim() ? 'No plugins found for your search' : 'Enter a search term to find plugins'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plugins.map(plugin => (
                <PluginCard key={`${plugin.source}-${plugin.id}`} plugin={plugin} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="popular" className="space-y-4">
          {popularPlugins.length === 0 ? (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="py-12 text-center">
                <Star className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/60">Loading popular plugins...</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {popularPlugins.map(plugin => (
                <PluginCard key={`${plugin.source}-${plugin.id}`} plugin={plugin} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="featured" className="space-y-4">
          {featuredPlugins.length === 0 ? (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="py-12 text-center">
                <Eye className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/60">Loading featured plugins...</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredPlugins.map(plugin => (
                <PluginCard key={`${plugin.source}-${plugin.id}`} plugin={plugin} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
