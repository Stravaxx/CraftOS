import { FastifyPluginAsync } from "fastify";
import userController from "../controllers/userController";
import { authMiddleware } from "../middlewares/authMiddleware";

const userRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/register", userController.register);
  fastify.post("/login", userController.login);
  fastify.get("/me", { preHandler: authMiddleware }, userController.profile);
  fastify.get("/", { preHandler: authMiddleware }, userController.list);
};

export default userRoutes;
