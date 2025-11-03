import { FastifyRequest, FastifyReply } from "fastify";
import { PrismaClient } from "@prisma/client";
import { serverService } from "../services/serverService";
import path from "path";
import fs from "fs/promises";

export default {
  async list(req: FastifyRequest, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const servers = await prisma.server.findMany();
    return reply.send(servers);
  },

  async get(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const id = Number(req.params.id);
    const server = await prisma.server.findUnique({ where: { id } });
    if (!server) return reply.code(404).send({ error: "Server not found" });
    return reply.send(server);
  },

  async start(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const id = Number((req as any).params.id);
    await serverService.start(id);
    return reply.send({ success: true });
  },

  async stop(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const id = Number((req as any).params.id);
    await serverService.stop(id);
    return reply.send({ success: true });
  },

  async restart(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const id = Number((req as any).params.id);
    await serverService.restart(id);
    return reply.send({ success: true });
  },

  async getFiles(req: FastifyRequest<{ Params: { id: string }; Querystring: { path?: string } }>, reply: FastifyReply) {
    try {
      const serverId = Number(req.params.id);
      const filePath = req.query.path || '';

      const prisma: PrismaClient = (req as any).server.prisma;
      const server = await prisma.server.findUnique({ where: { id: serverId } });
      if (!server) return reply.code(404).send({ error: "Server not found" });

      // Construct server directory path
      const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
      const serverDir = path.join(dataDir, "servers", String(serverId));
      const fullPath = path.join(serverDir, filePath);

      // Ensure the path is within the server directory
      if (!fullPath.startsWith(serverDir)) {
        return reply.code(403).send({ error: "Access denied" });
      }

      const stats = await fs.stat(fullPath);
      if (!stats.isDirectory()) {
        return reply.code(400).send({ error: "Path is not a directory" });
      }

      const items = await fs.readdir(fullPath, { withFileTypes: true });
      const files = await Promise.all(items.map(async (item) => {
        const itemPath = path.join(fullPath, item.name);
        const itemStats = await fs.stat(itemPath);
        return {
          name: item.name,
          type: item.isDirectory() ? 'directory' : 'file',
          size: itemStats.size,
          modified: itemStats.mtime,
          path: path.join(filePath, item.name)
        };
      }));

      return reply.send({ files });
    } catch (error) {
      console.error('Error getting server files:', error);
      return reply.code(500).send({ error: 'Failed to get server files' });
    }
  },

  async getFileContent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const serverId = Number(req.params.id);
      const { path: filePath } = req.body as { path: string };

      const prisma: PrismaClient = (req as any).server.prisma;
      const server = await prisma.server.findUnique({ where: { id: serverId } });
      if (!server) return reply.code(404).send({ error: "Server not found" });

      // Construct server directory path
      const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
      const serverDir = path.join(dataDir, "servers", String(serverId));
      const fullPath = path.join(serverDir, filePath);

      // Ensure the path is within the server directory
      if (!fullPath.startsWith(serverDir)) {
        return reply.code(403).send({ error: "Access denied" });
      }

      const content = await fs.readFile(fullPath, 'utf-8');
      return reply.send({ content });
    } catch (error) {
      console.error('Error getting file content:', error);
      return reply.code(500).send({ error: 'Failed to get file content' });
    }
  },

  async saveFileContent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const serverId = Number(req.params.id);
      const { path: filePath, content } = req.body as { path: string; content: string };

      const prisma: PrismaClient = (req as any).server.prisma;
      const server = await prisma.server.findUnique({ where: { id: serverId } });
      if (!server) return reply.code(404).send({ error: "Server not found" });

      // Construct server directory path
      const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
      const serverDir = path.join(dataDir, "servers", String(serverId));
      const fullPath = path.join(serverDir, filePath);

      // Ensure the path is within the server directory
      if (!fullPath.startsWith(serverDir)) {
        return reply.code(403).send({ error: "Access denied" });
      }

      await fs.writeFile(fullPath, content, 'utf-8');
      return reply.send({ success: true });
    } catch (error) {
      console.error('Error saving file content:', error);
      return reply.code(500).send({ error: 'Failed to save file content' });
    }
  },

  async updateWhitelist(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const serverId = Number(req.params.id);
      const { whitelist, enabled } = req.body as { whitelist: string[]; enabled: boolean };

      const prisma: PrismaClient = (req as any).server.prisma;
      await prisma.server.update({
        where: { id: serverId },
        data: {
          whitelist: JSON.stringify(whitelist),
          whitelistEnabled: enabled
        }
      });

      return reply.send({ success: true });
    } catch (error) {
      console.error('Error updating whitelist:', error);
      return reply.code(500).send({ error: 'Failed to update whitelist' });
    }
  },

  async updateBlacklist(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const serverId = Number(req.params.id);
      const { blacklist } = req.body as { blacklist: string[] };

      const prisma: PrismaClient = (req as any).server.prisma;
      await prisma.server.update({
        where: { id: serverId },
        data: {
          blacklist: JSON.stringify(blacklist)
        }
      });

      return reply.send({ success: true });
    } catch (error) {
      console.error('Error updating blacklist:', error);
      return reply.code(500).send({ error: 'Failed to update blacklist' });
    }
  }
};
