import * as vscode from 'vscode';
import { GoogleWorkspaceProvider, GoogleWorkspaceProviderAPI } from './googleWorkspaceProvider';

export function activate(context: vscode.ExtensionContext): GoogleWorkspaceProviderAPI {
  console.log('Google Workspace Provider extension activating...');

  const provider = new GoogleWorkspaceProvider(context);

  // Register command to import MCP credentials
  const importMcpCommand = vscode.commands.registerCommand(
    'gworkspace-provider.importMcpCredentials',
    async () => {
      const result = await provider.auth.importMcpCredentials!();

      if (result.imported) {
        vscode.window.showInformationMessage(
          'Google Workspace credentials imported successfully'
        );
      } else {
        vscode.window.showErrorMessage(
          `Failed to import credentials: ${result.error}`
        );
      }
    }
  );

  context.subscriptions.push(importMcpCommand);

  console.log('Google Workspace Provider extension activated');

  // Return API for other extensions
  return provider;
}

export function deactivate() {
  console.log('Google Workspace Provider extension deactivating...');
}
