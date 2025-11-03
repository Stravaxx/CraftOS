import { authenticator } from "otplib";

export const totpUtil = {
  generate: (secret: string) => authenticator.generate(secret),
  verify: (secret: string, token: string) => authenticator.check(token, secret),
  generateSecret: () => authenticator.generateSecret()
};
