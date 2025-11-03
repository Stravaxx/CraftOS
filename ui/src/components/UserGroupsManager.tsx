import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Checkbox } from './ui/checkbox'
import { Badge } from './ui/badge'
import { 
  Users, Plus, Edit, Trash2, Shield, Settings, 
  Save, X, UserPlus, Crown, User, Loader2
} from 'lucide-react'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

interface UserGroup {
  id: string
  name: string
  description?: string
  color: string
  isDefault: boolean
  permissions: Permission[]
  users: User[]
  createdAt: string
  updatedAt: string
}

interface Permission {
  id: string
  name: string
  description?: string
  category: string
  resource?: string
  action?: string
}

interface User {
  id: string
  username: string
  email: string
  groupId?: string
  group?: UserGroup
}

interface UserGroupsManagerProps {
  className?: string
}

export function UserGroupsManager({ className }: UserGroupsManagerProps) {
  const [groups, setGroups] = useState<UserGroup[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroup, setSelectedGroup] = useState<UserGroup | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  
  // Form states
  const [groupName, setGroupName] = useState('')
  const [groupDescription, setGroupDescription] = useState('')
  const [groupColor, setGroupColor] = useState('#3b82f6')
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    await Promise.all([
      loadGroups(),
      loadPermissions(),
      loadUsers()
    ])
    setLoading(false)
  }

  const loadGroups = async () => {
    await handleApiCall(async () => {
      const response = await fetch('/api/user-groups', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!response.ok) throw new Error('Failed to load groups')
      const data = await response.json()
      setGroups(data)
    })
  }

  const loadPermissions = async () => {
    await handleApiCall(async () => {
      const response = await fetch('/api/permissions', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!response.ok) throw new Error('Failed to load permissions')
      const data = await response.json()
      setPermissions(data)
    })
  }

  const loadUsers = async () => {
    await handleApiCall(async () => {
      const response = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!response.ok) throw new Error('Failed to load users')
      const data = await response.json()
      setUsers(data)
    })
  }

  const createGroup = async () => {
    if (!groupName.trim()) return

    await handleApiCall(async () => {
      const response = await fetch('/api/user-groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: groupName,
          description: groupDescription,
          color: groupColor,
          permissions: selectedPermissions
        })
      })
      if (!response.ok) throw new Error('Failed to create group')
      
      await loadGroups()
      resetForm()
      setCreateDialogOpen(false)
    }, {
      successMessage: 'Group created successfully',
      errorMessage: 'Failed to create group'
    })
  }

  const updateGroup = async () => {
    if (!selectedGroup || !groupName.trim()) return

    await handleApiCall(async () => {
      const response = await fetch(`/api/user-groups/${selectedGroup.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: groupName,
          description: groupDescription,
          color: groupColor,
          permissions: selectedPermissions
        })
      })
      if (!response.ok) throw new Error('Failed to update group')
      
      await loadGroups()
      resetForm()
      setEditDialogOpen(false)
    }, {
      successMessage: 'Group updated successfully',
      errorMessage: 'Failed to update group'
    })
  }

  const deleteGroup = async () => {
    if (!selectedGroup) return

    await handleApiCall(async () => {
      const response = await fetch(`/api/user-groups/${selectedGroup.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!response.ok) throw new Error('Failed to delete group')
      
      await loadGroups()
      setSelectedGroup(null)
      setDeleteDialogOpen(false)
    }, {
      successMessage: 'Group deleted successfully',
      errorMessage: 'Failed to delete group'
    })
  }

  const assignUsersToGroup = async () => {
    if (!selectedGroup || selectedUsers.length === 0) return

    await handleApiCall(async () => {
      const response = await fetch(`/api/user-groups/${selectedGroup.id}/assign-users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ userIds: selectedUsers })
      })
      if (!response.ok) throw new Error('Failed to assign users')
      
      await loadData()
      setSelectedUsers([])
      setAssignDialogOpen(false)
    }, {
      successMessage: 'Users assigned successfully',
      errorMessage: 'Failed to assign users'
    })
  }

  const removeUserFromGroup = async (userId: string) => {
    await handleApiCall(async () => {
      const response = await fetch(`/api/users/${userId}/remove-group`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!response.ok) throw new Error('Failed to remove user from group')
      
      await loadData()
    }, {
      successMessage: 'User removed from group',
      errorMessage: 'Failed to remove user from group'
    })
  }

  const resetForm = () => {
    setGroupName('')
    setGroupDescription('')
    setGroupColor('#3b82f6')
    setSelectedPermissions([])
    setSelectedUsers([])
  }

  const openEditDialog = (group: UserGroup) => {
    setSelectedGroup(group)
    setGroupName(group.name)
    setGroupDescription(group.description || '')
    setGroupColor(group.color)
    setSelectedPermissions(group.permissions.map(p => p.id))
    setEditDialogOpen(true)
  }

  const openAssignDialog = (group: UserGroup) => {
    setSelectedGroup(group)
    setSelectedUsers([])
    setAssignDialogOpen(true)
  }

  const openDeleteDialog = (group: UserGroup) => {
    setSelectedGroup(group)
    setDeleteDialogOpen(true)
  }

  const groupedPermissions = permissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = []
    }
    acc[permission.category].push(permission)
    return acc
  }, {} as Record<string, Permission[]>)

  const availableUsers = users.filter(user => !user.groupId || user.groupId !== selectedGroup?.id)

  if (loading) {
    return (
      <div className={`flex items-center justify-center py-8 ${className}`}>
        <Loader2 className="w-6 h-6 animate-spin text-white/60" />
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-[var(--theme-color)]" />
          <h2 className="text-white text-xl font-semibold">User Groups</h2>
        </div>
        <Button
          onClick={() => {
            resetForm()
            setCreateDialogOpen(true)
          }}
          className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Group
        </Button>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <div
            key={group.id}
            className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: group.color }}
                />
                <h3 className="text-white font-medium">{group.name}</h3>
                {group.isDefault && (
                  <Crown className="w-4 h-4 text-yellow-400" />
                )}
              </div>
              <div className="flex gap-1">
                <Button
                  onClick={() => openEditDialog(group)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => openAssignDialog(group)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <UserPlus className="w-4 h-4" />
                </Button>
                {!group.isDefault && (
                  <Button
                    onClick={() => openDeleteDialog(group)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {group.description && (
              <p className="text-white/60 text-sm">{group.description}</p>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Users</span>
                <span className="text-white">{group.users.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Permissions</span>
                <span className="text-white">{group.permissions.length}</span>
              </div>
            </div>

            {group.users.length > 0 && (
              <div className="space-y-2">
                <p className="text-white/60 text-sm">Members:</p>
                <div className="flex flex-wrap gap-1">
                  {group.users.slice(0, 3).map((user) => (
                    <Badge
                      key={user.id}
                      variant="secondary"
                      className="text-xs"
                    >
                      {user.username}
                    </Badge>
                  ))}
                  {group.users.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{group.users.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create Group Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm">Group Name</label>
              <Input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name..."
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm">Description</label>
              <Textarea
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                placeholder="Enter group description..."
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm">Color</label>
              <Input
                type="color"
                value={groupColor}
                onChange={(e) => setGroupColor(e.target.value)}
                className="bg-white/5 border-white/10 text-white h-10"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">Permissions</label>
              <div className="space-y-4 max-h-60 overflow-y-auto">
                {Object.entries(groupedPermissions).map(([category, perms]) => (
                  <div key={category} className="space-y-2">
                    <h4 className="text-white font-medium capitalize">{category}</h4>
                    <div className="grid grid-cols-1 gap-2 pl-4">
                      {perms.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={permission.id}
                            checked={selectedPermissions.includes(permission.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedPermissions(prev => [...prev, permission.id])
                              } else {
                                setSelectedPermissions(prev => prev.filter(id => id !== permission.id))
                              }
                            }}
                          />
                          <label
                            htmlFor={permission.id}
                            className="text-white/80 text-sm cursor-pointer"
                          >
                            {permission.name}
                            {permission.description && (
                              <span className="text-white/40 block text-xs">
                                {permission.description}
                              </span>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createGroup} className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
              Create Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Group Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Group: {selectedGroup?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm">Group Name</label>
              <Input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name..."
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm">Description</label>
              <Textarea
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                placeholder="Enter group description..."
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm">Color</label>
              <Input
                type="color"
                value={groupColor}
                onChange={(e) => setGroupColor(e.target.value)}
                className="bg-white/5 border-white/10 text-white h-10"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">Permissions</label>
              <div className="space-y-4 max-h-60 overflow-y-auto">
                {Object.entries(groupedPermissions).map(([category, perms]) => (
                  <div key={category} className="space-y-2">
                    <h4 className="text-white font-medium capitalize">{category}</h4>
                    <div className="grid grid-cols-1 gap-2 pl-4">
                      {perms.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`edit-${permission.id}`}
                            checked={selectedPermissions.includes(permission.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedPermissions(prev => [...prev, permission.id])
                              } else {
                                setSelectedPermissions(prev => prev.filter(id => id !== permission.id))
                              }
                            }}
                          />
                          <label
                            htmlFor={`edit-${permission.id}`}
                            className="text-white/80 text-sm cursor-pointer"
                          >
                            {permission.name}
                            {permission.description && (
                              <span className="text-white/40 block text-xs">
                                {permission.description}
                              </span>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Members */}
            {selectedGroup && selectedGroup.users.length > 0 && (
              <div>
                <label className="text-white/60 text-sm mb-2 block">Current Members</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedGroup.users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-white/60" />
                        <span className="text-white">{user.username}</span>
                        <span className="text-white/40 text-sm">{user.email}</span>
                      </div>
                      <Button
                        onClick={() => removeUserFromGroup(user.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={updateGroup} className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
              Update Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Users Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Users to {selectedGroup?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm mb-2 block">Available Users</label>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {availableUsers.map((user) => (
                  <div key={user.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`assign-${user.id}`}
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedUsers(prev => [...prev, user.id])
                        } else {
                          setSelectedUsers(prev => prev.filter(id => id !== user.id))
                        }
                      }}
                    />
                    <label
                      htmlFor={`assign-${user.id}`}
                      className="text-white/80 text-sm cursor-pointer flex-1"
                    >
                      <div>{user.username}</div>
                      <div className="text-white/40 text-xs">{user.email}</div>
                    </label>
                  </div>
                ))}
                {availableUsers.length === 0 && (
                  <p className="text-white/60 text-center py-4">No available users</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={assignUsersToGroup} 
              disabled={selectedUsers.length === 0}
              className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
            >
              Assign Users
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Group Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Delete Group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-white/80">
              Are you sure you want to delete the group "{selectedGroup?.name}"? 
              This action cannot be undone and will remove all users from this group.
            </p>
            {selectedGroup && selectedGroup.users.length > 0 && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-yellow-400 text-sm">
                  Warning: This group has {selectedGroup.users.length} member(s) who will be moved to the default group.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={deleteGroup} variant="destructive">
              Delete Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}