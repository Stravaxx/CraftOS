import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';

const prisma = new PrismaClient();

export interface CreatePermissionData {
  name: string;
  description?: string;
  category: string;
}

export interface UserPermissionData {
  userId: number;
  permissionId: number;
  granted: boolean;
}

export class PermissionService {
  /**
   * Initialize default permissions
   */
  static async initializeDefaultPermissions() {
    const defaultPermissions = [
      // Server permissions
      { name: 'server.create', description: 'Create new servers', category: 'server' },
      { name: 'server.delete', description: 'Delete servers', category: 'server' },
      { name: 'server.start', description: 'Start servers', category: 'server' },
      { name: 'server.stop', description: 'Stop servers', category: 'server' },
      { name: 'server.restart', description: 'Restart servers', category: 'server' },
      { name: 'server.configure', description: 'Configure server settings', category: 'server' },
      { name: 'server.files', description: 'Access server files', category: 'server' },
      { name: 'server.console', description: 'Access server console', category: 'server' },
      { name: 'server.whitelist', description: 'Manage server whitelist', category: 'server' },
      { name: 'server.blacklist', description: 'Manage server blacklist', category: 'server' },
      
      // Plugin permissions
      { name: 'plugin.install', description: 'Install plugins', category: 'plugin' },
      { name: 'plugin.remove', description: 'Remove plugins', category: 'plugin' },
      { name: 'plugin.configure', description: 'Configure plugins', category: 'plugin' },
      { name: 'plugin.search', description: 'Search for plugins', category: 'plugin' },
      
      // Backup permissions
      { name: 'backup.create', description: 'Create backups', category: 'backup' },
      { name: 'backup.restore', description: 'Restore backups', category: 'backup' },
      { name: 'backup.delete', description: 'Delete backups', category: 'backup' },
      { name: 'backup.configure', description: 'Configure backup settings', category: 'backup' },
      
      // User management permissions
      { name: 'user.create', description: 'Create users', category: 'user' },
      { name: 'user.delete', description: 'Delete users', category: 'user' },
      { name: 'user.edit', description: 'Edit user details', category: 'user' },
      { name: 'user.permissions', description: 'Manage user permissions', category: 'user' },
      { name: 'user.groups', description: 'Manage user groups', category: 'user' },
      
      // Node permissions
      { name: 'node.create', description: 'Add new nodes', category: 'node' },
      { name: 'node.delete', description: 'Remove nodes', category: 'node' },
      { name: 'node.configure', description: 'Configure nodes', category: 'node' },
      { name: 'node.monitor', description: 'Monitor node status', category: 'node' },
      
      // System permissions
      { name: 'system.settings', description: 'Modify system settings', category: 'system' },
      { name: 'system.logs', description: 'View system logs', category: 'system' },
      { name: 'system.maintenance', description: 'Perform system maintenance', category: 'system' },
      
      // API permissions
      { name: 'api.keys', description: 'Manage API keys', category: 'api' },
      { name: 'api.access', description: 'Access API endpoints', category: 'api' }
    ];

    try {
      for (const permission of defaultPermissions) {
        await prisma.permission.upsert({
          where: { name: permission.name },
          update: {},
          create: permission
        });
      }
      logger.info('Default permissions initialized');
    } catch (error) {
      logger.error('Error initializing default permissions:', error);
      throw error;
    }
  }

  /**
   * Create a new permission
   */
  static async createPermission(data: CreatePermissionData) {
    try {
      const permission = await prisma.permission.create({
        data
      });
      logger.info(`Permission created: ${permission.name}`);
      return permission;
    } catch (error) {
      logger.error('Error creating permission:', error);
      throw error;
    }
  }

  /**
   * Get all permissions
   */
  static async getAllPermissions() {
    try {
      return await prisma.permission.findMany({
        orderBy: [
          { category: 'asc' },
          { name: 'asc' }
        ]
      });
    } catch (error) {
      logger.error('Error fetching permissions:', error);
      throw error;
    }
  }

  /**
   * Get permissions by category
   */
  static async getPermissionsByCategory(category: string) {
    try {
      return await prisma.permission.findMany({
        where: { category },
        orderBy: { name: 'asc' }
      });
    } catch (error) {
      logger.error(`Error fetching permissions for category ${category}:`, error);
      throw error;
    }
  }

  /**
   * Get user permissions (including group permissions)
   */
  static async getUserPermissions(userId: number) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          userPermissions: {
            include: {
              permission: true
            }
          },
          group: {
            include: {
              permissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const permissions = new Map<string, boolean>();

      // Add group permissions first
      if (user.group) {
        user.group.permissions.forEach(gp => {
          permissions.set(gp.permission.name, gp.granted);
        });
      }

      // Override with user-specific permissions
      user.userPermissions.forEach(up => {
        permissions.set(up.permission.name, up.granted);
      });

      return Array.from(permissions.entries()).map(([name, granted]) => ({
        name,
        granted
      }));
    } catch (error) {
      logger.error(`Error fetching user permissions for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Check if user has specific permission
   */
  static async hasPermission(userId: number, permissionName: string): Promise<boolean> {
    try {
      const permissions = await this.getUserPermissions(userId);
      const permission = permissions.find(p => p.name === permissionName);
      return permission ? permission.granted : false;
    } catch (error) {
      logger.error(`Error checking permission ${permissionName} for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Set user permission
   */
  static async setUserPermission(data: UserPermissionData) {
    try {
      const permission = await prisma.userPermission.upsert({
        where: {
          userId_permissionId: {
            userId: data.userId,
            permissionId: data.permissionId
          }
        },
        update: {
          granted: data.granted
        },
        create: data,
        include: {
          permission: true,
          user: {
            select: {
              username: true
            }
          }
        }
      });

      logger.info(`User permission ${data.granted ? 'granted' : 'revoked'}: ${permission.permission.name} for ${permission.user.username}`);
      return permission;
    } catch (error) {
      logger.error('Error setting user permission:', error);
      throw error;
    }
  }

  /**
   * Remove user permission (revert to group permission)
   */
  static async removeUserPermission(userId: number, permissionId: number) {
    try {
      await prisma.userPermission.delete({
        where: {
          userId_permissionId: {
            userId,
            permissionId
          }
        }
      });

      logger.info(`User permission override removed for user ${userId}, permission ${permissionId}`);
      return { success: true };
    } catch (error) {
      logger.error('Error removing user permission:', error);
      throw error;
    }
  }

  /**
   * Get permission categories
   */
  static async getPermissionCategories() {
    try {
      const categories = await prisma.permission.findMany({
        select: {
          category: true
        },
        distinct: ['category']
      });

      return categories.map(c => c.category).sort();
    } catch (error) {
      logger.error('Error fetching permission categories:', error);
      throw error;
    }
  }

  /**
   * Middleware to check permissions
   */
  static checkPermission(permissionName: string) {
    return async (request: any, reply: any) => {
      try {
        const userId = request.user?.id;
        if (!userId) {
          return reply.code(401).send({ error: 'Authentication required' });
        }

        const hasPermission = await this.hasPermission(userId, permissionName);
        if (!hasPermission) {
          return reply.code(403).send({ 
            error: 'Insufficient permissions',
            required: permissionName
          });
        }
      } catch (error) {
        logger.error('Permission check error:', error);
        return reply.code(500).send({ error: 'Permission check failed' });
      }
    };
  }
}