import { exec } from "child_process";
import { promisify } from "util";
const execAsync = promisify(exec);

export const cliUtil = {
  async run(command: string, args: string[] = [], opts: any = {}) {
    // run safely
    const cmd = `${command} ${args.map(a => `'${a.replace(/'/g, "'\\''")}'`).join(" ")}`;
    const { stdout, stderr } = await execAsync(cmd, opts);
    return { stdout, stderr };
  }
};
