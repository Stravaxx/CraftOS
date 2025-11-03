import path from 'path';
import fs from 'fs';
import CurseForgeService, { CurseForgeMod, CurseForgeFile } from './curseforgeService';
import ModrinthService, { ModrinthProject, ModrinthVersion, ModrinthSearchResult } from './modrinthService';

export interface PluginSearchParams {
  query: string;
  gameVersion?: string;
  loader?: string;
  source?: 'curseforge' | 'modrinth' | 'both';
  limit?: number;
}

export interface UnifiedPlugin {
  id: string;
  name: string;
  description: string;
  author: string;
  downloads: number;
  iconUrl?: string;
  websiteUrl: string;
  source: 'curseforge' | 'modrinth';
  gameVersions: string[];
  loaders: string[];
  categories: string[];
  lastUpdated: string;
  projectType: 'mod' | 'modpack' | 'resourcepack' | 'shader';
  clientSide?: 'required' | 'optional' | 'unsupported';
  serverSide?: 'required' | 'optional' | 'unsupported';
  license?: string;
  sourceData: CurseForgeMod | ModrinthProject;
}

export interface UnifiedVersion {
  id: string;
  name: string;
  versionNumber: string;
  gameVersions: string[];
  loaders: string[];
  releaseType: 'release' | 'beta' | 'alpha';
  downloads: number;
  datePublished: string;
  files: Array<{
    filename: string;
    url: string;
    size: number;
    primary: boolean;
  }>;
  source: 'curseforge' | 'modrinth';
  sourceData: CurseForgeFile | ModrinthVersion;
}

export class PluginService {
  private curseforge: CurseForgeService;
  private modrinth: ModrinthService;

  constructor(curseforgeApiKey?: string, modrinthUserAgent?: string) {
    this.curseforge = new CurseForgeService(curseforgeApiKey);
    this.modrinth = new ModrinthService(modrinthUserAgent);
  }

  async searchPlugins(params: PluginSearchParams): Promise<UnifiedPlugin[]> {
    const results: UnifiedPlugin[] = [];
    const { query, gameVersion, loader, source = 'both', limit = 50 } = params;

    try {
      if (source === 'curseforge' || source === 'both') {
        const cfResults = await this.curseforge.searchMinecraftMods(
          query,
          gameVersion,
          loader as any
        );
        
        const cfPlugins = cfResults.slice(0, Math.floor(limit / (source === 'both' ? 2 : 1)))
          .map(mod => this.convertCurseForgeToUnified(mod));
        results.push(...cfPlugins);
      }

      if (source === 'modrinth' || source === 'both') {
        const mrResults = await this.modrinth.searchMods(
          query,
          gameVersion ? [gameVersion] : undefined,
          loader ? [loader] : undefined
        );
        
        const mrPlugins = mrResults.hits.slice(0, Math.floor(limit / (source === 'both' ? 2 : 1)))
          .map(project => this.convertModrinthToUnified(project));
        results.push(...mrPlugins);
      }
    } catch (error) {
      console.error('Error searching plugins:', error);
    }

    // Sort by downloads (descending)
    return results.sort((a, b) => b.downloads - a.downloads);
  }

  async getPluginDetails(id: string, source: 'curseforge' | 'modrinth'): Promise<UnifiedPlugin | null> {
    try {
      if (source === 'curseforge') {
        const mod = await this.curseforge.getMod(parseInt(id));
        return this.convertCurseForgeToUnified(mod);
      } else {
        const project = await this.modrinth.getProject(id);
        return this.convertModrinthProjectToUnified(project);
      }
    } catch (error) {
      console.error(`Error getting plugin details for ${id} from ${source}:`, error);
      return null;
    }
  }

