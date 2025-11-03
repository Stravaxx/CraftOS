import { FastifyRequest, FastifyReply } from "fastify";
import { PrismaClient } from "@prisma/client";
import { nodeService } from "../services/nodeService";

export default {
  async list(req: FastifyRequest, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const nodes = await prisma.node.findMany();
    return reply.send(nodes);
  },

  async details(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const id = Number(req.params.id);
    const node = await prisma.node.findUnique({ where: { id } });
    if (!node) return reply.code(404).send({ error: "Node not found" });
    const health = await nodeService.getHealth(node);
    return reply.send({ node, health });
  },

  async wake(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const id = Number(req.params.id);
    const node = await prisma.node.findUnique({ where: { id } });
    if (!node) return reply.code(404).send({ error: "Node not found" });
    await nodeService.wake(node);
    return reply.send({ success: true });
  }
};

