import { FastifyRequest, FastifyReply } from 'fastify';
import PluginService from '../services/plugins/pluginService';

const pluginService = new PluginService();

export interface PluginSearchQuery {
  query?: string;
  gameVersion?: string;
  loader?: string;
  source?: 'curseforge' | 'modrinth' | 'both';
  limit?: string;
}

export interface PluginDetailsParams {
  id: string;
  source: 'curseforge' | 'modrinth';
}

export interface PluginVersionsParams {
  id: string;
  source: 'curseforge' | 'modrinth';
}

export interface PluginVersionsQuery {
  gameVersion?: string;
  loader?: string;
}

export interface PluginDownloadParams {
  id: string;
  versionId: string;
  source: 'curseforge' | 'modrinth';
}

export interface PluginDownloadBody {
  serverId: number;
}

export const searchPlugins = async (
  request: FastifyRequest<{ Querystring: PluginSearchQuery }>,
  reply: FastifyReply
) => {
  try {
    const { query = '', gameVersion, loader, source = 'both', limit = '50' } = request.query;

    const results = await pluginService.searchPlugins({
      query,
      gameVersion,
      loader,
      source,
      limit: parseInt(limit)
    });

    reply.send({
      success: true,
      data: results,
      total: results.length
    });
  } catch (error) {
    console.error('Error searching plugins:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to search plugins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getPluginDetails = async (
  request: FastifyRequest<{ Params: PluginDetailsParams }>,
  reply: FastifyReply
) => {
  try {
    const { id, source } = request.params;

    const plugin = await pluginService.getPluginDetails(id, source);

    if (!plugin) {
      return reply.status(404).send({
        success: false,
        error: 'Plugin not found'
      });
    }

    reply.send({
      success: true,
      data: plugin
    });
  } catch (error) {
    console.error('Error getting plugin details:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get plugin details',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getPluginVersions = async (
  request: FastifyRequest<{ 
    Params: PluginVersionsParams;
    Querystring: PluginVersionsQuery;
  }>,
  reply: FastifyReply
) => {
  try {
    const { id, source } = request.params;
    const { gameVersion, loader } = request.query;

    const versions = await pluginService.getPluginVersions(id, source, gameVersion, loader);

    reply.send({
      success: true,
      data: versions,
      total: versions.length
    });
  } catch (error) {
    console.error('Error getting plugin versions:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get plugin versions',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const downloadPlugin = async (
  request: FastifyRequest<{
    Params: PluginDownloadParams;
    Body: PluginDownloadBody;
  }>,
  reply: FastifyReply
) => {
  try {
    const { id, versionId, source } = request.params;
    const { serverId } = request.body;

    if (!serverId) {
      return reply.status(400).send({
        success: false,
        error: 'Server ID is required'
      });
    }

    // Construct server path from server ID
    const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
    const serverPath = `${dataDir}/servers/${serverId}`;

    const filePath = await pluginService.downloadPlugin(id, versionId, source, serverPath);

    reply.send({
      success: true,
      message: 'Plugin downloaded successfully',
      data: {
        filePath,
        filename: filePath.split(/[/\\]/).pop()
      }
    });
  } catch (error) {
    console.error('Error downloading plugin:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to download plugin',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getPopularPlugins = async (
  request: FastifyRequest<{ Querystring: { gameVersion?: string; loader?: string } }>,
  reply: FastifyReply
) => {
  try {
    const { gameVersion, loader } = request.query;

    const plugins = await pluginService.getPopularPlugins(gameVersion, loader);

    reply.send({
      success: true,
      data: plugins,
      total: plugins.length
    });
  } catch (error) {
    console.error('Error getting popular plugins:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get popular plugins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getFeaturedPlugins = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const plugins = await pluginService.getFeaturedPlugins();

    reply.send({
      success: true,
      data: plugins,
      total: plugins.length
    });
  } catch (error) {
    console.error('Error getting featured plugins:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get featured plugins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};