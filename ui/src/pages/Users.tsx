import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Button } from '../components/ui/button'
import { Plus, User, Shield } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'

export function Users() {
  const [users] = useState([
  ])

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white mb-2">Users & Permissions</h1>
            <p className="text-white/60">Manage panel users and their access</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white">Add New User</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input className="bg-white/5 border-white/10 text-white" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" className="bg-white/5 border-white/10 text-white" placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select defaultValue="user">
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/10">
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="moderator">Moderator</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 text-white">
                  Add User
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl divide-y divide-white/10">
          {users.map(user => (
            <div key={user.id} className="p-6 hover:bg-white/5 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${
                    user.role === 'admin' 
                      ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40'
                      : 'bg-white/10 border-white/20'
                  }`}>
                    {user.role === 'admin' ? (
                      <Shield className="w-6 h-6 text-[var(--theme-color)]" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-white">{user.name}</h3>
                    <p className="text-white/60 text-sm">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full border text-xs ${
                    user.role === 'admin'
                      ? 'bg-[var(--theme-color)]/10 border-[var(--theme-color)]/30 text-[var(--theme-color)]'
                      : user.role === 'moderator'
                      ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                      : 'bg-white/10 border-white/20 text-white/80'
                  }`}>
                    {user.role.toUpperCase()}
                  </span>

                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" className="text-white/60 hover:text-white">
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
