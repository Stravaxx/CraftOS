import { google } from 'googleapis';
import { Client } from '@microsoft/microsoft-graph-client';
import { AuthenticationProvider } from '@microsoft/microsoft-graph-client';
import fetch from 'node-fetch';

export interface OAuthProvider {
  id: string;
  name: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  tokenType?: string;
}

export interface OAuthUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: string;
}

export class OAuthService {
  private providers: Map<string, OAuthProvider> = new Map();

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders() {
    // Google OAuth
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
      this.providers.set('google', {
        id: 'google',
        name: 'Google',
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback',
        scopes: [
          'https://www.googleapis.com/auth/userinfo.profile',
          'https://www.googleapis.com/auth/userinfo.email',
          'https://www.googleapis.com/auth/drive.file'
        ]
      });
    }

    // Microsoft OAuth
    if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
      this.providers.set('microsoft', {
        id: 'microsoft',
        name: 'Microsoft',
        clientId: process.env.MICROSOFT_CLIENT_ID,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
        redirectUri: process.env.MICROSOFT_REDIRECT_URI || 'http://localhost:3000/auth/microsoft/callback',
        scopes: [
          'https://graph.microsoft.com/User.Read',
          'https://graph.microsoft.com/Files.ReadWrite'
        ]
      });
    }

    // GitHub OAuth
    if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
      this.providers.set('github', {
        id: 'github',
        name: 'GitHub',
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        redirectUri: process.env.GITHUB_REDIRECT_URI || 'http://localhost:3000/auth/github/callback',
        scopes: ['user:email']
      });
    }
  }

  getProvider(providerId: string): OAuthProvider | undefined {
    return this.providers.get(providerId);
  }

  getAvailableProviders(): OAuthProvider[] {
    return Array.from(this.providers.values());
  }

  // Google OAuth methods
  getGoogleAuthUrl(state?: string): string {
    const provider = this.providers.get('google');
    if (!provider) throw new Error('Google OAuth not configured');

    const oauth2Client = new google.auth.OAuth2(
      provider.clientId,
      provider.clientSecret,
      provider.redirectUri
    );

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: provider.scopes,
      state: state || ''
    });
  }

  async exchangeGoogleCode(code: string): Promise<{ tokens: OAuthTokens; userInfo: OAuthUserInfo }> {
    const provider = this.providers.get('google');
    if (!provider) throw new Error('Google OAuth not configured');

    const oauth2Client = new google.auth.OAuth2(
      provider.clientId,
      provider.clientSecret,
      provider.redirectUri
    );

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data: userInfo } = await oauth2.userinfo.get();

    return {
      tokens: {
        accessToken: tokens.access_token!,
        refreshToken: tokens.refresh_token,
        expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
        tokenType: tokens.token_type
      },
      userInfo: {
        id: userInfo.id!,
        email: userInfo.email!,
        name: userInfo.name!,
        picture: userInfo.picture,
        provider: 'google'
      }
    };
  }

  // Microsoft OAuth methods
  getMicrosoftAuthUrl(state?: string): string {
    const provider = this.providers.get('microsoft');
    if (!provider) throw new Error('Microsoft OAuth not configured');

    const params = new URLSearchParams({
      client_id: provider.clientId,
      response_type: 'code',
      redirect_uri: provider.redirectUri,
      scope: provider.scopes.join(' '),
      response_mode: 'query',
      state: state || ''
    });

    return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
  }

  async exchangeMicrosoftCode(code: string): Promise<{ tokens: OAuthTokens; userInfo: OAuthUserInfo }> {
    const provider = this.providers.get('microsoft');
    if (!provider) throw new Error('Microsoft OAuth not configured');

    // Exchange code for tokens
    const tokenResponse = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        code,
        redirect_uri: provider.redirectUri,
        grant_type: 'authorization_code'
      })
    });

    if (!tokenResponse.ok) {
      throw new Error(`Microsoft token exchange failed: ${tokenResponse.statusText}`);
    }

    const tokenData = await tokenResponse.json() as any;

    // Get user info
    const userResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    if (!userResponse.ok) {
      throw new Error(`Microsoft user info failed: ${userResponse.statusText}`);
    }

    const userData = await userResponse.json() as any;

    return {
      tokens: {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
        tokenType: tokenData.token_type
      },
      userInfo: {
        id: userData.id,
        email: userData.mail || userData.userPrincipalName,
        name: userData.displayName,
        provider: 'microsoft'
      }
    };
  }

  // GitHub OAuth methods
  getGitHubAuthUrl(state?: string): string {
    const provider = this.providers.get('github');
    if (!provider) throw new Error('GitHub OAuth not configured');

    const params = new URLSearchParams({
      client_id: provider.clientId,
      redirect_uri: provider.redirectUri,
      scope: provider.scopes.join(' '),
      state: state || ''
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  async exchangeGitHubCode(code: string): Promise<{ tokens: OAuthTokens; userInfo: OAuthUserInfo }> {
    const provider = this.providers.get('github');
    if (!provider) throw new Error('GitHub OAuth not configured');

    // Exchange code for tokens
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        code
      })
    });

    if (!tokenResponse.ok) {
      throw new Error(`GitHub token exchange failed: ${tokenResponse.statusText}`);
    }

    const tokenData = await tokenResponse.json() as any;

    // Get user info
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `token ${tokenData.access_token}`,
        'User-Agent': 'MinecraftPanel/1.0.0'
      }
    });

    if (!userResponse.ok) {
      throw new Error(`GitHub user info failed: ${userResponse.statusText}`);
    }

    const userData = await userResponse.json() as any;

    // Get user email (might be private)
    const emailResponse = await fetch('https://api.github.com/user/emails', {
      headers: {
        'Authorization': `token ${tokenData.access_token}`,
        'User-Agent': 'MinecraftPanel/1.0.0'
      }
    });

    let email = userData.email;
    if (!email && emailResponse.ok) {
      const emails = await emailResponse.json() as any[];
      const primaryEmail = emails.find(e => e.primary);
      email = primaryEmail?.email || emails[0]?.email;
    }

    return {
      tokens: {
        accessToken: tokenData.access_token,
        tokenType: tokenData.token_type
      },
      userInfo: {
        id: userData.id.toString(),
        email: email || '',
        name: userData.name || userData.login,
        picture: userData.avatar_url,
        provider: 'github'
      }
    };
  }

  // Token refresh methods
  async refreshGoogleToken(refreshToken: string): Promise<OAuthTokens> {
    const provider = this.providers.get('google');
    if (!provider) throw new Error('Google OAuth not configured');

    const oauth2Client = new google.auth.OAuth2(
      provider.clientId,
      provider.clientSecret,
      provider.redirectUri
    );

    oauth2Client.setCredentials({ refresh_token: refreshToken });
    const { credentials } = await oauth2Client.refreshAccessToken();

    return {
      accessToken: credentials.access_token!,
      refreshToken: credentials.refresh_token || refreshToken,
      expiresAt: credentials.expiry_date ? new Date(credentials.expiry_date) : undefined,
      tokenType: credentials.token_type
    };
  }

  async refreshMicrosoftToken(refreshToken: string): Promise<OAuthTokens> {
    const provider = this.providers.get('microsoft');
    if (!provider) throw new Error('Microsoft OAuth not configured');

    const response = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      })
    });

    if (!response.ok) {
      throw new Error(`Microsoft token refresh failed: ${response.statusText}`);
    }

    const data = await response.json() as any;

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
      tokenType: data.token_type
    };
  }

  // Cloud storage helpers
  async uploadToGoogleDrive(accessToken: string, filename: string, content: Buffer): Promise<string> {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: 'v3', auth });

    const response = await drive.files.create({
      requestBody: {
        name: filename,
        parents: ['appDataFolder'] // Store in app-specific folder
      },
      media: {
        body: content
      }
    });

    return response.data.id!;
  }

  async uploadToOneDrive(accessToken: string, filename: string, content: Buffer): Promise<string> {
    const response = await fetch(`https://graph.microsoft.com/v1.0/me/drive/special/approot:/${filename}:/content`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/octet-stream'
      },
      body: content
    });

    if (!response.ok) {
      throw new Error(`OneDrive upload failed: ${response.statusText}`);
    }

    const data = await response.json() as any;
    return data.id;
  }
}

export default OAuthService;