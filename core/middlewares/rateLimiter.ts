// rateLimiter is handled by fastify-rate-limit at server level; file left for extensibility
import { FastifyRequest, FastifyReply } from "fastify";

export const rateLimiter = async (req: FastifyRequest, reply: FastifyReply) => {
  // nothing to implement here; fastify-rate-limit plugs earlier in app.ts
  return;
};
