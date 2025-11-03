import { FastifyRequest, FastifyReply } from 'fastify';
import settingsService from '../services/settingsService';
import i18nService from '../services/i18nService';

interface PasswordPolicyRequest {
  Body: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
  };
}

interface SocialLoginRequest {
  Body: {
    enableGoogle: boolean;
    enableMicrosoft: boolean;
    enableGithub: boolean;
    googleClientId?: string;
    googleClientSecret?: string;
    microsoftClientId?: string;
    microsoftClientSecret?: string;
    githubClientId?: string;
    githubClientSecret?: string;
  };
}

interface UISettingsRequest {
  Body: {
    defaultTheme: 'light' | 'dark';
    defaultLanguage: string;
    allowCustomWallpapers: boolean;
    defaultWallpaperType: 'color' | 'image';
    defaultWallpaperBlur: number;
    enableWallpaperEffects: boolean;
    enableWallpaperAnimations: boolean;
  };
}

interface LanguageRequest {
  Body: {
    language: string;
  };
}

class SettingsController {
  // Password Policy
  async getPasswordPolicy(request: FastifyRequest, reply: FastifyReply) {
    try {
      const policy = await settingsService.getPasswordPolicy();
      reply.send({ success: true, data: policy });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get password policy',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async setPasswordPolicy(request: FastifyRequest<PasswordPolicyRequest>, reply: FastifyReply) {
    try {
      const policy = request.body;
      
      // Validate policy
      if (policy.minLength < 1 || policy.minLength > 128) {
        return reply.status(400).send({
          success: false,
          message: 'Password minimum length must be between 1 and 128 characters'
        });
      }

      await settingsService.setPasswordPolicy(policy);
      reply.send({ success: true, message: 'Password policy updated successfully' });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to update password policy',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Social Login Settings
  async getSocialLoginSettings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const settings = await settingsService.getSocialLoginSettings();
      // Don't expose client secrets in response
      const safeSettings = {
        ...settings,
        googleClientSecret: settings.googleClientSecret ? '***' : undefined,
        microsoftClientSecret: settings.microsoftClientSecret ? '***' : undefined,
        githubClientSecret: settings.githubClientSecret ? '***' : undefined
      };
      reply.send({ success: true, data: safeSettings });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get social login settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async setSocialLoginSettings(request: FastifyRequest<SocialLoginRequest>, reply: FastifyReply) {
    try {
      const settings = request.body;
      await settingsService.setSocialLoginSettings(settings);
      reply.send({ success: true, message: 'Social login settings updated successfully' });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to update social login settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // UI Settings
  async getUISettings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const settings = await settingsService.getUISettings();
      reply.send({ success: true, data: settings });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get UI settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async setUISettings(request: FastifyRequest<UISettingsRequest>, reply: FastifyReply) {
    try {
      const settings = request.body;
      
      // Validate settings
      if (!['light', 'dark'].includes(settings.defaultTheme)) {
        return reply.status(400).send({
          success: false,
          message: 'Invalid theme. Must be "light" or "dark"'
        });
      }

      if (!['color', 'image'].includes(settings.defaultWallpaperType)) {
        return reply.status(400).send({
          success: false,
          message: 'Invalid wallpaper type. Must be "color" or "image"'
        });
      }

      if (settings.defaultWallpaperBlur < 0 || settings.defaultWallpaperBlur > 100) {
        return reply.status(400).send({
          success: false,
          message: 'Wallpaper blur must be between 0 and 100'
        });
      }

      await settingsService.setUISettings(settings);
      reply.send({ success: true, message: 'UI settings updated successfully' });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to update UI settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Language Settings
  async getLanguages(request: FastifyRequest, reply: FastifyReply) {
    try {
      const languages = i18nService.getAvailableLanguages();
      const currentLanguage = i18nService.getLanguage();
      
      reply.send({ 
        success: true, 
        data: {
          available: languages,
          current: currentLanguage
        }
      });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get languages',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async setLanguage(request: FastifyRequest<LanguageRequest>, reply: FastifyReply) {
    try {
      const { language } = request.body;
      
      const availableLanguages = i18nService.getAvailableLanguages();
      if (!availableLanguages.includes(language)) {
        return reply.status(400).send({
          success: false,
          message: `Invalid language. Available languages: ${availableLanguages.join(', ')}`
        });
      }

      i18nService.setLanguage(language);
      reply.send({ success: true, message: 'Language updated successfully' });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to set language',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getTranslations(request: FastifyRequest<{ Querystring: { lang?: string } }>, reply: FastifyReply) {
    try {
      const language = request.query.lang || i18nService.getLanguage();
      const translations = i18nService.getTranslations(language);
      
      if (!translations) {
        return reply.status(404).send({
          success: false,
          message: 'Translations not found for the specified language'
        });
      }

      reply.send({ success: true, data: translations });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get translations',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // General Settings
  async getAllSettings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const settings = await settingsService.getAllSettings();
      reply.send({ success: true, data: settings });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getSettingsByCategory(request: FastifyRequest<{ Params: { category: string } }>, reply: FastifyReply) {
    try {
      const { category } = request.params;
      const settings = await settingsService.getSettingsByCategory(category);
      reply.send({ success: true, data: settings });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to get settings by category',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async validatePassword(request: FastifyRequest<{ Body: { password: string } }>, reply: FastifyReply) {
    try {
      const { password } = request.body;
      const policy = await settingsService.getPasswordPolicy();
      const validation = settingsService.validatePassword(password, policy);
      
      reply.send({ 
        success: true, 
        data: validation
      });
    } catch (error) {
      reply.status(500).send({ 
        success: false, 
        message: 'Failed to validate password',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default new SettingsController();