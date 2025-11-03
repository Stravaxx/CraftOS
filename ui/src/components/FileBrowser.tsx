import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import {
  Folder,
  File,
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Edit,
  Check,
  X,
  Users,
  Ban
} from 'lucide-react';
import { serverService } from '../services/serverService';
import { useNotification } from '../contexts/NotificationContext';
import { useApiHandler } from '../hooks/useApiHandler';

interface FileItem {
  name: string;
  type: 'directory' | 'file';
  size: number;
  modified: string;
  path: string;
}

interface FileBrowserProps {
  serverId: string;
  className?: string;
}

export function FileBrowser({ serverId, className = '' }: FileBrowserProps) {
  const [currentPath, setCurrentPath] = useState('');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [fileContent, setFileContent] = useState('');
  const [editing, setEditing] = useState(false);
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [blacklist, setBlacklist] = useState<string[]>([]);
  const [whitelistEnabled, setWhitelistEnabled] = useState(false);
  const [showWhitelist, setShowWhitelist] = useState(false);

  const { addNotification } = useNotification();
  const { handleApiCall } = useApiHandler();

  useEffect(() => {
    loadFiles();
    loadWhitelistBlacklist();
  }, [currentPath]);

  const loadFiles = async () => {
    setLoading(true);
    await handleApiCall(async () => {
      const result = await serverService.getServerFiles(serverId, currentPath);
      setFiles(result);
    });
    setLoading(false);
  };

  const loadWhitelistBlacklist = async () => {
    await handleApiCall(async () => {
      const server = await serverService.getServer(serverId);
      if (server.whitelist) setWhitelist(JSON.parse(server.whitelist));
      if (server.blacklist) setBlacklist(JSON.parse(server.blacklist));
      setWhitelistEnabled(server.whitelistEnabled || false);
    });
  };

  const navigateToFolder = (folderName: string) => {
    setCurrentPath(prev => prev ? `${prev}/${folderName}` : folderName);
  };

  const goBack = () => {
    const pathParts = currentPath.split('/');
    pathParts.pop();
    setCurrentPath(pathParts.join('/'));
  };

  const openFile = async (file: FileItem) => {
    if (file.type === 'directory') {
      navigateToFolder(file.name);
    } else {
      setSelectedFile(file);
      await handleApiCall(async () => {
        const content = await serverService.getFileContent(serverId, file.path);
        setFileContent(content);
      });
    }
  };

  const saveFile = async () => {
    if (!selectedFile) return;

    await handleApiCall(async () => {
      await serverService.saveFileContent(serverId, selectedFile.path, fileContent);
      addNotification('success', 'File saved successfully');
      setEditing(false);
    });
  };

  const addToWhitelist = (player: string) => {
    if (!whitelist.includes(player)) {
      setWhitelist(prev => [...prev, player]);
    }
  };

  const removeFromWhitelist = (player: string) => {
    setWhitelist(prev => prev.filter(p => p !== player));
  };

  const addToBlacklist = (player: string) => {
    if (!blacklist.includes(player)) {
      setBlacklist(prev => [...prev, player]);
    }
  };

  const removeFromBlacklist = (player: string) => {
    setBlacklist(prev => prev.filter(p => p !== player));
  };

  const saveWhitelist = async () => {
    await handleApiCall(async () => {
      await serverService.updateWhitelist(serverId, whitelist, whitelistEnabled);
      addNotification('success', 'Whitelist updated successfully');
    });
  };

  const saveBlacklist = async () => {
    await handleApiCall(async () => {
      await serverService.updateBlacklist(serverId, blacklist);
      addNotification('success', 'Blacklist updated successfully');
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* File Browser */}
      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">File Browser</CardTitle>
            <div className="flex items-center gap-2">
              {currentPath && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={goBack}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowWhitelist(!showWhitelist)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Users className="w-4 h-4 mr-1" />
                Manage Players
              </Button>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            Current path: {currentPath || '/'}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading files...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((file) => (
                <div
                  key={file.path}
                  onClick={() => openFile(file)}
                  className="flex items-center p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  {file.type === 'directory' ? (
                    <Folder className="w-8 h-8 text-blue-400 mr-3" />
                  ) : (
                    <File className="w-8 h-8 text-gray-400 mr-3" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {file.type === 'file' ? formatFileSize(file.size) : 'Directory'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Editor */}
      {selectedFile && (
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground">Editing: {selectedFile.name}</CardTitle>
              <div className="flex items-center gap-2">
                {!editing ? (
                  <Button
                    size="sm"
                    onClick={() => setEditing(true)}
                    className="bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={saveFile}
                      className="bg-green-500/20 border border-green-500/40 hover:bg-green-500/30 text-green-400"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditing(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedFile(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Close
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              disabled={!editing}
              className="w-full h-96 bg-black/50 border border-white/10 rounded-lg p-4 text-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="File content..."
            />
          </CardContent>
        </Card>
      )}

      {/* Player Management */}
      {showWhitelist && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Whitelist */}
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Whitelist
                </CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Enabled</span>
                  <Switch
                    checked={whitelistEnabled}
                    onCheckedChange={setWhitelistEnabled}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add player to whitelist..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addToWhitelist((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                  className="bg-white/5 border-white/10 text-foreground"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    const input = document.querySelector('input[placeholder="Add player to whitelist..."]') as HTMLInputElement;
                    if (input?.value) {
                      addToWhitelist(input.value);
                      input.value = '';
                    }
                  }}
                  className="bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {whitelist.map((player) => (
                  <div key={player} className="flex items-center justify-between p-2 bg-white/5 border border-white/10 rounded">
                    <span className="text-foreground">{player}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromWhitelist(player)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                onClick={saveWhitelist}
                className="w-full bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Whitelist
              </Button>
            </CardContent>
          </Card>

          {/* Blacklist */}
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center">
                <Ban className="w-5 h-5 mr-2" />
                Blacklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add player to blacklist..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addToBlacklist((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                  className="bg-white/5 border-white/10 text-foreground"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    const input = document.querySelector('input[placeholder="Add player to blacklist..."]') as HTMLInputElement;
                    if (input?.value) {
                      addToBlacklist(input.value);
                      input.value = '';
                    }
                  }}
                  className="bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {blacklist.map((player) => (
                  <div key={player} className="flex items-center justify-between p-2 bg-white/5 border border-white/10 rounded">
                    <span className="text-foreground">{player}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromBlacklist(player)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                onClick={saveBlacklist}
                className="w-full bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Blacklist
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}