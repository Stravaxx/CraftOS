import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';

const prisma = new PrismaClient();

export interface ServerProperties {
  // Basic server settings
  'server-ip'?: string;
  'server-port'?: number;
  'level-name'?: string;
  'gamemode'?: 'survival' | 'creative' | 'adventure' | 'spectator';
  'difficulty'?: 'peaceful' | 'easy' | 'normal' | 'hard';
  'max-players'?: number;
  'online-mode'?: boolean;
  'white-list'?: boolean;
  'enforce-whitelist'?: boolean;
  
  // World settings
  'level-seed'?: string;
  'level-type'?: string;
  'generate-structures'?: boolean;
  'spawn-protection'?: number;
  'allow-nether'?: boolean;
  'allow-flight'?: boolean;
  
  // Performance settings
  'view-distance'?: number;
  'simulation-distance'?: number;
  'max-tick-time'?: number;
  'max-world-size'?: number;
  
  // Network settings
  'enable-rcon'?: boolean;
  'rcon-port'?: number;
  'rcon-password'?: string;
  'enable-query'?: boolean;
  'query-port'?: number;
  
  // Other settings
  'motd'?: string;
  'pvp'?: boolean;
  'enable-command-block'?: boolean;
  'spawn-animals'?: boolean;
  'spawn-monsters'?: boolean;
  'spawn-npcs'?: boolean;
  'hardcore'?: boolean;
  'resource-pack'?: string;
  'resource-pack-sha1'?: string;
  'resource-pack-prompt'?: string;
  'require-resource-pack'?: boolean;
}

export interface WhitelistEntry {
  uuid: string;
  name: string;
}

export interface BlacklistEntry {
  uuid: string;
  name: string;
  created: string;
  source: string;
  expires?: string;
  reason: string;
}

