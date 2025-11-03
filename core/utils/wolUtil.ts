import wol from "wol";

export const wolUtil = {
  async wake(mac: string) {
    return new Promise<void>((resolve, reject) => {
      wol.wake(mac, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }
};
