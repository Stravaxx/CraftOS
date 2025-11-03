import { FastifyReply, FastifyRequest } from "fastify";

export const authMiddleware = async (req: FastifyRequest, reply: FastifyReply) => {
  try {
    const auth = req.headers["authorization"];
    if (!auth) return reply.code(401).send({ error: "Missing Authorization header" });
    const token = String(auth).replace(/^Bearer\s+/i, "");
    const payload = (req.server as any).jwt.verify(token);
    (req as any).user = { id: payload.sub, role: payload.role };
  } catch (err) {
    return reply.code(401).send({ error: "Invalid token" });
  }
};
