import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Switch } from '../components/ui/switch'
import { Search, Download, Settings, Trash2, ExternalLink, Check } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'

interface PanelAddon {
  id: string
  name: string
  description: string
  version: string
  author: string
  installed: boolean
  enabled?: boolean
  category: 'monitoring' | 'automation' | 'integration' | 'utility'
}

export function Addons() {
  const [searchQuery, setSearchQuery] = useState('')
  const [addons, setAddons] = useState<PanelAddon[]>([
  ])

  const filteredAddons = addons.filter(addon =>
    addon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    addon.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const installedAddons = filteredAddons.filter(a => a.installed)
  const availableAddons = filteredAddons.filter(a => !a.installed)

  const handleInstall = (addonId: string) => {
    setAddons(addons.map(addon =>
      addon.id === addonId ? { ...addon, installed: true, enabled: true } : addon
    ))
  }

  const handleUninstall = (addonId: string) => {
    setAddons(addons.map(addon =>
      addon.id === addonId ? { ...addon, installed: false, enabled: false } : addon
    ))
  }

  const handleToggle = (addonId: string) => {
    setAddons(addons.map(addon =>
      addon.id === addonId ? { ...addon, enabled: !addon.enabled } : addon
    ))
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
    }
  }

  const AddonCard = ({ addon }: { addon: PanelAddon }) => (
    <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-white mb-2">{addon.name}</CardTitle>
            <CardDescription className="text-white/60">
              {addon.description}
            </CardDescription>
          </div>
          {addon.installed && addon.enabled && (
            <Badge className="bg-[var(--theme-color)]/20 text-[var(--theme-color)] border-[var(--theme-color)]/30">
              <Check className="w-3 h-3 mr-1" />
              Active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Badge className={getCategoryColor(addon.category)}>
            {addon.category}
          </Badge>
          <span>•</span>
          <span>v{addon.version}</span>
          <span>•</span>
          <span>by {addon.author}</span>
        </div>

        {addon.installed ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {}}
              className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white"
            >
              <Settings className="w-4 h-4 mr-2" />
              Configure
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleToggle(addon.id)}
              className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white"
            >
              {addon.enabled ? 'Disable' : 'Enable'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleUninstall(addon.id)}
              className="bg-white/5 border border-white/10 hover:bg-red-500/20 text-red-400"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleInstall(addon.id)}
              className="flex-1 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 hover:bg-[var(--theme-color)]/30 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              Install
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => window.open('#', '_blank')}
              className="bg-white/5 border border-white/10 hover:bg-white/10 text-white"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-white mb-2">Panel Addons</h1>
          <p className="text-white/60">Extend your panel with powerful addons and integrations</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
          <Input
            placeholder="Search addons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="installed" className="space-y-6">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="installed" className="data-[state=active]:bg-[var(--theme-color)]/20">
              Installed ({installedAddons.length})
            </TabsTrigger>
            <TabsTrigger value="available" className="data-[state=active]:bg-[var(--theme-color)]/20">
              Available ({availableAddons.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="installed" className="space-y-4">
            {installedAddons.length === 0 ? (
              <Card className="bg-white/5 border-white/10">
                <CardContent className="py-12 text-center">
                  <p className="text-white/60">No addons installed yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {installedAddons.map(addon => (
                  <AddonCard key={addon.id} addon={addon} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="available" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableAddons.map(addon => (
                <AddonCard key={addon.id} addon={addon} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