  async getPluginVersions(id: string, source: 'curseforge' | 'modrinth', gameVersion?: string, loader?: string): Promise<UnifiedVersion[]> {
    try {
      if (source === 'curseforge') {
        const loaderTypeMap: Record<string, number> = {
          forge: 1,
          fabric: 4,
          quilt: 5,
          neoforge: 6
        };
        
        const files = await this.curseforge.getModFiles(
          parseInt(id),
          gameVersion,
          loader ? loaderTypeMap[loader] : undefined
        );
        
        return files.map(file => this.convertCurseForgeFileToUnified(file));
      } else {
        const versions = await this.modrinth.getProjectVersions(
          id,
          loader ? [loader] : undefined,
          gameVersion ? [gameVersion] : undefined
        );
        
        return versions.map(version => this.convertModrinthVersionToUnified(version));
      }
    } catch (error) {
      console.error(`Error getting plugin versions for ${id} from ${source}:`, error);
      return [];
    }
  }

  async downloadPlugin(
    id: string,
    versionId: string,
    source: 'curseforge' | 'modrinth',
    serverPath: string
  ): Promise<string> {
    const modsDir = path.join(serverPath, 'mods');
    
    // Ensure mods directory exists
    if (!fs.existsSync(modsDir)) {
      fs.mkdirSync(modsDir, { recursive: true });
    }

    try {
      if (source === 'curseforge') {
        const file = await this.curseforge.getFile(parseInt(id), parseInt(versionId));
        const filename = file.fileName;
        const destinationPath = path.join(modsDir, filename);
        
        await this.curseforge.downloadFile(parseInt(id), parseInt(versionId), destinationPath);
        return destinationPath;
      } else {
        const version = await this.modrinth.getVersion(versionId);
        const primaryFile = version.files.find(f => f.primary) || version.files[0];
        
        if (!primaryFile) {
          throw new Error('No files found for this version');
        }
        
        const destinationPath = path.join(modsDir, primaryFile.filename);
        await this.modrinth.downloadFile(primaryFile.url, destinationPath);
        return destinationPath;
      }
    } catch (error) {
      console.error(`Error downloading plugin ${id} version ${versionId} from ${source}:`, error);
      throw error;
    }
  }

  async getPopularPlugins(gameVersion?: string, loader?: string): Promise<UnifiedPlugin[]> {
    const results: UnifiedPlugin[] = [];

    try {
      // Get popular from both sources
      const [cfResults, mrResults] = await Promise.allSettled([
        this.curseforge.getPopularMods(gameVersion, loader),
        this.modrinth.getPopularMods(gameVersion ? [gameVersion] : undefined, loader ? [loader] : undefined)
      ]);

      if (cfResults.status === 'fulfilled') {
        const cfPlugins = cfResults.value.slice(0, 25).map(mod => this.convertCurseForgeToUnified(mod));
        results.push(...cfPlugins);
      }

      if (mrResults.status === 'fulfilled') {
        const mrPlugins = mrResults.value.hits.slice(0, 25).map(project => this.convertModrinthToUnified(project));
        results.push(...mrPlugins);
      }
    } catch (error) {
      console.error('Error getting popular plugins:', error);
    }

    return results.sort((a, b) => b.downloads - a.downloads).slice(0, 50);
  }

  async getFeaturedPlugins(): Promise<UnifiedPlugin[]> {
    const results: UnifiedPlugin[] = [];

    try {
      const [cfResults, mrResults] = await Promise.allSettled([
        this.curseforge.getFeaturedMods(),
        this.modrinth.getFeaturedMods()
      ]);

      if (cfResults.status === 'fulfilled') {
        const cfPlugins = cfResults.value.slice(0, 10).map(mod => this.convertCurseForgeToUnified(mod));
        results.push(...cfPlugins);
      }

      if (mrResults.status === 'fulfilled') {
        const mrPlugins = mrResults.value.hits.slice(0, 10).map(project => this.convertModrinthToUnified(project));
        results.push(...mrPlugins);
      }
    } catch (error) {
      console.error('Error getting featured plugins:', error);
    }

    return results;
  }

