import { FastifyPluginAsync } from "fastify";
import nodeController from "../controllers/nodeController";
import { authMiddleware } from "../middlewares/authMiddleware";

const nodeRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", { preHandler: authMiddleware }, nodeController.list);
  fastify.get("/:id", { preHandler: authMiddleware }, nodeController.details);
  fastify.post("/:id/wake", { preHandler: authMiddleware }, nodeController.wake);
};

export default nodeRoutes;
