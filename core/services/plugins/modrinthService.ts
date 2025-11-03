import fetch from 'node-fetch';

export interface ModrinthSearchParams {
  query?: string;
  facets?: string[][];
  index?: 'relevance' | 'downloads' | 'follows' | 'newest' | 'updated';
  offset?: number;
  limit?: number;
}

export interface ModrinthProject {
  slug: string;
  title: string;
  description: string;
  categories: string[];
  client_side: 'required' | 'optional' | 'unsupported';
  server_side: 'required' | 'optional' | 'unsupported';
  body: string;
  status: 'approved' | 'archived' | 'rejected' | 'draft' | 'unlisted' | 'processing' | 'withheld' | 'scheduled';
  requested_status?: 'approved' | 'archived' | 'unlisted' | 'private' | 'draft';
  additional_categories: string[];
  issues_url?: string;
  source_url?: string;
  wiki_url?: string;
  discord_url?: string;
  donation_urls: Array<{
    id: string;
    platform: string;
    url: string;
  }>;
  project_type: 'mod' | 'modpack' | 'resourcepack' | 'shader';
  downloads: number;
  icon_url?: string;
  color?: number;
  thread_id?: string;
  monetization_status?: 'monetized' | 'demonetized' | 'force-demonetized';
  id: string;
  team: string;
  body_url?: string;
  moderator_message?: {
    message: string;
    body?: string;
  };
  published: string;
  updated: string;
  approved?: string;
  queued?: string;
  followers: number;
  license: {
    id: string;
    name: string;
    url?: string;
  };
  versions: string[];
  game_versions: string[];
  loaders: string[];
  gallery: Array<{
    url: string;
    featured: boolean;
    title?: string;
    description?: string;
    created: string;
    ordering: number;
  }>;
}

export interface ModrinthVersion {
  name: string;
  version_number: string;
  changelog?: string;
  dependencies: Array<{
    version_id?: string;
    project_id?: string;
    file_name?: string;
    dependency_type: 'required' | 'optional' | 'incompatible' | 'embedded';
  }>;
  game_versions: string[];
  version_type: 'release' | 'beta' | 'alpha';
  loaders: string[];
  featured: boolean;
  status: 'listed' | 'archived' | 'draft' | 'unlisted' | 'scheduled' | 'unknown';
  requested_status?: 'listed' | 'archived' | 'draft' | 'unlisted';
  id: string;
  project_id: string;
  author_id: string;
  date_published: string;
  downloads: number;
  changelog_url?: string;
  files: Array<{
    hashes: {
      sha512: string;
      sha1: string;
    };
    url: string;
    filename: string;
    primary: boolean;
    size: number;
    file_type?: 'required-resource-pack' | 'optional-resource-pack';
  }>;
}

export interface ModrinthSearchResult {
  hits: Array<{
    project_id: string;
    project_type: 'mod' | 'modpack' | 'resourcepack' | 'shader';
    slug: string;
    author: string;
    title: string;
    description: string;
    categories: string[];
    display_categories: string[];
    versions: string[];
    downloads: number;
    follows: number;
    icon_url?: string;
    date_created: string;
    date_modified: string;
    latest_version?: string;
    license: string;
    client_side: 'required' | 'optional' | 'unsupported';
    server_side: 'required' | 'optional' | 'unsupported';
    gallery: string[];
    featured_gallery?: string;
    color?: number;
  }>;
  offset: number;
  limit: number;
  total_hits: number;
}

export class ModrinthService {
  private readonly baseUrl = 'https://api.modrinth.com/v2';
  private readonly userAgent: string;

  constructor(userAgent?: string) {
    this.userAgent = userAgent || 'MinecraftPanel/1.0.0 (contact@example.com)';
  }

