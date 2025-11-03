import { config } from '../config';

export interface Plugin {
  id: string;
  name: string;
  description: string;
  author: string;
  downloads: number;
  categories: string[];
  versions: string[];
  latestVersion: string;
  type: 'mod' | 'resourcepack' | 'datapack';
  detailsUrl: string;
  source: 'curseforge' | 'modrinth';
  iconUrl?: string;
  installed?: boolean;
}

export interface PluginVersion {
  id: string;
  name: string;
  versionNumber: string;
  gameVersions: string[];
  loaders: string[];
  downloadUrl: string;
  fileSize: number;
  releaseType: 'release' | 'beta' | 'alpha';
  datePublished: string;
}

export interface SearchParams {
  query?: string;
  gameVersion?: string;
  loader?: string;
  category?: string;
  source?: 'curseforge' | 'modrinth' | 'both';
  limit?: number;
  offset?: number;
}

class PluginService {
  private baseUrl = `${config.apiUrl}/api/plugins`;

  async searchPlugins(params: SearchParams): Promise<Plugin[]> {
    const searchParams = new URLSearchParams();
    
    if (params.query) searchParams.append('query', params.query);
    if (params.gameVersion) searchParams.append('gameVersion', params.gameVersion);
    if (params.loader) searchParams.append('loader', params.loader);
    if (params.category) searchParams.append('category', params.category);
    if (params.source) searchParams.append('source', params.source);
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.offset) searchParams.append('offset', params.offset.toString());

    const response = await fetch(`${this.baseUrl}/search?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to search plugins: ${response.statusText}`);
    }

    return response.json();
  }

  async getPopularPlugins(gameVersion?: string, loader?: string): Promise<Plugin[]> {
    const searchParams = new URLSearchParams();
    if (gameVersion) searchParams.append('gameVersion', gameVersion);
    if (loader) searchParams.append('loader', loader);

    const response = await fetch(`${this.baseUrl}/popular?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get popular plugins: ${response.statusText}`);
    }

    return response.json();
  }

  async getFeaturedPlugins(gameVersion?: string, loader?: string): Promise<Plugin[]> {
    const searchParams = new URLSearchParams();
    if (gameVersion) searchParams.append('gameVersion', gameVersion);
    if (loader) searchParams.append('loader', loader);

    const response = await fetch(`${this.baseUrl}/featured?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get featured plugins: ${response.statusText}`);
    }

    return response.json();
  }

  async getPluginDetails(source: string, id: string): Promise<Plugin> {
    const response = await fetch(`${this.baseUrl}/${source}/${id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get plugin details: ${response.statusText}`);
    }

    return response.json();
  }

  async getPluginVersions(source: string, id: string, gameVersion?: string, loader?: string): Promise<PluginVersion[]> {
    const searchParams = new URLSearchParams();
    if (gameVersion) searchParams.append('gameVersion', gameVersion);
    if (loader) searchParams.append('loader', loader);

    const response = await fetch(`${this.baseUrl}/${source}/${id}/versions?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get plugin versions: ${response.statusText}`);
    }

    return response.json();
  }

  async downloadPlugin(source: string, id: string, versionId: string, serverId: string): Promise<{ success: boolean; message: string; data?: any }> {
    const response = await fetch(`${this.baseUrl}/${source}/${id}/versions/${versionId}/download`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ serverId: parseInt(serverId) }),
    });

    if (!response.ok) {
      throw new Error(`Failed to download plugin: ${response.statusText}`);
    }

    return response.json();
  }
}

export const pluginService = new PluginService();