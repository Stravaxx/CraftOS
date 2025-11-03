import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as archiver from 'archiver';
import SftpClient from 'ssh2-sftp-client';
import { Client as FtpClient } from 'ftp';
import { NodeSSH } from 'node-ssh';
import { OAuthService } from '../auth/oauthService';

const prisma = new PrismaClient();

export interface BackupConfig {
  type: 'local' | 'cloud' | 'network';
  // Local backup config
  localPath?: string;
  
  // Cloud backup config (Google Drive, OneDrive)
  cloudProvider?: 'google' | 'microsoft';
  cloudFolderId?: string;
  
  // Network backup config (SFTP, FTP, SSH)
  networkType?: 'sftp' | 'ftp' | 'ssh';
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  privateKey?: string;
  remotePath?: string;
}

export interface CreateBackupData {
  serverId: number;
  name: string;
  config: BackupConfig;
}

export class BackupService {
  /**
   * Create a new backup
   */
  static async createBackup(data: CreateBackupData, userId: number) {
    try {
      // Create backup record
      const backup = await prisma.backup.create({
        data: {
          serverId: data.serverId,
          name: data.name,
          type: data.config.type,
          status: 'pending',
          config: JSON.stringify(data.config)
        },
        include: {
          server: {
            include: {
              node: true
            }
          }
        }
      });

      logger.info(`Backup created: ${backup.name} for server ${backup.server.name}`);

      // Start backup process asynchronously
      this.processBackup(backup.id, userId).catch(error => {
        logger.error(`Backup process failed for backup ${backup.id}:`, error);
        this.updateBackupStatus(backup.id, 'failed');
      });

      return backup;
    } catch (error) {
      logger.error('Error creating backup:', error);
      throw error;
    }
  }

  /**
   * Process backup creation
   */
  private static async processBackup(backupId: number, userId: number) {
    try {
      await this.updateBackupStatus(backupId, 'running');

      const backup = await prisma.backup.findUnique({
        where: { id: backupId },
        include: {
          server: {
            include: {
              node: true
            }
          }
        }
      });

      if (!backup) {
        throw new Error('Backup not found');
      }

      const config: BackupConfig = JSON.parse(backup.config || '{}');
      
      // Create archive of server files
      const archivePath = await this.createServerArchive(backup.server, backup.name);
      const archiveStats = await fs.stat(archivePath);

      // Upload based on backup type
      let finalPath: string;
      switch (config.type) {
        case 'local':
          finalPath = await this.handleLocalBackup(archivePath, config);
          break;
        case 'cloud':
          finalPath = await this.handleCloudBackup(archivePath, config, userId);
          break;
        case 'network':
          finalPath = await this.handleNetworkBackup(archivePath, config);
          break;
        default:
          throw new Error(`Unsupported backup type: ${config.type}`);
      }

      // Update backup record
      await prisma.backup.update({
        where: { id: backupId },
        data: {
          status: 'completed',
          size: archiveStats.size,
          path: finalPath
        }
      });

      // Clean up temporary archive
      await fs.unlink(archivePath);

      logger.info(`Backup completed: ${backup.name}`);
    } catch (error) {
      logger.error(`Backup process failed:`, error);
      await this.updateBackupStatus(backupId, 'failed');
      throw error;
    }
  }

