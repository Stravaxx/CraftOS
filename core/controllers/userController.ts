import { FastifyRequest, FastifyReply } from "fastify";
import { authService } from "../services/authService";
import { PrismaClient } from "@prisma/client";

type Req = FastifyRequest & { body: any };

export default {
  async register(req: Req, reply: FastifyReply) {
    const { username, email, password, inviteCode } = req.body;
    const result = await authService.register({ username, email, password, inviteCode });
    return reply.code(201).send(result);
  },

  async login(req: Req, reply: FastifyReply) {
    const { email, password, totp } = req.body;
    const token = await authService.login({ email, password, totp });
    return reply.send(token);
  },

  async profile(req: Req, reply: FastifyReply) {
    const user = await authService.getUserFromRequest(req);
    if (!user) return reply.code(404).send({ error: "User not found" });
    return reply.send(user);
  },

  async list(req: Req, reply: FastifyReply) {
    const prisma: PrismaClient = (req as any).server.prisma;
    const users = await prisma.user.findMany({ select: { id: true, username: true, email: true, role: true, createdAt: true } });
    return reply.send(users);
  }
};
