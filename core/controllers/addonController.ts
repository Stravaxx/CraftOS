import { FastifyRequest, FastifyReply } from "fastify";
import { PrismaClient } from "@prisma/client";

export default {
  async list(req: FastifyRequest, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const addons = await prisma.addon.findMany();
    return reply.send(addons);
  },

  async install(req: FastifyRequest<{ Body: { name: string; version?: string; config?: any } }>, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const { name, version, config } = req.body;
    const addon = await prisma.addon.create({ data: { name, version: version || "1.0.0", config: config ? JSON.stringify(config) : null } });
    return reply.code(201).send(addon);
  },

  async toggle(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const id = Number(req.params.id);
    const addon = await prisma.addon.findUnique({ where: { id } });
    if (!addon) return reply.code(404).send({ error: "Addon not found" });
    const updated = await prisma.addon.update({ where: { id }, data: { enabled: !addon.enabled } });
    return reply.send(updated);
  }
};
