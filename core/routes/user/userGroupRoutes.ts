import { FastifyInstance } from 'fastify';
import { UserGroupController } from '../../controllers/user/userGroupController';
import { PermissionService } from '../../services/user/permissionService';

export async function userGroupRoutes(fastify: FastifyInstance) {
  // Create user group
  fastify.post('/', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.createGroup);

  // Get all user groups
  fastify.get('/', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.getAllGroups);

  // Get user group by ID
  fastify.get('/:id', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.getGroupById);

  // Update user group
  fastify.put('/:id', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.updateGroup);

  // Delete user group
  fastify.delete('/:id', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.deleteGroup);

  // Add users to group
  fastify.post('/:id/users', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.addUsersToGroup);

  // Remove users from group
  fastify.delete('/users', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.removeUsersFromGroup);

  // Get users without group
  fastify.get('/users/unassigned', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.groups')
    ]
  }, UserGroupController.getUsersWithoutGroup);

  // Set group permissions
  fastify.put('/:id/permissions', {
    preHandler: [
      fastify.authenticate,
      PermissionService.checkPermission('user.permissions')
    ]
  }, UserGroupController.setGroupPermissions);
}