  // Conversion methods
  private convertCurseForgeToUnified(mod: CurseForgeMod): UnifiedPlugin {
    return {
      id: mod.id.toString(),
      name: mod.name,
      description: mod.summary,
      author: mod.authors[0]?.name || 'Unknown',
      downloads: mod.downloadCount,
      iconUrl: mod.logo?.thumbnailUrl,
      websiteUrl: mod.links.websiteUrl,
      source: 'curseforge',
      gameVersions: mod.latestFiles[0]?.gameVersions || [],
      loaders: this.extractLoadersFromCurseForge(mod),
      categories: mod.categories.map(cat => cat.name),
      lastUpdated: mod.dateModified,
      projectType: 'mod',
      sourceData: mod
    };
  }

  private convertModrinthToUnified(project: ModrinthSearchResult['hits'][0]): UnifiedPlugin {
    return {
      id: project.project_id,
      name: project.title,
      description: project.description,
      author: project.author,
      downloads: project.downloads,
      iconUrl: project.icon_url,
      websiteUrl: `https://modrinth.com/${project.project_type}/${project.slug}`,
      source: 'modrinth',
      gameVersions: project.versions,
      loaders: project.categories.filter(cat => ['forge', 'fabric', 'quilt', 'neoforge'].includes(cat)),
      categories: project.display_categories,
      lastUpdated: project.date_modified,
      projectType: project.project_type,
      clientSide: project.client_side,
      serverSide: project.server_side,
      license: project.license,
      sourceData: project as any
    };
  }

  private convertModrinthProjectToUnified(project: ModrinthProject): UnifiedPlugin {
    return {
      id: project.id,
      name: project.title,
      description: project.description,
      author: 'Unknown', // Would need to fetch team info
      downloads: project.downloads,
      iconUrl: project.icon_url,
      websiteUrl: `https://modrinth.com/${project.project_type}/${project.slug}`,
      source: 'modrinth',
      gameVersions: project.game_versions,
      loaders: project.loaders,
      categories: project.categories,
      lastUpdated: project.updated,
      projectType: project.project_type,
      clientSide: project.client_side,
      serverSide: project.server_side,
      license: project.license.name,
      sourceData: project
    };
  }

  private convertCurseForgeFileToUnified(file: CurseForgeFile): UnifiedVersion {
    return {
      id: file.id.toString(),
      name: file.displayName,
      versionNumber: file.displayName,
      gameVersions: file.gameVersions,
      loaders: this.extractLoadersFromCurseForgeFile(file),
      releaseType: this.convertCurseForgeReleaseType(file.releaseType),
      downloads: file.downloadCount,
      datePublished: file.fileDate,
      files: [{
        filename: file.fileName,
        url: file.downloadUrl || '',
        size: file.fileLength,
        primary: true
      }],
      source: 'curseforge',
      sourceData: file
    };
  }

  private convertModrinthVersionToUnified(version: ModrinthVersion): UnifiedVersion {
    return {
      id: version.id,
      name: version.name,
      versionNumber: version.version_number,
      gameVersions: version.game_versions,
      loaders: version.loaders,
      releaseType: version.version_type,
      downloads: version.downloads,
      datePublished: version.date_published,
      files: version.files.map(file => ({
        filename: file.filename,
        url: file.url,
        size: file.size,
        primary: file.primary
      })),
      source: 'modrinth',
      sourceData: version
    };
  }

  private extractLoadersFromCurseForge(mod: CurseForgeMod): string[] {
    // This is a simplified extraction - in reality, you'd need to map category IDs to loader names
    const loaders: string[] = [];
    mod.categories.forEach(cat => {
      const name = cat.name.toLowerCase();
      if (name.includes('forge')) loaders.push('forge');
      if (name.includes('fabric')) loaders.push('fabric');
      if (name.includes('quilt')) loaders.push('quilt');
      if (name.includes('neoforge')) loaders.push('neoforge');
    });
    return [...new Set(loaders)];
  }

  private extractLoadersFromCurseForgeFile(file: CurseForgeFile): string[] {
    // Similar to above, but for individual files
    return []; // Would need proper mapping
  }

  private convertCurseForgeReleaseType(releaseType: number): 'release' | 'beta' | 'alpha' {
    switch (releaseType) {
      case 1: return 'release';
      case 2: return 'beta';
      case 3: return 'alpha';
      default: return 'release';
    }
  }
}

export default PluginService;