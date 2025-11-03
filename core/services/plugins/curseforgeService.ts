import fetch from 'node-fetch';

export interface CurseForgeSearchParams {
  gameId: number;
  classId?: number;
  categoryId?: number;
  gameVersion?: string;
  searchFilter?: string;
  sortField?: number;
  sortOrder?: 'asc' | 'desc';
  modLoaderType?: number;
  gameVersionTypeId?: number;
  authorId?: number;
  slug?: string;
  index?: number;
  pageSize?: number;
}

export interface CurseForgeMod {
  id: number;
  gameId: number;
  name: string;
  slug: string;
  links: {
    websiteUrl: string;
    wikiUrl?: string;
    issuesUrl?: string;
    sourceUrl?: string;
  };
  summary: string;
  status: number;
  downloadCount: number;
  isFeatured: boolean;
  primaryCategoryId: number;
  categories: Array<{
    categoryId: number;
    name: string;
    url: string;
    avatarUrl: string;
    parentId?: number;
    rootId?: number;
    projectId?: number;
    avatarId?: number;
    gameId?: number;
  }>;
  classId?: number;
  authors: Array<{
    id: number;
    name: string;
    url: string;
  }>;
  logo?: {
    id: number;
    modId: number;
    title: string;
    description: string;
    thumbnailUrl: string;
    url: string;
  };
  screenshots: Array<{
    id: number;
    modId: number;
    title: string;
    description: string;
    thumbnailUrl: string;
    url: string;
  }>;
  mainFileId: number;
  latestFiles: Array<{
    id: number;
    gameId: number;
    modId: number;
    isAvailable: boolean;
    displayName: string;
    fileName: string;
    releaseType: number;
    fileStatus: number;
    hashes: Array<{
      value: string;
      algo: number;
    }>;
    fileDate: string;
    fileLength: number;
    downloadCount: number;
    downloadUrl?: string;
    gameVersions: string[];
    sortableGameVersions: Array<{
      gameVersionName: string;
      gameVersionPadded: string;
      gameVersion: string;
      gameVersionReleaseDate: string;
      gameVersionTypeId?: number;
    }>;
    dependencies: Array<{
      modId: number;
      relationType: number;
    }>;
    exposeAsAlternative?: boolean;
    parentProjectFileId?: number;
    alternateFileId?: number;
    isServerPack?: boolean;
    serverPackFileId?: number;
    hasInstallScript?: boolean;
    gameVersionDateReleased?: string;
    gameVersionMappingId?: number;
    gameVersionId?: number;
    gameVersionFlavor?: string;
  }>;
  latestFilesIndexes: Array<{
    gameVersion: string;
    fileId: number;
    filename: string;
    releaseType: number;
    gameVersionTypeId?: number;
    modLoader?: number;
  }>;
  dateCreated: string;
  dateModified: string;
  dateReleased: string;
  allowModDistribution?: boolean;
  gamePopularityRank: number;
  isAvailable: boolean;
  thumbsUpCount: number;
}

export interface CurseForgeFile {
  id: number;
  gameId: number;
  modId: number;
  isAvailable: boolean;
  displayName: string;
  fileName: string;
  releaseType: number;
  fileStatus: number;
  hashes: Array<{
    value: string;
    algo: number;
  }>;
  fileDate: string;
  fileLength: number;
  downloadCount: number;
  downloadUrl?: string;
  gameVersions: string[];
  sortableGameVersions: Array<{
    gameVersionName: string;
    gameVersionPadded: string;
    gameVersion: string;
    gameVersionReleaseDate: string;
    gameVersionTypeId?: number;
  }>;
  dependencies: Array<{
    modId: number;
    relationType: number;
  }>;
  alternateFileId?: number;
  isServerPack?: boolean;
  serverPackFileId?: number;
  fileFingerprint?: number;
  modules: Array<{
    name: string;
    fingerprint: number;
  }>;
}

export class CurseForgeService {
  private readonly baseUrl = 'https://api.curseforge.com/v1';
  private readonly apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.CURSEFORGE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('CurseForge API key not provided. Some features may not work.');
    }
  }

  private async makeRequest<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value.toString());
        }
      });
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Accept': 'application/json',
        'x-api-key': this.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`CurseForge API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async searchMods(params: CurseForgeSearchParams): Promise<CurseForgeMod[]> {
    return this.makeRequest<CurseForgeMod[]>('/mods/search', params);
  }

  async getMod(modId: number): Promise<CurseForgeMod> {
    return this.makeRequest<CurseForgeMod>(`/mods/${modId}`);
  }

  async getModFiles(modId: number, gameVersion?: string, modLoaderType?: number): Promise<CurseForgeFile[]> {
    const params: Record<string, any> = {};
    if (gameVersion) params.gameVersion = gameVersion;
    if (modLoaderType) params.modLoaderType = modLoaderType;
    
    return this.makeRequest<CurseForgeFile[]>(`/mods/${modId}/files`, params);
  }

  async getFile(modId: number, fileId: number): Promise<CurseForgeFile> {
    return this.makeRequest<CurseForgeFile>(`/mods/${modId}/files/${fileId}`);
  }

  async getFileDownloadUrl(modId: number, fileId: number): Promise<string> {
    const response = await this.makeRequest<{ data: string }>(`/mods/${modId}/files/${fileId}/download-url`);
    return response.data;
  }

  async downloadFile(modId: number, fileId: number, destinationPath: string): Promise<void> {
    const downloadUrl = await this.getFileDownloadUrl(modId, fileId);
    const response = await fetch(downloadUrl);
    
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
  async searchMinecraftMods(
    searchFilter: string,
    gameVersion?: string,
    modLoaderType?: 'forge' | 'fabric' | 'quilt' | 'neoforge'
  ): Promise<CurseForgeMod[]> {
    const loaderTypeMap = {
      forge: 1,
      fabric: 4,
      quilt: 5,
      neoforge: 6
    };

    return this.searchMods({
      gameId: 432, // Minecraft
      classId: 6, // Mods
      searchFilter,
      gameVersion,
      modLoaderType: modLoaderType ? loaderTypeMap[modLoaderType] : undefined,
      sortField: 2, // Featured
      sortOrder: 'desc',
      pageSize: 50
    });
  }

  async getPopularMods(gameVersion?: string, modLoaderType?: string): Promise<CurseForgeMod[]> {
    return this.searchMinecraftMods('', gameVersion, modLoaderType as any);
  }

  async getFeaturedMods(): Promise<CurseForgeMod[]> {
    return this.makeRequest<CurseForgeMod[]>('/mods/featured', {
      gameId: 432,
      excludedModIds: []
    });
  }
}

export default CurseForgeService;