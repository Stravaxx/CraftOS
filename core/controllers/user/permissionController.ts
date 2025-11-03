import { FastifyRequest, FastifyReply } from 'fastify';
import { PermissionService, CreatePermissionData, UserPermissionData } from '../../services/user/permissionService';
import { logger } from '../../utils/logger';

export class PermissionController {
  /**
   * Initialize default permissions
   */
  static async initializePermissions(request: FastifyRequest, reply: FastifyReply) {
    try {
      await PermissionService.initializeDefaultPermissions();
      return reply.send({
        success: true,
        message: 'Default permissions initialized successfully'
      });
    } catch (error) {
      logger.error('Error initializing permissions:', error);
      return reply.code(500).send({ error: 'Failed to initialize permissions' });
    }
  }

  /**
   * Create a new permission
   */
  static async createPermission(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = request.body as CreatePermissionData;
      
      if (!data.name || !data.category) {
        return reply.code(400).send({ error: 'Permission name and category are required' });
      }

      const permission = await PermissionService.createPermission(data);
      return reply.code(201).send({
        success: true,
        data: permission
      });
    } catch (error: any) {
      logger.error('Error creating permission:', error);
      
      if (error.code === 'P2002') {
        return reply.code(409).send({ error: 'Permission name already exists' });
      }
      
      return reply.code(500).send({ error: 'Failed to create permission' });
    }
  }

  /**
   * Get all permissions
   */
  static async getAllPermissions(request: FastifyRequest, reply: FastifyReply) {
    try {
      const permissions = await PermissionService.getAllPermissions();
      return reply.send({
        success: true,
        data: permissions
      });
    } catch (error) {
      logger.error('Error fetching permissions:', error);
      return reply.code(500).send({ error: 'Failed to fetch permissions' });
    }
  }

  /**
   * Get permissions by category
   */
  static async getPermissionsByCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { category } = request.params as { category: string };
      const permissions = await PermissionService.getPermissionsByCategory(category);
      return reply.send({
        success: true,
        data: permissions
      });
    } catch (error) {
      logger.error('Error fetching permissions by category:', error);
      return reply.code(500).send({ error: 'Failed to fetch permissions' });
    }
  }

  /**
   * Get permission categories
   */
  static async getPermissionCategories(request: FastifyRequest, reply: FastifyReply) {
    try {
      const categories = await PermissionService.getPermissionCategories();
      return reply.send({
        success: true,
        data: categories
      });
    } catch (error) {
      logger.error('Error fetching permission categories:', error);
      return reply.code(500).send({ error: 'Failed to fetch permission categories' });
    }
  }

  /**
   * Get user permissions
   */
  static async getUserPermissions(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as { userId: string };
      const userIdNum = parseInt(userId);

      if (isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const permissions = await PermissionService.getUserPermissions(userIdNum);
      return reply.send({
        success: true,
        data: permissions
      });
    } catch (error: any) {
      logger.error('Error fetching user permissions:', error);
      
      if (error.message === 'User not found') {
        return reply.code(404).send({ error: 'User not found' });
      }
      
      return reply.code(500).send({ error: 'Failed to fetch user permissions' });
    }
  }

  /**
   * Check if user has permission
   */
  static async checkUserPermission(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId, permission } = request.params as { userId: string; permission: string };
      const userIdNum = parseInt(userId);

      if (isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const hasPermission = await PermissionService.hasPermission(userIdNum, permission);
      return reply.send({
        success: true,
        data: {
          userId: userIdNum,
          permission,
          granted: hasPermission
        }
      });
    } catch (error) {
      logger.error('Error checking user permission:', error);
      return reply.code(500).send({ error: 'Failed to check user permission' });
    }
  }

  /**
   * Set user permission
   */
  static async setUserPermission(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = request.body as UserPermissionData;
      
      if (!data.userId || !data.permissionId || data.granted === undefined) {
        return reply.code(400).send({ error: 'User ID, permission ID, and granted status are required' });
      }

      const permission = await PermissionService.setUserPermission(data);
      return reply.send({
        success: true,
        data: permission
      });
    } catch (error) {
      logger.error('Error setting user permission:', error);
      return reply.code(500).send({ error: 'Failed to set user permission' });
    }
  }

  /**
   * Remove user permission override
   */
  static async removeUserPermission(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId, permissionId } = request.params as { userId: string; permissionId: string };
      const userIdNum = parseInt(userId);
      const permissionIdNum = parseInt(permissionId);

      if (isNaN(userIdNum) || isNaN(permissionIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID or permission ID' });
      }

      await PermissionService.removeUserPermission(userIdNum, permissionIdNum);
      return reply.send({
        success: true,
        message: 'User permission override removed successfully'
      });
    } catch (error: any) {
      logger.error('Error removing user permission:', error);
      
      if (error.code === 'P2025') {
        return reply.code(404).send({ error: 'Permission override not found' });
      }
      
      return reply.code(500).send({ error: 'Failed to remove user permission' });
    }
  }

  /**
   * Get current user's permissions
   */
  static async getMyPermissions(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).user?.id;
      
      if (!userId) {
        return reply.code(401).send({ error: 'Authentication required' });
      }

      const permissions = await PermissionService.getUserPermissions(userId);
      return reply.send({
        success: true,
        data: permissions
      });
    } catch (error) {
      logger.error('Error fetching current user permissions:', error);
      return reply.code(500).send({ error: 'Failed to fetch permissions' });
    }
  }

  /**
   * Check current user's permission
   */
  static async checkMyPermission(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { permission } = request.params as { permission: string };
      const userId = (request as any).user?.id;
      
      if (!userId) {
        return reply.code(401).send({ error: 'Authentication required' });
      }

      const hasPermission = await PermissionService.hasPermission(userId, permission);
      return reply.send({
        success: true,
        data: {
          permission,
          granted: hasPermission
        }
      });
    } catch (error) {
      logger.error('Error checking current user permission:', error);
      return reply.code(500).send({ error: 'Failed to check permission' });
    }
  }
}