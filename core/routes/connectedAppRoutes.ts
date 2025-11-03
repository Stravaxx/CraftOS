import { FastifyInstance } from 'fastify';
import {
  getConnectedApps,
  createConnectedApp,
  updateConnectedApp,
  deleteConnectedApp
} from '../controllers/connectedAppController';

export default async function connectedAppRoutes(fastify: FastifyInstance) {
  // Get all connected apps for the current user
  fastify.get('/', getConnectedApps);

  // Create a new connected app
  fastify.post('/', createConnectedApp);

  // Update a connected app
  fastify.put('/:id', updateConnectedApp);

  // Delete a connected app
  fastify.delete('/:id', deleteConnectedApp);
}