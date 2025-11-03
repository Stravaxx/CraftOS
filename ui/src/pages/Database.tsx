import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Button } from '../components/ui/button'
import { Plus, Database as DatabaseIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'

export function Database() {
  const [databases] = useState([
  ])

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white mb-2">Database Management</h1>
            <p className="text-white/60">Manage databases for your servers</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Create Database
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Database</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Database Name</Label>
                  <Input className="bg-white/5 border-white/10 text-white" placeholder="minecraft_db" />
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input className="bg-white/5 border-white/10 text-white" placeholder="db_user" />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" className="bg-white/5 border-white/10 text-white" placeholder="••••••••" />
                </div>
                <Button className="w-full bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                  Create Database
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {databases.map(db => (
            <div key={db.id} className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 rounded-lg flex items-center justify-center">
                  <DatabaseIcon className="w-6 h-6" style={{ color: 'var(--theme-color)' }} />
                </div>
                
                <div className="flex-1">
                  <h3 className="text-white mb-1">{db.name}</h3>
                  <p className="text-white/60 text-sm">For {db.server}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-white/40 text-xs mb-1">Size</p>
                  <p className="text-white">{db.size}</p>
                </div>
                <div>
                  <p className="text-white/40 text-xs mb-1">Tables</p>
                  <p className="text-white">{db.tables}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10">
                  Manage
                </Button>
                <Button size="sm" variant="outline" className="flex-1 bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20">
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
