import * as vscode from 'vscode';
import { GoogleWorkspaceAuth, AuthStatus } from './auth';
import { DocsApi, GoogleDocContent, DocumentInfo } from './docsApi';
import { DriveApi, FetchedFile } from './driveApi';

export interface AvailabilityResult {
  available: boolean;
  error?: string;
  setupInstructions?: string;
}

export interface GoogleWorkspaceProviderAPI {
  checkAvailability(): Promise<AvailabilityResult>;

  auth: {
    getAuthStatus(): Promise<AuthStatus>;
    ensureAuth(options?: { scopes?: string[] }): Promise<{ success: boolean; error?: string }>;
    importMcpCredentials?(): Promise<{ imported: boolean; error?: string }>;
  };

  docs: {
    readDocument(docId: string): Promise<GoogleDocContent>;
    getDocumentInfo(docId: string): Promise<DocumentInfo>;
  };

  drive: {
    fetchFile(fileId: string): Promise<FetchedFile>;
    fetchByUrl(url: string): Promise<FetchedFile>;
  };

  capabilities: {
    version: string;
    features: string[];
    providerId: string;
  };
}

export class GoogleWorkspaceProvider implements GoogleWorkspaceProviderAPI {
  private authManager: GoogleWorkspaceAuth;

  constructor(context: vscode.ExtensionContext) {
    this.authManager = new GoogleWorkspaceAuth(context);
  }

  async checkAvailability(): Promise<AvailabilityResult> {
    const status = await this.authManager.getAuthStatus();

    if (!status.authenticated) {
      return {
        available: false,
        error: 'Not authenticated',
        setupInstructions: [
          'To use Google Workspace integration:',
          '',
          '1. Import existing MCP credentials:',
          '   - Ensure gdrive-mcp is configured (~/.gdrive-mcp/credentials.json exists)',
          '   - Run command: "Google Workspace: Import MCP Credentials"',
          '',
          '2. Or configure OAuth directly:',
          '   - Run command: "DevEx Service Bridge: Setup Wizard"',
          '   - Follow OAuth setup instructions',
          '',
          'Required scopes:',
          '  - https://www.googleapis.com/auth/documents.readonly',
          '  - https://www.googleapis.com/auth/drive.readonly'
        ].join('\n')
      };
    }

    return { available: true };
  }

  // Auth namespace
  public auth = {
    getAuthStatus: async (): Promise<AuthStatus> => {
      return this.authManager.getAuthStatus();
    },

    ensureAuth: async (options?: { scopes?: string[] }): Promise<{ success: boolean; error?: string }> => {
      return this.authManager.ensureAuth(options);
    },

    importMcpCredentials: async (): Promise<{ imported: boolean; error?: string }> => {
      return this.authManager.importMcpCredentials();
    }
  };

  // Docs namespace
  public docs = {
    readDocument: async (docId: string): Promise<GoogleDocContent> => {
      const authClient = await this.authManager.getAuthClient();
      if (!authClient) {
        throw new Error('Not authenticated. Call auth.ensureAuth() first.');
      }

      const docsApi = new DocsApi(authClient);
      return docsApi.readDocument(docId);
    },

    getDocumentInfo: async (docId: string): Promise<DocumentInfo> => {
      const authClient = await this.authManager.getAuthClient();
      if (!authClient) {
        throw new Error('Not authenticated. Call auth.ensureAuth() first.');
      }

      const docsApi = new DocsApi(authClient);
      return docsApi.getDocumentInfo(docId);
    }
  };

  // Drive namespace
  public drive = {
    fetchFile: async (fileId: string): Promise<FetchedFile> => {
      const authClient = await this.authManager.getAuthClient();
      if (!authClient) {
        throw new Error('Not authenticated. Call auth.ensureAuth() first.');
      }

      const driveApi = new DriveApi(authClient);
      return driveApi.fetchFile(fileId);
    },

    fetchByUrl: async (url: string): Promise<FetchedFile> => {
      const authClient = await this.authManager.getAuthClient();
      if (!authClient) {
        throw new Error('Not authenticated. Call auth.ensureAuth() first.');
      }

      const driveApi = new DriveApi(authClient);
      return driveApi.fetchByUrl(url);
    }
  };

  // Capabilities for version and feature detection
  public capabilities = {
    version: '1.0.0',
    providerId: 'gworkspace-provider',
    features: [
      'docs.readDocument',
      'docs.getDocumentInfo',
      'drive.fetchFile',
      'drive.fetchByUrl',
      'auth.getAuthStatus',
      'auth.ensureAuth',
      'auth.importMcpCredentials'
    ]
  };
}
