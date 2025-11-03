// core/utils/clusterManager.ts
import { FastifyInstance } from "fastify";
import os from "os";
import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

const prisma = new PrismaClient();

/**
 * initClusterManager
 * - léger gestionnaire de cluster/master election.
 * - pour production, remplacez par une solution dédiée (et robuste) (ex: Redis/leasor/consensus).
 * - ici : single-node safe default, et mise en place d'une clé 'isMaster' décorée sur l'app.
 */
export async function initClusterManager(app: FastifyInstance): Promise<void> {
  try {
    await prisma.$connect();
  } catch (err) {
    logger.error({ err: err as Error }, "Prisma connect failed in cluster manager");
    // still continue but mark not master
    (app as any).isMaster = false;
    return;
  }

  try {
    const hostname = os.hostname();
    logger.info({ hostname }, "Cluster manager initialization");

    // Simple single-node behavior: mark as master.
    // For multi-instance: implement leader election stored in DB (row with heartbeat)
    (app as any).isMaster = true;
    (app as any).clusterHost = hostname;
    logger.info("Instance marked as master (single-node mode).");
  } catch (err) {
    logger.error({ err: err as Error }, "Cluster manager failed to initialize");
    (app as any).isMaster = false;
  }
}