  private async makeRequest<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            url.searchParams.append(key, JSON.stringify(value));
          } else {
            url.searchParams.append(key, value.toString());
          }
        }
      });
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Accept': 'application/json',
        'User-Agent': this.userAgent,
      },
    });

    if (!response.ok) {
      throw new Error(`Modrinth API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  async searchProjects(params: ModrinthSearchParams): Promise<ModrinthSearchResult> {
    return this.makeRequest<ModrinthSearchResult>('/search', params);
  }

  async getProject(idOrSlug: string): Promise<ModrinthProject> {
    return this.makeRequest<ModrinthProject>(`/project/${idOrSlug}`);
  }

  async getProjectVersions(idOrSlug: string, loaders?: string[], gameVersions?: string[]): Promise<ModrinthVersion[]> {
    const params: Record<string, any> = {};
    if (loaders) params.loaders = JSON.stringify(loaders);
    if (gameVersions) params.game_versions = JSON.stringify(gameVersions);
    
    return this.makeRequest<ModrinthVersion[]>(`/project/${idOrSlug}/version`, params);
  }

  async getVersion(versionId: string): Promise<ModrinthVersion> {
    return this.makeRequest<ModrinthVersion>(`/version/${versionId}`);
  }

  async downloadFile(url: string, destinationPath: string): Promise<void> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': this.userAgent,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.status} ${response.statusText}`);
    }

    const fs = await import('fs');
    const path = await import('path');
    
    // Ensure directory exists
    const dir = path.dirname(destinationPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const fileStream = fs.createWriteStream(destinationPath);
    response.body?.pipe(fileStream);

    return new Promise((resolve, reject) => {
      fileStream.on('finish', resolve);
      fileStream.on('error', reject);
    });
  }

  // Helper methods for common searches
  async searchMods(
    query: string,
    gameVersions?: string[],
    loaders?: string[],
    categories?: string[]
  ): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:mod']];
    
    if (gameVersions && gameVersions.length > 0) {
      facets.push(gameVersions.map(v => `versions:${v}`));
    }
    
    if (loaders && loaders.length > 0) {
      facets.push(loaders.map(l => `categories:${l}`));
    }
    
    if (categories && categories.length > 0) {
      facets.push(categories.map(c => `categories:${c}`));
    }

    return this.searchProjects({
      query,
      facets,
      index: 'relevance',
      limit: 50
    });
  }

  async getPopularMods(gameVersions?: string[], loaders?: string[]): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:mod']];
    
    if (gameVersions && gameVersions.length > 0) {
      facets.push(gameVersions.map(v => `versions:${v}`));
    }
    
    if (loaders && loaders.length > 0) {
      facets.push(loaders.map(l => `categories:${l}`));
    }

    return this.searchProjects({
      facets,
      index: 'downloads',
      limit: 50
    });
  }

  async getFeaturedMods(): Promise<ModrinthSearchResult> {
    return this.searchProjects({
      facets: [['project_type:mod']],
      index: 'follows',
      limit: 20
    });
  }

  async getModpacks(gameVersions?: string[], loaders?: string[]): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:modpack']];
    
    if (gameVersions && gameVersions.length > 0) {
      facets.push(gameVersions.map(v => `versions:${v}`));
    }
    
    if (loaders && loaders.length > 0) {
      facets.push(loaders.map(l => `categories:${l}`));
    }

    return this.searchProjects({
      facets,
      index: 'downloads',
      limit: 50
    });
  }

  async getResourcePacks(gameVersions?: string[]): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:resourcepack']];
    
    if (gameVersions && gameVersions.length > 0) {
      facets.push(gameVersions.map(v => `versions:${v}`));
    }

    return this.searchProjects({
      facets,
      index: 'downloads',
      limit: 50
    });
  }

  async getShaders(gameVersions?: string[]): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:shader']];
    
    if (gameVersions && gameVersions.length > 0) {
      facets.push(gameVersions.map(v => `versions:${v}`));
    }

    return this.searchProjects({
      facets,
      index: 'downloads',
      limit: 50
    });
  }

  // Get available game versions and loaders
  async getGameVersions(): Promise<Array<{
    version: string;
    version_type: 'release' | 'snapshot' | 'alpha' | 'beta';
    date: string;
    major: boolean;
  }>> {
    return this.makeRequest('/tag/game_version');
  }

  async getLoaders(): Promise<Array<{
    name: string;
    supported_project_types: string[];
  }>> {
    return this.makeRequest('/tag/loader');
  }

  async getCategories(): Promise<Array<{
    name: string;
    project_type: string;
    header: string;
  }>> {
    return this.makeRequest('/tag/category');
  }
}

export default ModrinthService;