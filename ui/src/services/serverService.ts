import { config } from '../config';

export interface Server {
  id: string;
  name: string;
  type: string;
  version: string;
  maxPlayers: number;
  currentPlayers: number;
  ram: number;
  status: 'online' | 'offline' | 'starting' | 'stopping';
  ip: string;
  port: number;
  gamemode: string;
  difficulty: string;
  loader: string;
  motd?: string;
  nodeId: string;
  properties?: Record<string, any>;
  whitelist?: string[];
  blacklist?: string[];
  whitelistEnabled?: boolean;
}

export interface ServerStats {
  cpu: number;
  memory: number;
  disk: number;
  players: number;
  uptime: number;
}

export interface ConsoleLog {
  timestamp: string;
  type: 'info' | 'warn' | 'error' | 'command';
  message: string;
}

class ServerService {
  private baseUrl = `${config.apiUrl}/api/servers`;

  async getServers(): Promise<Server[]> {
    const response = await fetch(this.baseUrl, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get servers: ${response.statusText}`);
    }

    return response.json();
  }

  async getServer(id: string): Promise<Server> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get server: ${response.statusText}`);
    }

    return response.json();
  }

  async createServer(serverData: Partial<Server>): Promise<Server> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serverData),
    });

    if (!response.ok) {
      throw new Error(`Failed to create server: ${response.statusText}`);
    }

    return response.json();
  }

  async updateServer(id: string, serverData: Partial<Server>): Promise<Server> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serverData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update server: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteServer(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete server: ${response.statusText}`);
    }
  }

  async startServer(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/start`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to start server: ${response.statusText}`);
    }
  }

  async stopServer(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/stop`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to stop server: ${response.statusText}`);
    }
  }

  async restartServer(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/restart`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to restart server: ${response.statusText}`);
    }
  }

  async getServerStats(id: string): Promise<ServerStats> {
    const response = await fetch(`${this.baseUrl}/${id}/stats`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get server stats: ${response.statusText}`);
    }

    return response.json();
  }

  async getServerLogs(id: string, limit?: number): Promise<ConsoleLog[]> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());

    const response = await fetch(`${this.baseUrl}/${id}/logs?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get server logs: ${response.statusText}`);
    }

    return response.json();
  }

  async sendCommand(id: string, command: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/command`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ command }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send command: ${response.statusText}`);
    }
  }

  async updateServerProperties(id: string, properties: Record<string, any>): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/properties`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ properties }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update server properties: ${response.statusText}`);
    }
  }

  async updateWhitelist(id: string, whitelist: string[], enabled: boolean): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/whitelist`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ whitelist, enabled }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update whitelist: ${response.statusText}`);
    }
  }

  async updateBlacklist(id: string, blacklist: string[]): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/blacklist`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ blacklist }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update blacklist: ${response.statusText}`);
    }
  }

  async getServerFiles(id: string, path?: string): Promise<any[]> {
    const params = new URLSearchParams();
    if (path) params.append('path', path);

    const response = await fetch(`${this.baseUrl}/${id}/files?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get server files: ${response.statusText}`);
    }

    return response.json();
  }

  async getFileContent(id: string, filePath: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/${id}/files/content`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path: filePath }),
    });

    if (!response.ok) {
      throw new Error(`Failed to get file content: ${response.statusText}`);
    }

    const result = await response.json();
    return result.content;
  }

  async saveFileContent(id: string, filePath: string, content: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/files/save`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path: filePath, content }),
    });

    if (!response.ok) {
      throw new Error(`Failed to save file: ${response.statusText}`);
    }
  }
}

export const serverService = new ServerService();