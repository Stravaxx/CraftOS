import { FastifyInstance } from 'fastify';
import wallpaperController from '../controllers/wallpaperController';
import { authenticateToken } from '../middlewares/authMiddleware';

async function wallpaperRoutes(fastify: FastifyInstance) {
  // File upload route (requires authentication)
  fastify.post('/upload', {
    preHandler: [authenticateToken]
  }, wallpaperController.uploadWallpaper);

  // Serve wallpaper files (public access)
  fastify.get('/:filename', wallpaperController.getWallpaper);

  // User wallpaper settings routes (requires authentication)
  fastify.get('/settings/:userId', {
    preHandler: [authenticateToken]
  }, wallpaperController.getUserWallpaperSettings);

  fastify.put('/settings/:userId', {
    preHandler: [authenticateToken]
  }, wallpaperController.setUserWallpaperSettings);

  fastify.delete('/settings/:userId', {
    preHandler: [authenticateToken]
  }, wallpaperController.deleteUserWallpaperSettings);
}

export default wallpaperRoutes;