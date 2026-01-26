import * as vscode from 'vscode';
import { google } from 'googleapis';
import { OAuth2Client, Credentials } from 'google-auth-library';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

export interface AuthStatus {
  authenticated: boolean;
  scopes: string[];
  expiry?: string;
  email?: string;
}

const SECRET_KEY = 'google-workspace-tokens';
const MCP_CREDENTIALS_PATH = path.join(os.homedir(), '.gdrive-mcp', 'credentials.json');

export class GoogleWorkspaceAuth {
  private context: vscode.ExtensionContext;
  private oauth2Client: OAuth2Client | null = null;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  async getAuthStatus(): Promise<AuthStatus> {
    const tokens = await this.context.secrets.get(SECRET_KEY);

    if (!tokens) {
      return { authenticated: false, scopes: [] };
    }

    try {
      const credentials: Credentials = JSON.parse(tokens);

      // Check if token is expired
      const now = Date.now();
      const expiry = credentials.expiry_date;
      const isExpired = expiry ? now >= expiry : false;

      if (isExpired && !credentials.refresh_token) {
        return { authenticated: false, scopes: [] };
      }

      return {
        authenticated: true,
        scopes: credentials.scope?.split(' ') || [],
        expiry: expiry ? new Date(expiry).toISOString() : undefined,
        email: (credentials as any).email
      };
    } catch (error) {
      console.error('Failed to parse stored credentials:', error);
      return { authenticated: false, scopes: [] };
    }
  }

  async ensureAuth(options?: { scopes?: string[] }): Promise<{ success: boolean; error?: string }> {
    const defaultScopes = [
      'https://www.googleapis.com/auth/documents.readonly',
      'https://www.googleapis.com/auth/drive.readonly'
    ];

    const requiredScopes = options?.scopes || defaultScopes;

    // Check current auth status
    const status = await this.getAuthStatus();

    if (status.authenticated) {
      // Check if we have all required scopes
      const hasAllScopes = requiredScopes.every(scope =>
        status.scopes.includes(scope)
      );

      if (hasAllScopes) {
        // Try to use existing credentials
        const client = await this.getAuthClient();
        if (client) {
          return { success: true };
        }
      }
    }

    // Need to authenticate - prompt user to import or configure
    const action = await vscode.window.showWarningMessage(
      'Google Workspace authentication required',
      'Import from MCP',
      'Configure OAuth',
      'Cancel'
    );

    if (action === 'Import from MCP') {
      const importResult = await this.importMcpCredentials();
      if (importResult.imported) {
        return { success: true };
      }
      return { success: false, error: importResult.error };
    } else if (action === 'Configure OAuth') {
      return {
        success: false,
        error: 'OAuth configuration not yet implemented. Please use "Import from MCP" if you have gdrive-mcp configured, or run the DevEx Service Bridge setup wizard.'
      };
    }

    return { success: false, error: 'Authentication cancelled by user' };
  }

  async importMcpCredentials(): Promise<{ imported: boolean; error?: string }> {
    try {
      // Check if MCP credentials exist
      if (!fs.existsSync(MCP_CREDENTIALS_PATH)) {
        return {
          imported: false,
          error: `MCP credentials not found at ${MCP_CREDENTIALS_PATH}. Please configure gdrive-mcp first.`
        };
      }

      const credentialsJson = fs.readFileSync(MCP_CREDENTIALS_PATH, 'utf-8');
      const credentials = JSON.parse(credentialsJson);

      // Validate structure
      if (!credentials.access_token && !credentials.refresh_token) {
        return {
          imported: false,
          error: 'Invalid MCP credentials format: missing access_token and refresh_token'
        };
      }

      // Store in SecretStorage
      await this.context.secrets.store(SECRET_KEY, credentialsJson);

      vscode.window.showInformationMessage(
        'Google Workspace credentials imported successfully from MCP'
      );

      return { imported: true };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      return {
        imported: false,
        error: `Failed to import MCP credentials: ${errorMsg}`
      };
    }
  }

  async getAuthClient(): Promise<OAuth2Client | null> {
    if (this.oauth2Client) {
      return this.oauth2Client;
    }

    const tokens = await this.context.secrets.get(SECRET_KEY);
    if (!tokens) {
      return null;
    }

    try {
      const credentials: Credentials = JSON.parse(tokens);

      // Create OAuth2 client (client ID/secret not needed for API calls with existing tokens)
      const oauth2Client = new google.auth.OAuth2();
      oauth2Client.setCredentials(credentials);

      // Auto-refresh if we have a refresh token
      if (credentials.refresh_token) {
        oauth2Client.on('tokens', async (newTokens) => {
          // Update stored credentials with new access token
          const updatedCredentials = {
            ...credentials,
            ...newTokens
          };
          await this.context.secrets.store(SECRET_KEY, JSON.stringify(updatedCredentials));
        });
      }

      this.oauth2Client = oauth2Client;
      return oauth2Client;
    } catch (error) {
      console.error('Failed to create OAuth client:', error);
      return null;
    }
  }

  async clearAuth(): Promise<void> {
    await this.context.secrets.delete(SECRET_KEY);
    this.oauth2Client = null;
  }
}
