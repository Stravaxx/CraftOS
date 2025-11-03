import { FastifyPluginAsync } from "fastify";
import addonController from "../controllers/addonController";
import { authMiddleware } from "../middlewares/authMiddleware";

const adminRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/addons", { preHandler: authMiddleware }, addonController.list);
  fastify.post("/addons", { preHandler: authMiddleware }, addonController.install);
  fastify.post("/addons/:id/toggle", { preHandler: authMiddleware }, addonController.toggle);
};

export default adminRoutes;
