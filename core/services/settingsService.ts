import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

interface SocialLoginSettings {
  enableGoogle: boolean;
  enableMicrosoft: boolean;
  enableGithub: boolean;
  googleClientId?: string;
  googleClientSecret?: string;
  microsoftClientId?: string;
  microsoftClientSecret?: string;
  githubClientId?: string;
  githubClientSecret?: string;
}

interface UISettings {
  defaultTheme: 'light' | 'dark';
  defaultLanguage: string;
  allowCustomWallpapers: boolean;
  defaultWallpaperType: 'color' | 'image';
  defaultWallpaperBlur: number;
  enableWallpaperEffects: boolean;
  enableWallpaperAnimations: boolean;
}

class SettingsService {
  async getPasswordPolicy(): Promise<PasswordPolicy> {
    const setting = await prisma.appSettings.findUnique({
      where: { key: 'password_policy' }
    });

    if (setting) {
      return JSON.parse(setting.value);
    }

    // Default password policy
    const defaultPolicy: PasswordPolicy = {
      minLength: 6,
      requireUppercase: false,
      requireLowercase: false,
      requireNumbers: false,
      requireSpecialChars: false
    };

    await this.setPasswordPolicy(defaultPolicy);
    return defaultPolicy;
  }

  async setPasswordPolicy(policy: PasswordPolicy): Promise<void> {
    await prisma.appSettings.upsert({
      where: { key: 'password_policy' },
      update: {
        value: JSON.stringify(policy),
        category: 'security'
      },
      create: {
        key: 'password_policy',
        value: JSON.stringify(policy),
        category: 'security',
        description: 'Password complexity requirements'
      }
    });
  }

  async getSocialLoginSettings(): Promise<SocialLoginSettings> {
    const setting = await prisma.appSettings.findUnique({
      where: { key: 'social_login' }
    });

    if (setting) {
      return JSON.parse(setting.value);
    }

    // Default social login settings
    const defaultSettings: SocialLoginSettings = {
      enableGoogle: false,
      enableMicrosoft: false,
      enableGithub: false
    };

    await this.setSocialLoginSettings(defaultSettings);
    return defaultSettings;
  }

  async setSocialLoginSettings(settings: SocialLoginSettings): Promise<void> {
    await prisma.appSettings.upsert({
      where: { key: 'social_login' },
      update: {
        value: JSON.stringify(settings),
        category: 'auth'
      },
      create: {
        key: 'social_login',
        value: JSON.stringify(settings),
        category: 'auth',
        description: 'Social login provider settings'
      }
    });
  }

  async getUISettings(): Promise<UISettings> {
    const setting = await prisma.appSettings.findUnique({
      where: { key: 'ui_settings' }
    });

    if (setting) {
      return JSON.parse(setting.value);
    }

    // Default UI settings
    const defaultSettings: UISettings = {
      defaultTheme: 'dark',
      defaultLanguage: 'en',
      allowCustomWallpapers: true,
      defaultWallpaperType: 'color',
      defaultWallpaperBlur: 10,
      enableWallpaperEffects: true,
      enableWallpaperAnimations: false
    };

    await this.setUISettings(defaultSettings);
    return defaultSettings;
  }

  async setUISettings(settings: UISettings): Promise<void> {
    await prisma.appSettings.upsert({
      where: { key: 'ui_settings' },
      update: {
        value: JSON.stringify(settings),
        category: 'ui'
      },
      create: {
        key: 'ui_settings',
        value: JSON.stringify(settings),
        category: 'ui',
        description: 'User interface settings'
      }
    });
  }

  async getSetting(key: string): Promise<any> {
    const setting = await prisma.appSettings.findUnique({
      where: { key }
    });

    if (setting) {
      try {
        return JSON.parse(setting.value);
      } catch {
        return setting.value;
      }
    }

    return null;
  }

  async setSetting(key: string, value: any, category: string, description?: string): Promise<void> {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    await prisma.appSettings.upsert({
      where: { key },
      update: {
        value: stringValue,
        category,
        description
      },
      create: {
        key,
        value: stringValue,
        category,
        description
      }
    });
  }

  async getSettingsByCategory(category: string): Promise<Record<string, any>> {
    const settings = await prisma.appSettings.findMany({
      where: { category }
    });

    const result: Record<string, any> = {};
    for (const setting of settings) {
      try {
        result[setting.key] = JSON.parse(setting.value);
      } catch {
        result[setting.key] = setting.value;
      }
    }

    return result;
  }

  async deleteSetting(key: string): Promise<void> {
    await prisma.appSettings.delete({
      where: { key }
    });
  }

  async getAllSettings(): Promise<Record<string, any>> {
    const settings = await prisma.appSettings.findMany();
    
    const result: Record<string, any> = {};
    for (const setting of settings) {
      try {
        result[setting.key] = JSON.parse(setting.value);
      } catch {
        result[setting.key] = setting.value;
      }
    }

    return result;
  }

  validatePassword(password: string, policy: PasswordPolicy): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < policy.minLength) {
      errors.push(`Password must be at least ${policy.minLength} characters long`);
    }

    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (policy.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (policy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

export const settingsService = new SettingsService();
export default settingsService;