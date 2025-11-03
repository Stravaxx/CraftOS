import { FastifyInstance } from 'fastify';
import { BackupController } from '../../controllers/backup/backupController';
import { PermissionService } from '../../services/user/permissionService';

export async function backupRoutes(fastify: FastifyInstance) {
  // Create backup
  fastify.post('/', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.create')
    ]
  }, BackupController.createBackup);

  // Get server backups
  fastify.get('/server/:serverId', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.create')
    ]
  }, BackupController.getServerBackups);

  // Get backup by ID
  fastify.get('/:id', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.create')
    ]
  }, BackupController.getBackupById);

  // Delete backup
  fastify.delete('/:id', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.delete')
    ]
  }, BackupController.deleteBackup);

  // Restore backup
  fastify.post('/:id/restore', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.restore')
    ]
  }, BackupController.restoreBackup);

  // Test network connection
  fastify.post('/test-connection', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('backup.configure')
    ]
  }, BackupController.testNetworkConnection);
}