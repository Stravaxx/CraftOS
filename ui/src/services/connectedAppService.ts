import { config } from '../config';

export interface ConnectedApp {
  id: string;
  provider: 'curseforge' | 'modrinth' | 'google' | 'microsoft' | 'github';
  scope?: string;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface CreateConnectedAppData {
  provider: 'curseforge' | 'modrinth' | 'google' | 'microsoft' | 'github';
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
  scope?: string;
}

export interface UpdateConnectedAppData {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  scope?: string;
}

class ConnectedAppService {
  private baseUrl = `${config.apiUrl}/api/connected-apps`;

  async getConnectedApps(): Promise<ConnectedApp[]> {
    const response = await fetch(this.baseUrl, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get connected apps: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async createConnectedApp(data: CreateConnectedAppData): Promise<ConnectedApp> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to create connected app: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async updateConnectedApp(id: string, data: UpdateConnectedAppData): Promise<ConnectedApp> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to update connected app: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async deleteConnectedApp(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete connected app: ${response.statusText}`);
    }
  }

  // OAuth methods
  async getOAuthProviders(): Promise<Array<{ id: string; name: string }>> {
    const response = await fetch(`${config.apiUrl}/api/auth/oauth/providers`);

    if (!response.ok) {
      throw new Error(`Failed to get OAuth providers: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async getOAuthUrl(provider: string, state?: string): Promise<{ authUrl: string }> {
    const params = new URLSearchParams();
    if (state) params.append('state', state);

    const response = await fetch(`${config.apiUrl}/api/auth/oauth/${provider}/url?${params}`);

    if (!response.ok) {
      throw new Error(`Failed to get OAuth URL: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async connectOAuthAccount(provider: string, code: string): Promise<any> {
    const response = await fetch(`${config.apiUrl}/api/auth/oauth/connect`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ provider, code }),
    });

    if (!response.ok) {
      throw new Error(`Failed to connect OAuth account: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async disconnectOAuthAccount(provider: string): Promise<void> {
    const response = await fetch(`${config.apiUrl}/api/auth/oauth/${provider}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to disconnect OAuth account: ${response.statusText}`);
    }
  }

  async getConnectedOAuthAccounts(): Promise<any[]> {
    const response = await fetch(`${config.apiUrl}/api/auth/oauth/accounts`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get connected OAuth accounts: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }
}

export const connectedAppService = new ConnectedAppService();