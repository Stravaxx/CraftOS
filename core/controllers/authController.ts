import { FastifyRequest, FastifyReply } from 'fastify';
import OAuthService from '../services/auth/oauthService';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const oauthService = new OAuthService();
const prisma = new PrismaClient();

export interface OAuthCallbackQuery {
  code?: string;
  state?: string;
  error?: string;
}

export interface ConnectAccountBody {
  provider: string;
  code: string;
}

export const getOAuthProviders = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const providers = oauthService.getAvailableProviders().map(provider => ({
      id: provider.id,
      name: provider.name
    }));

    reply.send({
      success: true,
      data: providers
    });
  } catch (error) {
    console.error('Error getting OAuth providers:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get OAuth providers'
    });
  }
};

export const getOAuthUrl = async (
  request: FastifyRequest<{ Params: { provider: string }; Querystring: { state?: string } }>,
  reply: FastifyReply
) => {
  try {
    const { provider } = request.params;
    const { state } = request.query;

    let authUrl: string;

    switch (provider) {
      case 'google':
        authUrl = oauthService.getGoogleAuthUrl(state);
        break;
      case 'microsoft':
        authUrl = oauthService.getMicrosoftAuthUrl(state);
        break;
      case 'github':
        authUrl = oauthService.getGitHubAuthUrl(state);
        break;
      default:
        return reply.status(400).send({
          success: false,
          error: 'Unsupported OAuth provider'
        });
    }

    reply.send({
      success: true,
      data: { authUrl }
    });
  } catch (error) {
    console.error('Error getting OAuth URL:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get OAuth URL',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const handleOAuthCallback = async (
  request: FastifyRequest<{ 
    Params: { provider: string };
    Querystring: OAuthCallbackQuery;
  }>,
  reply: FastifyReply
) => {
  try {
    const { provider } = request.params;
    const { code, error, state } = request.query;

    if (error) {
      return reply.status(400).send({
        success: false,
        error: `OAuth error: ${error}`
      });
    }

    if (!code) {
      return reply.status(400).send({
        success: false,
        error: 'Authorization code not provided'
      });
    }

    let result: { tokens: any; userInfo: any };

    switch (provider) {
      case 'google':
        result = await oauthService.exchangeGoogleCode(code);
        break;
      case 'microsoft':
        result = await oauthService.exchangeMicrosoftCode(code);
        break;
      case 'github':
        result = await oauthService.exchangeGitHubCode(code);
        break;
      default:
        return reply.status(400).send({
          success: false,
          error: 'Unsupported OAuth provider'
        });
    }

    // Check if user exists
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: result.userInfo.email },
          {
            connectedApps: {
              some: {
                provider: result.userInfo.provider,
                providerId: result.userInfo.id
              }
            }
          }
        ]
      },
      include: {
        connectedApps: true
      }
    });

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: result.userInfo.email,
          username: result.userInfo.email.split('@')[0],
          password: '', // OAuth users don't need passwords
          role: 'user',
          connectedApps: {
            create: {
              provider: result.userInfo.provider,
              providerId: result.userInfo.id,
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              expiresAt: result.tokens.expiresAt
            }
          }
        },
        include: {
          connectedApps: true
        }
      });
    } else {
      // Update or create connected app
      const existingApp = user.connectedApps.find(
        app => app.provider === result.userInfo.provider
      );

      if (existingApp) {
        await prisma.connectedApp.update({
          where: { id: existingApp.id },
          data: {
            providerId: result.userInfo.id,
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            expiresAt: result.tokens.expiresAt
          }
        });
      } else {
        await prisma.connectedApp.create({
          data: {
            userId: user.id,
            provider: result.userInfo.provider,
            providerId: result.userInfo.id,
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            expiresAt: result.tokens.expiresAt
          }
        });
      }

      // Update user info if needed
      await prisma.user.update({
        where: { id: user.id },
        data: {
          name: result.userInfo.name,
          avatar: result.userInfo.picture
        }
      });
    }

    // Generate JWT token
    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Set cookie and redirect
    reply.setCookie('token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Redirect to frontend
    const redirectUrl = state ? decodeURIComponent(state) : process.env.FRONTEND_URL || 'http://localhost:3001';
    reply.redirect(`${redirectUrl}/dashboard`);

  } catch (error) {
    console.error('Error handling OAuth callback:', error);
    reply.status(500).send({
      success: false,
      error: 'OAuth authentication failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const connectAccount = async (
  request: FastifyRequest<{ Body: ConnectAccountBody }>,
  reply: FastifyReply
) => {
  try {
    // This requires authentication
    const userId = (request as any).user?.userId;
    if (!userId) {
      return reply.status(401).send({
        success: false,
        error: 'Authentication required'
      });
    }

    const { provider, code } = request.body;

    let result: { tokens: any; userInfo: any };

    switch (provider) {
      case 'google':
        result = await oauthService.exchangeGoogleCode(code);
        break;
      case 'microsoft':
        result = await oauthService.exchangeMicrosoftCode(code);
        break;
      case 'github':
        result = await oauthService.exchangeGitHubCode(code);
        break;
      default:
        return reply.status(400).send({
          success: false,
          error: 'Unsupported OAuth provider'
        });
    }

    // Check if this connected app is already connected to another user
    const existingApp = await prisma.connectedApp.findFirst({
      where: {
        provider: result.userInfo.provider,
        providerId: result.userInfo.id
      }
    });

    if (existingApp && existingApp.userId !== userId) {
      return reply.status(400).send({
        success: false,
        error: 'This account is already connected to another user'
      });
    }

    // Create or update connected app
    await prisma.connectedApp.upsert({
      where: {
        userId_provider: {
          userId,
          provider: result.userInfo.provider
        }
      },
      create: {
        userId,
        provider: result.userInfo.provider,
        providerId: result.userInfo.id,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        expiresAt: result.tokens.expiresAt
      },
      update: {
        providerId: result.userInfo.id,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        expiresAt: result.tokens.expiresAt
      }
    });

    reply.send({
      success: true,
      message: 'Account connected successfully',
      data: {
        provider: result.userInfo.provider,
        name: result.userInfo.name,
        email: result.userInfo.email
      }
    });

  } catch (error) {
    console.error('Error connecting account:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to connect account',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const disconnectAccount = async (
  request: FastifyRequest<{ Params: { provider: string } }>,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user?.userId;
    if (!userId) {
      return reply.status(401).send({
        success: false,
        error: 'Authentication required'
      });
    }

    const { provider } = request.params;

    const deleted = await prisma.connectedApp.deleteMany({
      where: {
        userId,
        provider
      }
    });

    if (deleted.count === 0) {
      return reply.status(404).send({
        success: false,
        error: 'Connected account not found'
      });
    }

    reply.send({
      success: true,
      message: 'Account disconnected successfully'
    });

  } catch (error) {
    console.error('Error disconnecting account:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to disconnect account',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getConnectedAccounts = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const userId = (request as any).user?.userId;
    if (!userId) {
      return reply.status(401).send({
        success: false,
        error: 'Authentication required'
      });
    }

    const accounts = await prisma.connectedApp.findMany({
      where: { userId },
      select: {
        provider: true,
        createdAt: true,
        expiresAt: true
      }
    });

    reply.send({
      success: true,
      data: accounts
    });

  } catch (error) {
    console.error('Error getting connected accounts:', error);
    reply.status(500).send({
      success: false,
      error: 'Failed to get connected accounts',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};