  /**
   * Create server archive
   */
  private static async createServerArchive(server: any, backupName: string): Promise<string> {
    const tempDir = path.join(process.cwd(), 'temp', 'backups');
    await fs.mkdir(tempDir, { recursive: true });

    const archivePath = path.join(tempDir, `${backupName}-${Date.now()}.zip`);
    const output = require('fs').createWriteStream(archivePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve, reject) => {
      output.on('close', () => {
        logger.info(`Archive created: ${archivePath} (${archive.pointer()} bytes)`);
        resolve(archivePath);
      });

      archive.on('error', reject);
      archive.pipe(output);

      // Add server files to archive
      const serverPath = path.join(process.cwd(), 'servers', server.name);
      archive.directory(serverPath, false);
      archive.finalize();
    });
  }

  /**
   * Handle local backup
   */
  private static async handleLocalBackup(archivePath: string, config: BackupConfig): Promise<string> {
    const localPath = config.localPath || path.join(process.cwd(), 'backups');
    await fs.mkdir(localPath, { recursive: true });

    const fileName = path.basename(archivePath);
    const destinationPath = path.join(localPath, fileName);

    await fs.copyFile(archivePath, destinationPath);
    return destinationPath;
  }

  /**
   * Handle cloud backup
   */
  private static async handleCloudBackup(archivePath: string, config: BackupConfig, userId: number): Promise<string> {
    if (!config.cloudProvider) {
      throw new Error('Cloud provider not specified');
    }

    const fileName = path.basename(archivePath);
    const fileBuffer = await fs.readFile(archivePath);

    switch (config.cloudProvider) {
      case 'google':
        return await OAuthService.uploadToGoogleDrive(userId, fileName, fileBuffer, config.cloudFolderId);
      case 'microsoft':
        return await OAuthService.uploadToOneDrive(userId, fileName, fileBuffer, config.cloudFolderId);
      default:
        throw new Error(`Unsupported cloud provider: ${config.cloudProvider}`);
    }
  }

  /**
   * Handle network backup
   */
  private static async handleNetworkBackup(archivePath: string, config: BackupConfig): Promise<string> {
    if (!config.networkType || !config.host) {
      throw new Error('Network configuration incomplete');
    }

    const fileName = path.basename(archivePath);
    const remotePath = path.posix.join(config.remotePath || '/', fileName);

    switch (config.networkType) {
      case 'sftp':
        return await this.uploadViaSFTP(archivePath, config, remotePath);
      case 'ftp':
        return await this.uploadViaFTP(archivePath, config, remotePath);
      case 'ssh':
        return await this.uploadViaSSH(archivePath, config, remotePath);
      default:
        throw new Error(`Unsupported network type: ${config.networkType}`);
    }
  }

  /**
   * Upload via SFTP
   */
  private static async uploadViaSFTP(archivePath: string, config: BackupConfig, remotePath: string): Promise<string> {
    const sftp = new SftpClient();
    
    try {
      await sftp.connect({
        host: config.host!,
        port: config.port || 22,
        username: config.username!,
        password: config.password,
        privateKey: config.privateKey
      });

      await sftp.put(archivePath, remotePath);
      logger.info(`File uploaded via SFTP: ${remotePath}`);
      return remotePath;
    } finally {
      await sftp.end();
    }
  }

  /**
   * Upload via FTP
   */
  private static async uploadViaFTP(archivePath: string, config: BackupConfig, remotePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ftp = new FtpClient();
      
      ftp.connect({
        host: config.host!,
        port: config.port || 21,
        user: config.username!,
        password: config.password!
      });

      ftp.on('ready', () => {
        ftp.put(archivePath, remotePath, (err) => {
          ftp.end();
          if (err) {
            reject(err);
          } else {
            logger.info(`File uploaded via FTP: ${remotePath}`);
            resolve(remotePath);
          }
        });
      });

      ftp.on('error', reject);
    });
  }

  /**
   * Upload via SSH
   */
  private static async uploadViaSSH(archivePath: string, config: BackupConfig, remotePath: string): Promise<string> {
    const ssh = new NodeSSH();
    
    try {
      await ssh.connect({
        host: config.host!,
        port: config.port || 22,
        username: config.username!,
        password: config.password,
        privateKey: config.privateKey
      });

      await ssh.putFile(archivePath, remotePath);
      logger.info(`File uploaded via SSH: ${remotePath}`);
      return remotePath;
    } finally {
      ssh.dispose();
    }
  }

  /**
   * Get all backups for a server
   */
  static async getServerBackups(serverId: number) {
    try {
      return await prisma.backup.findMany({
        where: { serverId },
        orderBy: { createdAt: 'desc' },
        include: {
          server: {
            select: {
              name: true
            }
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching server backups:', error);
      throw error;
    }
  }

  /**
   * Get backup by ID
   */
  static async getBackupById(id: number) {
    try {
      return await prisma.backup.findUnique({
        where: { id },
        include: {
          server: {
            include: {
              node: true
            }
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching backup:', error);
      throw error;
    }
  }

  /**
   * Delete backup
   */
  static async deleteBackup(id: number) {
    try {
      const backup = await this.getBackupById(id);
      if (!backup) {
        throw new Error('Backup not found');
      }

      // TODO: Delete actual backup file based on type
      // This would require implementing deletion for each storage type

      await prisma.backup.delete({
        where: { id }
      });

      logger.info(`Backup deleted: ${backup.name}`);
      return { success: true };
    } catch (error) {
      logger.error('Error deleting backup:', error);
      throw error;
    }
  }

  /**
   * Restore backup
   */
  static async restoreBackup(id: number) {
    try {
      const backup = await this.getBackupById(id);
      if (!backup) {
        throw new Error('Backup not found');
      }

      if (backup.status !== 'completed') {
        throw new Error('Cannot restore incomplete backup');
      }

      // TODO: Implement restore logic based on backup type
      // This would involve downloading the backup file and extracting it

      logger.info(`Backup restore initiated: ${backup.name}`);
      return { success: true, message: 'Backup restore initiated' };
    } catch (error) {
      logger.error('Error restoring backup:', error);
      throw error;
    }
  }

  /**
   * Update backup status
   */
  private static async updateBackupStatus(id: number, status: string) {
    try {
      await prisma.backup.update({
        where: { id },
        data: { status }
      });
    } catch (error) {
      logger.error(`Error updating backup status:`, error);
    }
  }

  /**
   * Test network connection
   */
  static async testNetworkConnection(config: BackupConfig): Promise<boolean> {
    try {
      if (!config.networkType || !config.host) {
        throw new Error('Network configuration incomplete');
      }

      switch (config.networkType) {
        case 'sftp':
          return await this.testSFTPConnection(config);
        case 'ftp':
          return await this.testFTPConnection(config);
        case 'ssh':
          return await this.testSSHConnection(config);
        default:
          throw new Error(`Unsupported network type: ${config.networkType}`);
      }
    } catch (error) {
      logger.error('Network connection test failed:', error);
      return false;
    }
  }

  /**
   * Test SFTP connection
   */
  private static async testSFTPConnection(config: BackupConfig): Promise<boolean> {
    const sftp = new SftpClient();
    try {
      await sftp.connect({
        host: config.host!,
        port: config.port || 22,
        username: config.username!,
        password: config.password,
        privateKey: config.privateKey
      });
      return true;
    } finally {
      await sftp.end();
    }
  }

  /**
   * Test FTP connection
   */
  private static async testFTPConnection(config: BackupConfig): Promise<boolean> {
    return new Promise((resolve) => {
      const ftp = new FtpClient();
      
      ftp.connect({
        host: config.host!,
        port: config.port || 21,
        user: config.username!,
        password: config.password!
      });

      ftp.on('ready', () => {
        ftp.end();
        resolve(true);
      });

      ftp.on('error', () => {
        resolve(false);
      });
    });
  }

  /**
   * Test SSH connection
   */
  private static async testSSHConnection(config: BackupConfig): Promise<boolean> {
    const ssh = new NodeSSH();
    try {
      await ssh.connect({
        host: config.host!,
        port: config.port || 22,
        username: config.username!,
        password: config.password,
        privateKey: config.privateKey
      });
      return true;
    } finally {
      ssh.dispose();
    }
  }
}