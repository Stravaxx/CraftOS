import { FastifyInstance } from 'fastify';
import { PermissionController } from '../../controllers/user/permissionController';
import { PermissionService } from '../../services/user/permissionService';

export async function permissionRoutes(fastify: FastifyInstance) {
  // Initialize default permissions (admin only)
  fastify.post('/initialize', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('system.settings')
    ]
  }, PermissionController.initializePermissions);

  // Create new permission (admin only)
  fastify.post('/', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('system.settings')
    ]
  }, PermissionController.createPermission);

  // Get all permissions
  fastify.get('/', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.getAllPermissions);

  // Get permission categories
  fastify.get('/categories', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.getPermissionCategories);

  // Get permissions by category
  fastify.get('/category/:category', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.getPermissionsByCategory);

  // Get user permissions
  fastify.get('/user/:userId', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.getUserPermissions);

  // Check if user has specific permission
  fastify.get('/user/:userId/check/:permission', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.checkUserPermission);

  // Set user permission
  fastify.post('/user', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.setUserPermission);

  // Remove user permission override
  fastify.delete('/user/:userId/:permissionId', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, PermissionController.removeUserPermission);

  // Get current user's permissions
  fastify.get('/me', {
    preHandler: [fastify.authenticate]
  }, PermissionController.getMyPermissions);

  // Check current user's permission
  fastify.get('/me/check/:permission', {
    preHandler: [fastify.authenticate]
  }, PermissionController.checkMyPermission);
}