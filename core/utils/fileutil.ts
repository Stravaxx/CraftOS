import fs from "fs";
import path from "path";
import { promisify } from "util";
const mkdirAsync = promisify(fs.mkdir);
const writeFileAsync = promisify(fs.writeFile);
const readFileAsync = promisify(fs.readFile);
const statAsync = promisify(fs.stat);

export const fileUtil = {
  async ensureDir(dir: string) {
    try {
      await statAsync(dir);
    } catch {
      await mkdirAsync(dir, { recursive: true });
    }
  },

  async writeJson(filePath: string, data: any) {
    await this.ensureDir(path.dirname(filePath));
    await writeFileAsync(filePath, JSON.stringify(data, null, 2), { mode: 0o600 });
  },

  async readJson(filePath: string) {
    const txt = await readFileAsync(filePath, "utf8");
    return JSON.parse(txt);
  }
};