export class ServerManagementService {
  /**
   * Get server properties
   */
  static async getServerProperties(serverId: number): Promise<ServerProperties> {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const properties = server.properties ? JSON.parse(server.properties) : {};
      return properties;
    } catch (error) {
      logger.error('Error fetching server properties:', error);
      throw error;
    }
  }

  /**
   * Update server properties
   */
  static async updateServerProperties(serverId: number, properties: Partial<ServerProperties>) {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const currentProperties = server.properties ? JSON.parse(server.properties) : {};
      const updatedProperties = { ...currentProperties, ...properties };

      await prisma.server.update({
        where: { id: serverId },
        data: {
          properties: JSON.stringify(updatedProperties)
        }
      });

      // Write properties to server.properties file
      await this.writeServerPropertiesFile(server.name, updatedProperties);

      logger.info(`Server properties updated for server ${server.name}`);
      return updatedProperties;
    } catch (error) {
      logger.error('Error updating server properties:', error);
      throw error;
    }
  }

  /**
   * Write server.properties file
   */
  private static async writeServerPropertiesFile(serverName: string, properties: ServerProperties) {
    try {
      const serverPath = path.join(process.cwd(), 'servers', serverName);
      const propertiesPath = path.join(serverPath, 'server.properties');

      // Ensure server directory exists
      await fs.mkdir(serverPath, { recursive: true });

      // Convert properties object to server.properties format
      const propertiesContent = Object.entries(properties)
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');

      await fs.writeFile(propertiesPath, propertiesContent, 'utf8');
      logger.info(`server.properties file written for ${serverName}`);
    } catch (error) {
      logger.error('Error writing server.properties file:', error);
      throw error;
    }
  }

  /**
   * Get server whitelist
   */
  static async getServerWhitelist(serverId: number): Promise<WhitelistEntry[]> {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const whitelist = server.whitelist ? JSON.parse(server.whitelist) : [];
      return whitelist;
    } catch (error) {
      logger.error('Error fetching server whitelist:', error);
      throw error;
    }
  }

  /**
   * Update server whitelist
   */
  static async updateServerWhitelist(serverId: number, whitelist: WhitelistEntry[]) {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      await prisma.server.update({
        where: { id: serverId },
        data: {
          whitelist: JSON.stringify(whitelist)
        }
      });

      // Write whitelist.json file
      await this.writeWhitelistFile(server.name, whitelist);

      logger.info(`Whitelist updated for server ${server.name}`);
      return whitelist;
    } catch (error) {
      logger.error('Error updating server whitelist:', error);
      throw error;
    }
  }

  /**
   * Add player to whitelist
   */
  static async addToWhitelist(serverId: number, player: WhitelistEntry) {
    try {
      const currentWhitelist = await this.getServerWhitelist(serverId);
      
      // Check if player is already whitelisted
      const existingIndex = currentWhitelist.findIndex(p => p.uuid === player.uuid);
      if (existingIndex !== -1) {
        // Update existing entry
        currentWhitelist[existingIndex] = player;
      } else {
        // Add new entry
        currentWhitelist.push(player);
      }

      return await this.updateServerWhitelist(serverId, currentWhitelist);
    } catch (error) {
      logger.error('Error adding player to whitelist:', error);
      throw error;
    }
  }

  /**
   * Remove player from whitelist
   */
  static async removeFromWhitelist(serverId: number, playerUuid: string) {
    try {
      const currentWhitelist = await this.getServerWhitelist(serverId);
      const updatedWhitelist = currentWhitelist.filter(p => p.uuid !== playerUuid);

      return await this.updateServerWhitelist(serverId, updatedWhitelist);
    } catch (error) {
      logger.error('Error removing player from whitelist:', error);
      throw error;
    }
  }

  /**
   * Toggle whitelist enabled/disabled
   */
  static async toggleWhitelist(serverId: number, enabled: boolean) {
    try {
      await prisma.server.update({
        where: { id: serverId },
        data: {
          whitelistEnabled: enabled
        }
      });

      // Update server properties
      await this.updateServerProperties(serverId, {
        'white-list': enabled,
        'enforce-whitelist': enabled
      });

      logger.info(`Whitelist ${enabled ? 'enabled' : 'disabled'} for server ${serverId}`);
      return { enabled };
    } catch (error) {
      logger.error('Error toggling whitelist:', error);
      throw error;
    }
  }

  /**
   * Write whitelist.json file
   */
  private static async writeWhitelistFile(serverName: string, whitelist: WhitelistEntry[]) {
    try {
      const serverPath = path.join(process.cwd(), 'servers', serverName);
      const whitelistPath = path.join(serverPath, 'whitelist.json');

      await fs.mkdir(serverPath, { recursive: true });
      await fs.writeFile(whitelistPath, JSON.stringify(whitelist, null, 2), 'utf8');
      
      logger.info(`whitelist.json file written for ${serverName}`);
    } catch (error) {
      logger.error('Error writing whitelist.json file:', error);
      throw error;
    }
  }

  /**
   * Get server blacklist
   */
  static async getServerBlacklist(serverId: number): Promise<BlacklistEntry[]> {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const blacklist = server.blacklist ? JSON.parse(server.blacklist) : [];
      return blacklist;
    } catch (error) {
      logger.error('Error fetching server blacklist:', error);
      throw error;
    }
  }

  /**
   * Update server blacklist
   */
  static async updateServerBlacklist(serverId: number, blacklist: BlacklistEntry[]) {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      await prisma.server.update({
        where: { id: serverId },
        data: {
          blacklist: JSON.stringify(blacklist)
        }
      });

      // Write banned-players.json file
      await this.writeBlacklistFile(server.name, blacklist);

      logger.info(`Blacklist updated for server ${server.name}`);
      return blacklist;
    } catch (error) {
      logger.error('Error updating server blacklist:', error);
      throw error;
    }
  }

  /**
   * Add player to blacklist
   */
  static async addToBlacklist(serverId: number, player: BlacklistEntry) {
    try {
      const currentBlacklist = await this.getServerBlacklist(serverId);
      
      // Check if player is already blacklisted
      const existingIndex = currentBlacklist.findIndex(p => p.uuid === player.uuid);
      if (existingIndex !== -1) {
        // Update existing entry
        currentBlacklist[existingIndex] = player;
      } else {
        // Add new entry
        currentBlacklist.push(player);
      }

      return await this.updateServerBlacklist(serverId, currentBlacklist);
    } catch (error) {
      logger.error('Error adding player to blacklist:', error);
      throw error;
    }
  }

  /**
   * Remove player from blacklist
   */
  static async removeFromBlacklist(serverId: number, playerUuid: string) {
    try {
      const currentBlacklist = await this.getServerBlacklist(serverId);
      const updatedBlacklist = currentBlacklist.filter(p => p.uuid !== playerUuid);

      return await this.updateServerBlacklist(serverId, updatedBlacklist);
    } catch (error) {
      logger.error('Error removing player from blacklist:', error);
      throw error;
    }
  }

  /**
   * Write banned-players.json file
   */
  private static async writeBlacklistFile(serverName: string, blacklist: BlacklistEntry[]) {
    try {
      const serverPath = path.join(process.cwd(), 'servers', serverName);
      const blacklistPath = path.join(serverPath, 'banned-players.json');

      await fs.mkdir(serverPath, { recursive: true });
      await fs.writeFile(blacklistPath, JSON.stringify(blacklist, null, 2), 'utf8');
      
      logger.info(`banned-players.json file written for ${serverName}`);
    } catch (error) {
      logger.error('Error writing banned-players.json file:', error);
      throw error;
    }
  }

  /**
   * Get server files and directories
   */
  static async getServerFiles(serverId: number, relativePath: string = '') {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const serverPath = path.join(process.cwd(), 'servers', server.name);
      const targetPath = path.join(serverPath, relativePath);

      // Security check: ensure path is within server directory
      const resolvedPath = path.resolve(targetPath);
      const resolvedServerPath = path.resolve(serverPath);
      
      if (!resolvedPath.startsWith(resolvedServerPath)) {
        throw new Error('Access denied: Path outside server directory');
      }

      const stats = await fs.stat(targetPath);
      
      if (stats.isDirectory()) {
        const entries = await fs.readdir(targetPath, { withFileTypes: true });
        
        const files = await Promise.all(
          entries.map(async (entry) => {
            const entryPath = path.join(targetPath, entry.name);
            const entryStats = await fs.stat(entryPath);
            
            return {
              name: entry.name,
              type: entry.isDirectory() ? 'directory' : 'file',
              size: entryStats.size,
              modified: entryStats.mtime,
              path: path.join(relativePath, entry.name)
            };
          })
        );

        return {
          type: 'directory',
          path: relativePath,
          files: files.sort((a, b) => {
            // Directories first, then files
            if (a.type !== b.type) {
              return a.type === 'directory' ? -1 : 1;
            }
            return a.name.localeCompare(b.name);
          })
        };
      } else {
        // Return file content for text files
        const content = await fs.readFile(targetPath, 'utf8');
        return {
          type: 'file',
          path: relativePath,
          content,
          size: stats.size,
          modified: stats.mtime
        };
      }
    } catch (error) {
      logger.error('Error accessing server files:', error);
      throw error;
    }
  }

  /**
   * Update server file content
   */
  static async updateServerFile(serverId: number, relativePath: string, content: string) {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const serverPath = path.join(process.cwd(), 'servers', server.name);
      const targetPath = path.join(serverPath, relativePath);

      // Security check: ensure path is within server directory
      const resolvedPath = path.resolve(targetPath);
      const resolvedServerPath = path.resolve(serverPath);
      
      if (!resolvedPath.startsWith(resolvedServerPath)) {
        throw new Error('Access denied: Path outside server directory');
      }

      // Ensure directory exists
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      
      // Write file content
      await fs.writeFile(targetPath, content, 'utf8');

      logger.info(`File updated: ${relativePath} for server ${server.name}`);
      return { success: true };
    } catch (error) {
      logger.error('Error updating server file:', error);
      throw error;
    }
  }

  /**
   * Delete server file or directory
   */
  static async deleteServerFile(serverId: number, relativePath: string) {
    try {
      const server = await prisma.server.findUnique({
        where: { id: serverId }
      });

      if (!server) {
        throw new Error('Server not found');
      }

      const serverPath = path.join(process.cwd(), 'servers', server.name);
      const targetPath = path.join(serverPath, relativePath);

      // Security check: ensure path is within server directory
      const resolvedPath = path.resolve(targetPath);
      const resolvedServerPath = path.resolve(serverPath);
      
      if (!resolvedPath.startsWith(resolvedServerPath)) {
        throw new Error('Access denied: Path outside server directory');
      }

      // Check if it's a directory or file
      const stats = await fs.stat(targetPath);
      
      if (stats.isDirectory()) {
        await fs.rmdir(targetPath, { recursive: true });
      } else {
        await fs.unlink(targetPath);
      }

      logger.info(`File/directory deleted: ${relativePath} for server ${server.name}`);
      return { success: true };
    } catch (error) {
      logger.error('Error deleting server file:', error);
      throw error;
    }
  }
}