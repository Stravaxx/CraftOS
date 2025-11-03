import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Button } from '../components/ui/button'
import { Plus, Cpu } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'

export function Nodes() {
  const [nodes, setNodes] = useState([
  ])

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white mb-2">Server Nodes</h1>
            <p className="text-white/60">Manage your infrastructure nodes</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Node
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white">Add New Node</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Node Name</Label>
                  <Input className="bg-white/5 border-white/10 text-white" placeholder="Node 1" />
                </div>
                <div className="space-y-2">
                  <Label>IP Address</Label>
                  <Input className="bg-white/5 border-white/10 text-white" placeholder="192.168.1.100" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Port</Label>
                    <Input type="number" className="bg-white/5 border-white/10 text-white" defaultValue="22" />
                  </div>
                  <div className="space-y-2">
                    <Label>Max RAM (GB)</Label>
                    <Input type="number" className="bg-white/5 border-white/10 text-white" defaultValue="32" />
                  </div>
                </div>
                <Button className="w-full bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                  Add Node
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {nodes.map(node => (
            <div key={node.id} className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 rounded-lg flex items-center justify-center">
                    <Cpu className="w-6 h-6" style={{ color: 'var(--theme-color)' }} />
                  </div>
                  <div>
                    <h3 className="text-white">{node.name}</h3>
                    <p className="text-white/60 text-sm">{node.ip}</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 text-[var(--theme-color)] text-xs">
                  {node.status.toUpperCase()}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/60">RAM Usage</span>
                    <span className="text-white">{node.usedRam} / {node.maxRam} GB</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[var(--theme-color)]"
                      style={{ width: `${(node.usedRam / node.maxRam) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10">
                    Manage
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10">
                    Edit
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
