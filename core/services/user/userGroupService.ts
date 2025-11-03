import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';

const prisma = new PrismaClient();

export interface CreateUserGroupData {
  name: string;
  description?: string;
  color?: string;
  permissions?: number[]; // Permission IDs
}

export interface UpdateUserGroupData {
  name?: string;
  description?: string;
  color?: string;
  permissions?: number[]; // Permission IDs
}

export class UserGroupService {
  /**
   * Create a new user group
   */
  static async createGroup(data: CreateUserGroupData) {
    try {
      const group = await prisma.userGroup.create({
        data: {
          name: data.name,
          description: data.description,
          color: data.color,
        },
        include: {
          permissions: {
            include: {
              permission: true
            }
          },
          users: true
        }
      });

      // Add permissions if provided
      if (data.permissions && data.permissions.length > 0) {
        await this.setGroupPermissions(group.id, data.permissions);
      }

      logger.info(`User group created: ${group.name} (ID: ${group.id})`);
      return await this.getGroupById(group.id);
    } catch (error) {
      logger.error('Error creating user group:', error);
      throw error;
    }
  }

  /**
   * Get all user groups
   */
  static async getAllGroups() {
    try {
      return await prisma.userGroup.findMany({
        include: {
          permissions: {
            include: {
              permission: true
            }
          },
          users: {
            select: {
              id: true,
              username: true,
              email: true
            }
          },
          _count: {
            select: {
              users: true
            }
          }
        },
        orderBy: {
          name: 'asc'
        }
      });
    } catch (error) {
      logger.error('Error fetching user groups:', error);
      throw error;
    }
  }

  /**
   * Get user group by ID
   */
  static async getGroupById(id: number) {
    try {
      return await prisma.userGroup.findUnique({
        where: { id },
        include: {
          permissions: {
            include: {
              permission: true
            }
          },
          users: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          }
        }
      });
    } catch (error) {
      logger.error(`Error fetching user group ${id}:`, error);
      throw error;
    }
  }

  /**
   * Update user group
   */
  static async updateGroup(id: number, data: UpdateUserGroupData) {
    try {
      const group = await prisma.userGroup.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          color: data.color,
        }
      });

      // Update permissions if provided
      if (data.permissions !== undefined) {
        await this.setGroupPermissions(id, data.permissions);
      }

      logger.info(`User group updated: ${group.name} (ID: ${id})`);
      return await this.getGroupById(id);
    } catch (error) {
      logger.error(`Error updating user group ${id}:`, error);
      throw error;
    }
  }

  /**
   * Delete user group
   */
  static async deleteGroup(id: number) {
    try {
      // Remove users from group first
      await prisma.user.updateMany({
        where: { groupId: id },
        data: { groupId: null }
      });

      await prisma.userGroup.delete({
        where: { id }
      });

      logger.info(`User group deleted: ID ${id}`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting user group ${id}:`, error);
      throw error;
    }
  }

  /**
   * Set group permissions (replaces existing permissions)
   */
  static async setGroupPermissions(groupId: number, permissionIds: number[]) {
    try {
      // Remove existing permissions
      await prisma.groupPermission.deleteMany({
        where: { groupId }
      });

      // Add new permissions
      if (permissionIds.length > 0) {
        await prisma.groupPermission.createMany({
          data: permissionIds.map(permissionId => ({
            groupId,
            permissionId,
            granted: true
          }))
        });
      }

      logger.info(`Group permissions updated for group ${groupId}`);
    } catch (error) {
      logger.error(`Error setting group permissions for group ${groupId}:`, error);
      throw error;
    }
  }

  /**
   * Add users to group
   */
  static async addUsersToGroup(groupId: number, userIds: number[]) {
    try {
      await prisma.user.updateMany({
        where: {
          id: { in: userIds }
        },
        data: {
          groupId
        }
      });

      logger.info(`Added ${userIds.length} users to group ${groupId}`);
      return { success: true };
    } catch (error) {
      logger.error(`Error adding users to group ${groupId}:`, error);
      throw error;
    }
  }

  /**
   * Remove users from group
   */
  static async removeUsersFromGroup(userIds: number[]) {
    try {
      await prisma.user.updateMany({
        where: {
          id: { in: userIds }
        },
        data: {
          groupId: null
        }
      });

      logger.info(`Removed ${userIds.length} users from their groups`);
      return { success: true };
    } catch (error) {
      logger.error('Error removing users from group:', error);
      throw error;
    }
  }

  /**
   * Get users not in any group
   */
  static async getUsersWithoutGroup() {
    try {
      return await prisma.user.findMany({
        where: {
          groupId: null
        },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          createdAt: true
        },
        orderBy: {
          username: 'asc'
        }
      });
    } catch (error) {
      logger.error('Error fetching users without group:', error);
      throw error;
    }
  }
}