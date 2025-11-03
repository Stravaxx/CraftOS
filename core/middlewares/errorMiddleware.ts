import { FastifyError } from "fastify";

export const errorHandler = async (error: FastifyError, request: any, reply: any) => {
  // centralize error format
  const statusCode = error.statusCode && Number(error.statusCode) >= 400 ? Number(error.statusCode) : 500;
  const payload = {
    error: error.message || "Internal Server Error",
    code: error.code || null
  };
  request.log?.error({ err: error });
  reply.status(statusCode).send(payload);
};
