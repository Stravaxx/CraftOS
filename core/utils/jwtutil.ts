import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "replace_me_securely";
const EXPIRES = process.env.JWT_EXPIRES_IN || "1h";

export const jwtUtil = {
  sign: (payload: object) => jwt.sign(payload, SECRET, { expiresIn: EXPIRES }),
  verify: (token: string) => jwt.verify(token, SECRET) as any
};
