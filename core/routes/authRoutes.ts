import { FastifyPluginAsync } from "fastify";
import {
  getOAuthProviders,
  getOAuthUrl,
  handleOAuthCallback,
  connectAccount,
  disconnectAccount,
  getConnectedAccounts
} from "../controllers/authController";

const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Get available OAuth providers
  fastify.get("/oauth/providers", getOAuthProviders);

  // Get OAuth authorization URL
  fastify.get("/oauth/:provider/url", getOAuthUrl);

  // Handle OAuth callback
  fastify.get("/oauth/:provider/callback", handleOAuthCallback);

  // Connect OAuth account to user
  fastify.post("/oauth/connect", connectAccount);

  // Disconnect OAuth account
  fastify.delete("/oauth/:provider", disconnectAccount);

  // Get connected accounts for user
  fastify.get("/oauth/accounts", getConnectedAccounts);
};

export default authRoutes;