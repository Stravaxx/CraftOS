import { FastifyInstance } from 'fastify';
import settingsController from '../controllers/settingsController';
import { authenticateToken } from '../middlewares/authMiddleware';
import { checkPermission } from '../middlewares/permissionMiddleware';

async function settingsRoutes(fastify: FastifyInstance) {
  // All settings routes require authentication
  fastify.addHook('preHandler', authenticateToken);

  // Password Policy Routes (Admin only)
  fastify.get('/password-policy', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.getPasswordPolicy);

  fastify.put('/password-policy', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.setPasswordPolicy);

  // Social Login Settings (Admin only)
  fastify.get('/social-login', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.getSocialLoginSettings);

  fastify.put('/social-login', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.setSocialLoginSettings);

  // UI Settings (Admin only for global settings)
  fastify.get('/ui', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.getUISettings);

  fastify.put('/ui', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.setUISettings);

  // Language Settings (Available to all authenticated users)
  fastify.get('/languages', settingsController.getLanguages);
  fastify.put('/language', settingsController.setLanguage);
  fastify.get('/translations', settingsController.getTranslations);

  // General Settings (Admin only)
  fastify.get('/all', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.getAllSettings);

  fastify.get('/category/:category', {
    preHandler: [checkPermission('system.settings')]
  }, settingsController.getSettingsByCategory);

  // Password Validation (Available to all authenticated users)
  fastify.post('/validate-password', settingsController.validatePassword);
}

export default settingsRoutes;