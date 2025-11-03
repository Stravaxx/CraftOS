// core/app.ts
import path from "path";
import Fastify, { FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import helmet from "@fastify/helmet";
import pino from "pino";
import { PrismaClient } from "@prisma/client";

import userRoutes from "./routes/userRoutes";
import authRoutes from "./routes/authRoutes";
import nodeRoutes from "./routes/nodeRoutes";
import serverRoutes from "./routes/serverRoutes";
import adminRoutes from "./routes/adminRoutes";
import pluginRoutes from "./routes/pluginRoutes";
import settingsRoutes from "./routes/settingsRoutes";
import userGroupRoutes from "./routes/user/userGroupRoutes";
import permissionRoutes from "./routes/user/permissionRoutes";
import backupRoutes from "./routes/backup/backupRoutes";
import connectedAppRoutes from "./routes/connectedAppRoutes";
import { errorHandler } from "./middlewares/errorMiddleware";
import { initClusterManager } from "./utils/clusterManager";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: process.env.NODE_ENV !== "production" ? {
    target: 'pino-pretty',
    options: {
      colorize: true
    }
  } : undefined
});

const prisma = new PrismaClient();

const app: FastifyInstance = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
    transport: process.env.NODE_ENV !== "production" ? {
      target: 'pino-pretty',
      options: {
        colorize: true
      }
    } : undefined
  }
});

// Basic security & parsing
app.register(helmet);
app.register(cors, { origin: true });
app.register(rateLimit, { max: 300, timeWindow: "1 minute" });
app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || "replace_me_secure",
  sign: { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
});

// decorate prisma for routes/services
app.decorate("prisma", prisma);

// register route plugins (each route file must export FastifyPluginAsync)
app.register(userRoutes, { prefix: "/api/users" });
app.register(authRoutes, { prefix: "/api/auth" });
app.register(nodeRoutes, { prefix: "/api/nodes" });
app.register(serverRoutes, { prefix: "/api/servers" });
app.register(adminRoutes, { prefix: "/api/admin" });
app.register(pluginRoutes, { prefix: "/api/plugins" });
app.register(settingsRoutes, { prefix: "/api/settings" });
app.register(userGroupRoutes, { prefix: "/api/groups" });
app.register(permissionRoutes, { prefix: "/api/permissions" });
app.register(backupRoutes, { prefix: "/api/backups" });
app.register(connectedAppRoutes, { prefix: "/api/connected-apps" });

// central error handler
app.setErrorHandler(errorHandler);

// start sequence
const start = async (): Promise<void> => {
  try {
    await prisma.$connect();
    await initClusterManager(app);
    const port = Number(process.env.PORT || 8080);
    const host = process.env.HOST || "0.0.0.0";
    await app.listen({ port, host });
    logger.info(`Core API running at http://${host}:${port}`);
  } catch (err) {
    // structured logging ensures compatibility with pino's TS overloads
    logger.error({ err: err as Error }, "Failed to start core");
    // ensure prisma disconnect if needed
    try { await prisma.$disconnect(); } catch { /* ignore */ }
    process.exit(1);
  }
};

start();

export default app;
