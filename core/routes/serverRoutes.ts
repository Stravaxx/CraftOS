import { FastifyPluginAsync } from "fastify";
import serverController from "../controllers/serverController";
import { authMiddleware } from "../middlewares/authMiddleware";

const serverRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", { preHandler: authMiddleware }, serverController.list);
  fastify.get("/:id", { preHandler: authMiddleware }, serverController.get);
  fastify.post("/:id/start", { preHandler: authMiddleware }, serverController.start);
  fastify.post("/:id/stop", { preHandler: authMiddleware }, serverController.stop);
  fastify.post("/:id/restart", { preHandler: authMiddleware }, serverController.restart);

  // File management
  fastify.get("/:id/files", { preHandler: authMiddleware }, serverController.getFiles);
  fastify.post("/:id/files/content", { preHandler: authMiddleware }, serverController.getFileContent);
  fastify.post("/:id/files/save", { preHandler: authMiddleware }, serverController.saveFileContent);

  // Whitelist/Blacklist management
  fastify.put("/:id/whitelist", { preHandler: authMiddleware }, serverController.updateWhitelist);
  fastify.put("/:id/blacklist", { preHandler: authMiddleware }, serverController.updateBlacklist);
};

export default serverRoutes;
