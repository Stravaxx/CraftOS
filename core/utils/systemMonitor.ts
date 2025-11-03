import si from "systeminformation";

export const systemMonitor = async () => {
  const cpu = await si.currentLoad();
  const mem = await si.mem();
  const fs = await si.fsSize();
  const network = await si.networkStats();
  return { cpu, mem, fs, network };
};
