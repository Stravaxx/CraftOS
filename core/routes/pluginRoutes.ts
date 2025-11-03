import { FastifyInstance } from 'fastify';
import {
  searchPlugins,
  getPluginDetails,
  getPluginVersions,
  downloadPlugin,
  getPopularPlugins,
  getFeaturedPlugins
} from '../controllers/pluginController';

export default async function pluginRoutes(fastify: FastifyInstance) {
  // Search plugins from CurseForge and/or Modrinth
  fastify.get('/search', searchPlugins);

  // Get popular plugins
  fastify.get('/popular', getPopularPlugins);

  // Get featured plugins
  fastify.get('/featured', getFeaturedPlugins);

  // Get plugin details
  fastify.get('/:source/:id', getPluginDetails);

  // Get plugin versions
  fastify.get('/:source/:id/versions', getPluginVersions);

  // Download plugin
  fastify.post('/:source/:id/versions/:versionId/download', downloadPlugin);
}