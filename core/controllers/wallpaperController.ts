import { FastifyRequest, FastifyReply } from 'fastify';
import { createWriteStream, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { pipeline } from 'stream/promises';
import { randomUUID } from 'crypto';
import settingsService from '../services/settingsService';

interface WallpaperUploadRequest {
  Body: {
    userId: number;
  };
}

class WallpaperController {
  private wallpaperDir = join(process.cwd(), 'uploads', 'wallpapers');

  constructor() {
    // Ensure wallpaper directory exists
    if (!existsSync(this.wallpaperDir)) {
      mkdirSync(this.wallpaperDir, { recursive: true });
    }
  }

  async uploadWallpaper(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = await request.file();
      
      if (!data) {
        return reply.status(400).send({
          success: false,
          message: 'No file uploaded'
        });
      }

      // Validate file type
      if (!data.mimetype.startsWith('image/')) {
        return reply.status(400).send({
          success: false,
          message: 'Only image files are allowed'
        });
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (data.file.readableLength && data.file.readableLength > maxSize) {
        return reply.status(400).send({
          success: false,
          message: 'File size must be less than 10MB'
        });
      }

      // Generate unique filename
      const fileExtension = data.filename?.split('.').pop() || 'jpg';
      const filename = `${randomUUID()}.${fileExtension}`;
      const filepath = join(this.wallpaperDir, filename);

      // Save file
      await pipeline(data.file, createWriteStream(filepath));

      // Return file URL
      const fileUrl = `/api/wallpapers/${filename}`;
      
      reply.send({
        success: true,
        data: {
          url: fileUrl,
          filename,
          originalName: data.filename
        }
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: 'Failed to upload wallpaper',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getWallpaper(request: FastifyRequest<{ Params: { filename: string } }>, reply: FastifyReply) {
    try {
      const { filename } = request.params;
      const filepath = join(this.wallpaperDir, filename);

      if (!existsSync(filepath)) {
        return reply.status(404).send({
          success: false,
          message: 'Wallpaper not found'
        });
      }

      // Set appropriate headers
      reply.type('image/*');
      return reply.sendFile(filename, this.wallpaperDir);
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: 'Failed to serve wallpaper',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getUserWallpaperSettings(request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      const settings = await settingsService.getSetting(`user_wallpaper_${userId}`);
      
      if (!settings) {
        // Return default settings
        const defaultSettings = {
          type: 'color',
          color: '#1a1a1a',
          blur: 10,
          opacity: 100,
          effects: {
            enabled: false,
            type: 'none',
            intensity: 50
          },
          animations: {
            enabled: false,
            type: 'none',
            speed: 50
          }
        };

        reply.send({
          success: true,
          data: defaultSettings
        });
      } else {
        reply.send({
          success: true,
          data: settings
        });
      }
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: 'Failed to get wallpaper settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async setUserWallpaperSettings(request: FastifyRequest<{ 
    Params: { userId: string };
    Body: any;
  }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      const settings = request.body;

      // Validate settings structure
      if (!settings || typeof settings !== 'object') {
        return reply.status(400).send({
          success: false,
          message: 'Invalid settings format'
        });
      }

      // Validate required fields
      if (!['color', 'image'].includes(settings.type)) {
        return reply.status(400).send({
          success: false,
          message: 'Invalid wallpaper type. Must be "color" or "image"'
        });
      }

      if (typeof settings.blur !== 'number' || settings.blur < 0 || settings.blur > 50) {
        return reply.status(400).send({
          success: false,
          message: 'Blur must be a number between 0 and 50'
        });
      }

      if (typeof settings.opacity !== 'number' || settings.opacity < 10 || settings.opacity > 100) {
        return reply.status(400).send({
          success: false,
          message: 'Opacity must be a number between 10 and 100'
        });
      }

      await settingsService.setSetting(
        `user_wallpaper_${userId}`,
        settings,
        'user_ui',
        `Wallpaper settings for user ${userId}`
      );

      reply.send({
        success: true,
        message: 'Wallpaper settings updated successfully'
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: 'Failed to update wallpaper settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async deleteUserWallpaperSettings(request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      await settingsService.deleteSetting(`user_wallpaper_${userId}`);

      reply.send({
        success: true,
        message: 'Wallpaper settings reset to default'
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: 'Failed to reset wallpaper settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default new WallpaperController();