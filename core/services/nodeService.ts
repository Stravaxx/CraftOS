import { PrismaClient } from "@prisma/client";
import { wolUtil } from "../utils/wolUtil";
import si from "systeminformation";
import { exec } from "child_process";
import { promisify } from "util";

const prisma = new PrismaClient();
const execAsync = promisify(exec);

export const nodeService = {
  async getHealth(node: any) {
    // if local node (127.0.0.1), return system stats, otherwise basic ping and port check
    const ip = node.ip;
    try {
      if (ip === "127.0.0.1" || ip === "localhost") {
        const mem = await si.mem();
        const cpu = await si.currentLoad();
        return { memory: mem, cpu, uptime: si.time() };
      }
      // attempt ping
      await execAsync(`ping -c 1 ${ip}`);
      return { reachable: true, ip };
    } catch (err) {
      return { reachable: false, ip };
    }
  },

  async wake(node: any) {
    // node.meta can contain mac address as json {"mac":"aa:bb:cc:dd:ee:ff"}
    try {
      const meta = node.meta ? JSON.parse(node.meta) : {};
      if (!meta.mac) throw new Error("Missing MAC address");
      await wolUtil.wake(meta.mac);
      return true;
    } catch (err) {
      throw err;
    }
  }
};
