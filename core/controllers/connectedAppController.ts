import { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ConnectedAppParams {
  id: string;
}

export interface CreateConnectedAppBody {
  provider: 'curseforge' | 'modrinth' | 'google' | 'microsoft' | 'github';
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
  scope?: string;
}

export interface UpdateConnectedAppBody {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  scope?: string;
}

export const getConnectedApps = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user.id;

    const connectedApps = await prisma.connectedApp.findMany({
      where: { userId },
      select: {
        id: true,
        provider: true,
        scope: true,
        createdAt: true,
        updatedAt: true,
        expiresAt: true
      }
    });

    reply.send({
      success: true,
      data: connectedApps
    });
  } catch (error) {
    console.error('Error getting connected apps:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get connected apps',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const createConnectedApp = async (
  request: FastifyRequest<{ Body: CreateConnectedAppBody }>,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user.id;
    const { provider, accessToken, refreshToken, expiresAt, scope } = request.body;

    // Check if app already exists for this user and provider
    const existingApp = await prisma.connectedApp.findUnique({
      where: {
        userId_provider: {
          userId,
          provider
        }
      }
    });

    if (existingApp) {
      return reply.status(400).send({
        success: false,
        error: 'Connected app already exists for this provider'
      });
    }

    const connectedApp = await prisma.connectedApp.create({
      data: {
        userId,
        provider,
        accessToken,
        refreshToken,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        scope
      },
      select: {
        id: true,
        provider: true,
        scope: true,
        createdAt: true,
        updatedAt: true,
        expiresAt: true
      }
    });

    reply.send({
      success: true,
      data: connectedApp
    });
  } catch (error) {
    console.error('Error creating connected app:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to create connected app',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const updateConnectedApp = async (
  request: FastifyRequest<{
    Params: ConnectedAppParams;
    Body: UpdateConnectedAppBody;
  }>,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user.id;
    const { id } = request.params;
    const { accessToken, refreshToken, expiresAt, scope } = request.body;

    const connectedApp = await prisma.connectedApp.findFirst({
      where: {
        id: parseInt(id),
        userId
      }
    });

    if (!connectedApp) {
      return reply.status(404).send({
        success: false,
        error: 'Connected app not found'
      });
    }

    const updatedApp = await prisma.connectedApp.update({
      where: { id: parseInt(id) },
      data: {
        accessToken: accessToken || connectedApp.accessToken,
        refreshToken: refreshToken !== undefined ? refreshToken : connectedApp.refreshToken,
        expiresAt: expiresAt ? new Date(expiresAt) : connectedApp.expiresAt,
        scope: scope || connectedApp.scope
      },
      select: {
        id: true,
        provider: true,
        scope: true,
        createdAt: true,
        updatedAt: true,
        expiresAt: true
      }
    });

    reply.send({
      success: true,
      data: updatedApp
    });
  } catch (error) {
    console.error('Error updating connected app:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to update connected app',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const deleteConnectedApp = async (
  request: FastifyRequest<{ Params: ConnectedAppParams }>,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user.id;
    const { id } = request.params;

    const connectedApp = await prisma.connectedApp.findFirst({
      where: {
        id: parseInt(id),
        userId
      }
    });

    if (!connectedApp) {
      return reply.status(404).send({
        success: false,
        error: 'Connected app not found'
      });
    }

    await prisma.connectedApp.delete({
      where: { id: parseInt(id) }
    });

    reply.send({
      success: true,
      message: 'Connected app deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting connected app:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to delete connected app',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};