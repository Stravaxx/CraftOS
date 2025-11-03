import { FastifyRequest, FastifyReply } from 'fastify';
import { BackupService, CreateBackupData, BackupConfig } from '../../services/backup/backupService';
import { logger } from '../../utils/logger';

export class BackupController {
  /**
   * Create a new backup
   */
  static async createBackup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = request.body as CreateBackupData;
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.code(401).send({ error: 'Authentication required' });
      }

      if (!data.serverId || !data.name || !data.config) {
        return reply.code(400).send({ error: 'Server ID, name, and config are required' });
      }

      const backup = await BackupService.createBackup(data, userId);
      return reply.code(201).send({
        success: true,
        data: backup
      });
    } catch (error) {
      logger.error('Error creating backup:', error);
      return reply.code(500).send({ error: 'Failed to create backup' });
    }
  }

  /**
   * Get server backups
   */
  static async getServerBackups(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { serverId } = request.params as { serverId: string };
      const serverIdNum = parseInt(serverId);

      if (isNaN(serverIdNum)) {
        return reply.code(400).send({ error: 'Invalid server ID' });
      }

      const backups = await BackupService.getServerBackups(serverIdNum);
      return reply.send({
        success: true,
        data: backups
      });
    } catch (error) {
      logger.error('Error fetching server backups:', error);
      return reply.code(500).send({ error: 'Failed to fetch backups' });
    }
  }

  /**
   * Get backup by ID
   */
  static async getBackupById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const backupId = parseInt(id);

      if (isNaN(backupId)) {
        return reply.code(400).send({ error: 'Invalid backup ID' });
      }

      const backup = await BackupService.getBackupById(backupId);
      
      if (!backup) {
        return reply.code(404).send({ error: 'Backup not found' });
      }

      return reply.send({
        success: true,
        data: backup
      });
    } catch (error) {
      logger.error('Error fetching backup:', error);
      return reply.code(500).send({ error: 'Failed to fetch backup' });
    }
  }

  /**
   * Delete backup
   */
  static async deleteBackup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const backupId = parseInt(id);

      if (isNaN(backupId)) {
        return reply.code(400).send({ error: 'Invalid backup ID' });
      }

      await BackupService.deleteBackup(backupId);
      return reply.send({
        success: true,
        message: 'Backup deleted successfully'
      });
    } catch (error: any) {
      logger.error('Error deleting backup:', error);
      
      if (error.message === 'Backup not found') {
        return reply.code(404).send({ error: 'Backup not found' });
      }
      
      return reply.code(500).send({ error: 'Failed to delete backup' });
    }
  }

  /**
   * Restore backup
   */
  static async restoreBackup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const backupId = parseInt(id);

      if (isNaN(backupId)) {
        return reply.code(400).send({ error: 'Invalid backup ID' });
      }

      const result = await BackupService.restoreBackup(backupId);
      return reply.send({
        success: true,
        data: result
      });
    } catch (error: any) {
      logger.error('Error restoring backup:', error);
      
      if (error.message === 'Backup not found') {
        return reply.code(404).send({ error: 'Backup not found' });
      }
      
      if (error.message === 'Cannot restore incomplete backup') {
        return reply.code(400).send({ error: 'Cannot restore incomplete backup' });
      }
      
      return reply.code(500).send({ error: 'Failed to restore backup' });
    }
  }

  /**
   * Test network connection
   */
  static async testNetworkConnection(request: FastifyRequest, reply: FastifyReply) {
    try {
      const config = request.body as BackupConfig;

      if (!config.networkType || !config.host) {
        return reply.code(400).send({ error: 'Network type and host are required' });
      }

      const isConnected = await BackupService.testNetworkConnection(config);
      return reply.send({
        success: true,
        data: {
          connected: isConnected,
          message: isConnected ? 'Connection successful' : 'Connection failed'
        }
      });
    } catch (error) {
      logger.error('Error testing network connection:', error);
      return reply.send({
        success: true,
        data: {
          connected: false,
          message: 'Connection test failed'
        }
      });
    }
  }
}