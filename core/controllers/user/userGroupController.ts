import { FastifyRequest, FastifyReply } from 'fastify';
import { UserGroupService, CreateUserGroupData, UpdateUserGroupData } from '../../services/user/userGroupService';
import { logger } from '../../utils/logger';

export class UserGroupController {
  /**
   * Create a new user group
   */
  static async createGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = request.body as CreateUserGroupData;
      
      if (!data.name) {
        return reply.code(400).send({ error: 'Group name is required' });
      }

      const group = await UserGroupService.createGroup(data);
      return reply.code(201).send({
        success: true,
        data: group
      });
    } catch (error: any) {
      logger.error('Error creating user group:', error);
      
      if (error.code === 'P2002') {
        return reply.code(409).send({ error: 'Group name already exists' });
      }
      
      return reply.code(500).send({ error: 'Failed to create user group' });
    }
  }

  /**
   * Get all user groups
   */
  static async getAllGroups(request: FastifyRequest, reply: FastifyReply) {
    try {
      const groups = await UserGroupService.getAllGroups();
      return reply.send({
        success: true,
        data: groups
      });
    } catch (error) {
      logger.error('Error fetching user groups:', error);
      return reply.code(500).send({ error: 'Failed to fetch user groups' });
    }
  }

  /**
   * Get user group by ID
   */
  static async getGroupById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const groupId = parseInt(id);

      if (isNaN(groupId)) {
        return reply.code(400).send({ error: 'Invalid group ID' });
      }

      const group = await UserGroupService.getGroupById(groupId);
      
      if (!group) {
        return reply.code(404).send({ error: 'Group not found' });
      }

      return reply.send({
        success: true,
        data: group
      });
    } catch (error) {
      logger.error('Error fetching user group:', error);
      return reply.code(500).send({ error: 'Failed to fetch user group' });
    }
  }

  /**
   * Update user group
   */
  static async updateGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const data = request.body as UpdateUserGroupData;
      const groupId = parseInt(id);

      if (isNaN(groupId)) {
        return reply.code(400).send({ error: 'Invalid group ID' });
      }

      const group = await UserGroupService.updateGroup(groupId, data);
      return reply.send({
        success: true,
        data: group
      });
    } catch (error: any) {
      logger.error('Error updating user group:', error);
      
      if (error.code === 'P2002') {
        return reply.code(409).send({ error: 'Group name already exists' });
      }
      
      if (error.code === 'P2025') {
        return reply.code(404).send({ error: 'Group not found' });
      }
      
      return reply.code(500).send({ error: 'Failed to update user group' });
    }
  }

  /**
   * Delete user group
   */
  static async deleteGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const groupId = parseInt(id);

      if (isNaN(groupId)) {
        return reply.code(400).send({ error: 'Invalid group ID' });
      }

      await UserGroupService.deleteGroup(groupId);
      return reply.send({
        success: true,
        message: 'Group deleted successfully'
      });
    } catch (error: any) {
      logger.error('Error deleting user group:', error);
      
      if (error.code === 'P2025') {
        return reply.code(404).send({ error: 'Group not found' });
      }
      
      return reply.code(500).send({ error: 'Failed to delete user group' });
    }
  }

  /**
   * Add users to group
   */
  static async addUsersToGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { userIds } = request.body as { userIds: number[] };
      const groupId = parseInt(id);

      if (isNaN(groupId)) {
        return reply.code(400).send({ error: 'Invalid group ID' });
      }

      if (!Array.isArray(userIds) || userIds.length === 0) {
        return reply.code(400).send({ error: 'User IDs array is required' });
      }

      await UserGroupService.addUsersToGroup(groupId, userIds);
      return reply.send({
        success: true,
        message: `Added ${userIds.length} users to group`
      });
    } catch (error) {
      logger.error('Error adding users to group:', error);
      return reply.code(500).send({ error: 'Failed to add users to group' });
    }
  }

  /**
   * Remove users from group
   */
  static async removeUsersFromGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userIds } = request.body as { userIds: number[] };

      if (!Array.isArray(userIds) || userIds.length === 0) {
        return reply.code(400).send({ error: 'User IDs array is required' });
      }

      await UserGroupService.removeUsersFromGroup(userIds);
      return reply.send({
        success: true,
        message: `Removed ${userIds.length} users from their groups`
      });
    } catch (error) {
      logger.error('Error removing users from group:', error);
      return reply.code(500).send({ error: 'Failed to remove users from group' });
    }
  }

  /**
   * Get users without group
   */
  static async getUsersWithoutGroup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const users = await UserGroupService.getUsersWithoutGroup();
      return reply.send({
        success: true,
        data: users
      });
    } catch (error) {
      logger.error('Error fetching users without group:', error);
      return reply.code(500).send({ error: 'Failed to fetch users without group' });
    }
  }

  /**
   * Set group permissions
   */
  static async setGroupPermissions(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { permissionIds } = request.body as { permissionIds: number[] };
      const groupId = parseInt(id);

      if (isNaN(groupId)) {
        return reply.code(400).send({ error: 'Invalid group ID' });
      }

      if (!Array.isArray(permissionIds)) {
        return reply.code(400).send({ error: 'Permission IDs array is required' });
      }

      await UserGroupService.setGroupPermissions(groupId, permissionIds);
      return reply.send({
        success: true,
        message: 'Group permissions updated successfully'
      });
    } catch (error) {
      logger.error('Error setting group permissions:', error);
      return reply.code(500).send({ error: 'Failed to set group permissions' });
    }
  }
}