import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { totpUtil } from "../utils/totp";
import { randomUUID } from "crypto";
import { jwtUtil } from "../utils/jwtutil";
import settingsService from "./settingsService";
import oauthService from "./oauthService";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

type RegisterParams = { 
  username: string; 
  email: string; 
  password: string; 
  inviteCode?: string;
  provider?: string;
  providerId?: string;
};

type LoginParams = { 
  email: string; 
  password: string; 
  totp?: string;
  provider?: string;
  code?: string;
};

export const authService = {
  async register({ username, email, password, provider, providerId }: RegisterParams) {
    // Check if registering with social provider
    if (provider && providerId) {
      const socialSettings = await settingsService.getSocialLoginSettings();
      
      if (provider === 'google' && !socialSettings.enableGoogle) {
        throw new Error("Google login is disabled");
      }
      if (provider === 'microsoft' && !socialSettings.enableMicrosoft) {
        throw new Error("Microsoft login is disabled");
      }
      if (provider === 'github' && !socialSettings.enableGithub) {
        throw new Error("GitHub login is disabled");
      }

      // Check if user already exists with this provider
      const existingConnection = await prisma.connectedApp.findUnique({
        where: {
          userId_provider: {
            userId: 0, // We'll update this after user creation
            provider
          }
        }
      });

      if (existingConnection) {
        throw new Error("Account already exists with this provider");
      }
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("Email already in use");

    // Validate password against policy if not using social login
    if (!provider && password) {
      const policy = await settingsService.getPasswordPolicy();
      const validation = settingsService.validatePassword(password, policy);
      if (!validation.valid) {
        throw new Error(`Password validation failed: ${validation.errors.join(', ')}`);
      }
    }

    const hash = password ? await bcrypt.hash(password, SALT_ROUNDS) : null;
    const user = await prisma.user.create({ 
      data: { 
        username, 
        email, 
        password: hash || '',
        role: "user",
        oauthProviders: provider ? [provider] : []
      } 
    });

    // If registering with social provider, create connected app record
    if (provider && providerId) {
      await prisma.connectedApp.create({
        data: {
          userId: user.id,
          provider,
          accessToken: 'temp', // This will be updated with actual tokens
          refreshToken: null,
          expiresAt: null,
          scope: null
        }
      });
    }

    return { 
      id: user.id, 
      username: user.username, 
      email: user.email, 
      role: user.role,
      oauthProviders: user.oauthProviders
    };
  },

  async login({ email, password, totp, provider, code }: LoginParams) {
    // Handle social login
    if (provider && code) {
      return await this.socialLogin(provider, code);
    }

    // Handle regular login
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("Invalid credentials");
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error("Invalid credentials");
    
    if (user.totpSecret) {
      if (!totp) throw new Error("TOTP required");
      const ok = totpUtil.verify(user.totpSecret, totp);
      if (!ok) throw new Error("Invalid TOTP");
    }
    
    const token = jwtUtil.sign({ sub: user.id, role: user.role });
    return { 
      token, 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email, 
        role: user.role,
        oauthProviders: user.oauthProviders
      } 
    };
  },

  async socialLogin(provider: string, code: string) {
    const socialSettings = await settingsService.getSocialLoginSettings();
    
    // Check if provider is enabled
    if (provider === 'google' && !socialSettings.enableGoogle) {
      throw new Error("Google login is disabled");
    }
    if (provider === 'microsoft' && !socialSettings.enableMicrosoft) {
      throw new Error("Microsoft login is disabled");
    }
    if (provider === 'github' && !socialSettings.enableGithub) {
      throw new Error("GitHub login is disabled");
    }

    try {
      // Exchange code for tokens and get user info
      const oauthUser = await oauthService.exchangeCodeForTokens(provider, code);
      
      // Check if user exists with this email
      let user = await prisma.user.findUnique({ where: { email: oauthUser.email } });
      
      if (!user) {
        // Create new user
        user = await prisma.user.create({
          data: {
            username: oauthUser.name || oauthUser.email.split('@')[0],
            email: oauthUser.email,
            password: '', // No password for OAuth users
            role: 'user',
            oauthProviders: [provider]
          }
        });
      } else {
        // Update existing user to include this OAuth provider
        const providers = user.oauthProviders || [];
        if (!providers.includes(provider)) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              oauthProviders: [...providers, provider]
            }
          });
        }
      }

      // Create or update connected app record
      await prisma.connectedApp.upsert({
        where: {
          userId_provider: {
            userId: user.id,
            provider
          }
        },
        update: {
          accessToken: oauthUser.accessToken,
          refreshToken: oauthUser.refreshToken,
          expiresAt: oauthUser.expiresAt,
          scope: oauthUser.scope
        },
        create: {
          userId: user.id,
          provider,
          accessToken: oauthUser.accessToken,
          refreshToken: oauthUser.refreshToken,
          expiresAt: oauthUser.expiresAt,
          scope: oauthUser.scope
        }
      });

      const token = jwtUtil.sign({ sub: user.id, role: user.role });
      return { 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          role: user.role,
          oauthProviders: user.oauthProviders
        } 
      };
    } catch (error) {
      throw new Error(`Social login failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  async getUserFromRequest(req: any) {
    const auth = req.headers?.authorization;
    if (!auth) return null;
    const token = auth.replace(/^Bearer\s+/, "");
    try {
      const decoded = jwtUtil.verify(token);
      const user = await prisma.user.findUnique({ where: { id: Number(decoded.sub) } });
      return user;
    } catch {
      return null;
    }
  },

  async getSocialLoginUrl(provider: string, redirectUri: string) {
    const socialSettings = await settingsService.getSocialLoginSettings();
    
    // Check if provider is enabled
    if (provider === 'google' && !socialSettings.enableGoogle) {
      throw new Error("Google login is disabled");
    }
    if (provider === 'microsoft' && !socialSettings.enableMicrosoft) {
      throw new Error("Microsoft login is disabled");
    }
    if (provider === 'github' && !socialSettings.enableGithub) {
      throw new Error("GitHub login is disabled");
    }

    return oauthService.getAuthUrl(provider, redirectUri);
  }
};
