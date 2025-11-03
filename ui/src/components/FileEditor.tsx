import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog'
import { 
  Folder, File, Upload, Download, Plus, Trash2, Edit, 
  Save, X, FolderPlus, ArrowLeft, Home, Loader2
} from 'lucide-react'
import { serverService } from '../services/serverService'
import { useNotification } from '../contexts/NotificationContext'
import { useApiHandler } from '../hooks/useApiHandler'

interface FileItem {
  name: string
  type: 'file' | 'directory'
  size?: number
  modified?: string
  path: string
}

interface FileEditorProps {
  serverId: string
}

export function FileEditor({ serverId }: FileEditorProps) {
  const [currentPath, setCurrentPath] = useState('/')
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null)
  const [fileContent, setFileContent] = useState('')
  const [editingFile, setEditingFile] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [createType, setCreateType] = useState<'file' | 'folder'>('file')
  const [newItemName, setNewItemName] = useState('')
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)

  const { addNotification } = useNotification()
  const { handleApiCall } = useApiHandler()

  useEffect(() => {
    loadFiles(currentPath)
  }, [currentPath, serverId])

  const loadFiles = async (path: string) => {
    setLoading(true)
    await handleApiCall(async () => {
      const fileList = await serverService.getServerFiles(serverId, path)
      setFiles(fileList)
    })
    setLoading(false)
  }

  const navigateToPath = (path: string) => {
    setCurrentPath(path)
    setSelectedFile(null)
    setFileContent('')
    setEditingFile(false)
  }

  const navigateUp = () => {
    if (currentPath === '/') return
    const parentPath = currentPath.split('/').slice(0, -1).join('/') || '/'
    navigateToPath(parentPath)
  }

  const openFile = async (file: FileItem) => {
    if (file.type === 'directory') {
      navigateToPath(file.path)
      return
    }

    setSelectedFile(file)
    await handleApiCall(async () => {
      const content = await serverService.getFileContent(serverId, file.path)
      setFileContent(content)
    })
  }

  const saveFile = async () => {
    if (!selectedFile) return

    await handleApiCall(async () => {
      await serverService.saveFileContent(serverId, selectedFile.path, fileContent)
      setEditingFile(false)
    }, {
      successMessage: 'File saved successfully',
      errorMessage: 'Failed to save file'
    })
  }

  const deleteFile = async (file: FileItem) => {
    await handleApiCall(async () => {
      await serverService.deleteFile(serverId, file.path)
      loadFiles(currentPath)
      if (selectedFile?.path === file.path) {
        setSelectedFile(null)
        setFileContent('')
        setEditingFile(false)
      }
    }, {
      successMessage: `${file.type === 'directory' ? 'Folder' : 'File'} deleted successfully`,
      errorMessage: `Failed to delete ${file.type}`
    })
  }

  const createItem = async () => {
    if (!newItemName.trim()) return

    const itemPath = currentPath === '/' ? `/${newItemName}` : `${currentPath}/${newItemName}`

    await handleApiCall(async () => {
      if (createType === 'file') {
        await serverService.createFile(serverId, itemPath, '')
      } else {
        await serverService.createFolder(serverId, itemPath)
      }
      loadFiles(currentPath)
      setCreateDialogOpen(false)
      setNewItemName('')
    }, {
      successMessage: `${createType === 'file' ? 'File' : 'Folder'} created successfully`,
      errorMessage: `Failed to create ${createType}`
    })
  }

  const uploadFileToServer = async () => {
    if (!uploadFile) return

    const formData = new FormData()
    formData.append('file', uploadFile)
    formData.append('path', currentPath)

    await handleApiCall(async () => {
      await serverService.uploadFile(serverId, formData)
      loadFiles(currentPath)
      setUploadDialogOpen(false)
      setUploadFile(null)
    }, {
      successMessage: 'File uploaded successfully',
      errorMessage: 'Failed to upload file'
    })
  }

  const downloadFile = async (file: FileItem) => {
    await handleApiCall(async () => {
      const blob = await serverService.downloadFile(serverId, file.path)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    }, {
      successMessage: 'File downloaded successfully',
      errorMessage: 'Failed to download file'
    })
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '-'
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString()
  }

  const pathSegments = currentPath.split('/').filter(Boolean)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[600px]">
      {/* File Browser */}
      <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col">
        {/* Navigation */}
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
          <Button
            onClick={() => navigateToPath('/')}
            variant="outline"
            size="sm"
            className="border-white/10"
          >
            <Home className="w-4 h-4" />
          </Button>
          {currentPath !== '/' && (
            <Button
              onClick={navigateUp}
              variant="outline"
              size="sm"
              className="border-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          <div className="flex items-center gap-1 text-white/60 text-sm flex-1">
            <span>/</span>
            {pathSegments.map((segment, index) => (
              <React.Fragment key={index}>
                <button
                  onClick={() => navigateToPath('/' + pathSegments.slice(0, index + 1).join('/'))}
                  className="hover:text-white transition-colors"
                >
                  {segment}
                </button>
                {index < pathSegments.length - 1 && <span>/</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mb-4">
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => setCreateType('file')}
                variant="outline"
                size="sm"
                className="border-white/10"
              >
                <Plus className="w-4 h-4 mr-2" />
                New File
              </Button>
            </DialogTrigger>
          </Dialog>

          <Button
            onClick={() => {
              setCreateType('folder')
              setCreateDialogOpen(true)
            }}
            variant="outline"
            size="sm"
            className="border-white/10"
          >
            <FolderPlus className="w-4 h-4 mr-2" />
            New Folder
          </Button>

          <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-white/10"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>

        {/* File List */}
        <div className="flex-1 overflow-y-auto space-y-1">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-white/60" />
            </div>
          ) : (
            files.map((file, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedFile?.path === file.path
                    ? 'bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/30'
                    : 'hover:bg-white/5'
                }`}
                onClick={() => openFile(file)}
              >
                {file.type === 'directory' ? (
                  <Folder className="w-5 h-5 text-blue-400 flex-shrink-0" />
                ) : (
                  <File className="w-5 h-5 text-white/60 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white truncate">{file.name}</p>
                  <p className="text-white/40 text-xs">
                    {file.type === 'file' && `${formatFileSize(file.size)} • `}
                    {formatDate(file.modified)}
                  </p>
                </div>
                <div className="flex gap-1">
                  {file.type === 'file' && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        downloadFile(file)
                      }}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteFile(file)
                    }}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
          {!loading && files.length === 0 && (
            <p className="text-white/60 text-center py-8">No files in this directory</p>
          )}
        </div>
      </div>

      {/* File Editor */}
      <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col">
        {selectedFile ? (
          <>
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <File className="w-5 h-5 text-white/60" />
                <span className="text-white">{selectedFile.name}</span>
              </div>
              <div className="flex gap-2">
                {editingFile ? (
                  <>
                    <Button onClick={saveFile} size="sm" className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                    <Button onClick={() => setEditingFile(false)} variant="outline" size="sm" className="border-white/10">
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setEditingFile(true)} variant="outline" size="sm" className="border-white/10">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                )}
              </div>
            </div>
            <div className="flex-1">
              <Textarea
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
                readOnly={!editingFile}
                className="w-full h-full bg-black/50 border-white/10 text-white font-mono text-sm resize-none"
                placeholder="File content will appear here..."
              />
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-white/60">
            Select a file to view or edit
          </div>
        )}
      </div>

      {/* Create Item Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Create New {createType === 'file' ? 'File' : 'Folder'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm">Name</label>
              <Input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder={`Enter ${createType} name...`}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createItem} className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black">
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="bg-black/95 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Upload File</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm">Select File</label>
              <Input
                type="file"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            {uploadFile && (
              <div className="text-white/60 text-sm">
                Selected: {uploadFile.name} ({formatFileSize(uploadFile.size)})
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={uploadFileToServer} 
              disabled={!uploadFile}
              className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}