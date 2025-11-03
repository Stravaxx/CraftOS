import { PrismaClient } from "@prisma/client";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";

const prisma = new PrismaClient();
const execFileAsync = promisify(execFile);

export const serverService = {
  async start(serverId: number) {
    const server = await prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new Error("Server not found");
    // Strategy: if type === 'docker' use docker-compose or docker run; if 'physical' use SSH command.
    if (server.type === "docker") {
      // assume compose file path in DATA_DIR/servers/<id>/docker-compose.yml
      const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
      const composePath = path.join(dataDir, "servers", String(serverId), "docker-compose.yml");
      await execFileAsync("docker-compose", ["-f", composePath, "up", "-d"]);
    } else {
      // physical: start via systemctl with service name
      const svcName = `mcp-server-${serverId}`;
      await execFileAsync("systemctl", ["start", svcName]);
    }
    await prisma.server.update({ where: { id: serverId }, data: { status: "online" } });
  },

  async stop(serverId: number) {
    const server = await prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new Error("Server not found");
    if (server.type === "docker") {
      const dataDir = process.env.DATA_DIR || "/var/Data/minecraft-panel";
      const composePath = path.join(dataDir, "servers", String(serverId), "docker-compose.yml");
      await execFileAsync("docker-compose", ["-f", composePath, "down"]);
    } else {
      const svcName = `mcp-server-${serverId}`;
      await execFileAsync("systemctl", ["stop", svcName]);
    }
    await prisma.server.update({ where: { id: serverId }, data: { status: "offline" } });
  },

  async restart(serverId: number) {
    await this.stop(serverId);
    await this.start(serverId);
  }
};
