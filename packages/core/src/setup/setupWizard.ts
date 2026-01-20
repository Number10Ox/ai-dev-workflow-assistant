import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

interface SetupStatus {
  linearConfigured: boolean;
  gdriveConfigured: boolean;
}

export async function runSetupWizard(): Promise<void> {
  const status = await checkSetupStatus();

  // Welcome message
  const welcomeChoice = await vscode.window.showInformationMessage(
    'Welcome to Dev Workflow Assistant Setup! This wizard will help you configure integrations.',
    'Start Setup',
    'View Status',
    'Cancel'
  );

  if (welcomeChoice === 'Cancel' || !welcomeChoice) {
    return;
  }

  if (welcomeChoice === 'View Status') {
    await showStatus(status);
    return;
  }

  // Step 1: Linear Setup
  await setupLinear(status);

  // Step 2: Google Drive MCP Setup
  await setupGoogleDriveMCP(status);

  // Final status
  const finalStatus = await checkSetupStatus();
  await showStatus(finalStatus);
}

async function checkSetupStatus(): Promise<SetupStatus> {
  // Check Linear
  const linearApiKey = vscode.workspace
    .getConfiguration('linearTrackerProvider')
    .get<string>('apiKey');
  const linearConfigured = !!linearApiKey && linearApiKey.length > 0;

  // Check Google Drive MCP
  const gdriveConfigured = await checkGDriveMCPConfigured();

  return { linearConfigured, gdriveConfigured };
}

async function checkGDriveMCPConfigured(): Promise<boolean> {
  const claudeConfigPath = path.join(os.homedir(), '.claude.json');

  if (!fs.existsSync(claudeConfigPath)) {
    return false;
  }

  try {
    const config = JSON.parse(fs.readFileSync(claudeConfigPath, 'utf8'));
    return !!(config.mcpServers && config.mcpServers.gdrive);
  } catch {
    return false;
  }
}

async function showStatus(status: SetupStatus): Promise<void> {
  const linearStatus = status.linearConfigured ? '✓ Configured' : '✗ Not configured';
  const gdriveStatus = status.gdriveConfigured ? '✓ Configured' : '✗ Not configured';

  const message = `Dev Workflow Assistant Status:

• Linear Integration: ${linearStatus}
• Google Drive MCP: ${gdriveStatus}`;

  const choice = await vscode.window.showInformationMessage(
    message,
    'Configure Missing',
    'Close'
  );

  if (choice === 'Configure Missing') {
    if (!status.linearConfigured) {
      await setupLinear(status);
    }
    if (!status.gdriveConfigured) {
      await setupGoogleDriveMCP(status);
    }
  }
}

async function setupLinear(status: SetupStatus): Promise<void> {
  if (status.linearConfigured) {
    const reconfigure = await vscode.window.showInformationMessage(
      'Linear is already configured. Do you want to reconfigure?',
      'Reconfigure',
      'Skip'
    );
    if (reconfigure !== 'Reconfigure') {
      return;
    }
  }

  const choice = await vscode.window.showInformationMessage(
    'Step 1: Linear Integration\n\nYou need a Linear API key to create issues.',
    'Get API Key',
    'Enter API Key',
    'Skip'
  );

  if (choice === 'Get API Key') {
    await vscode.env.openExternal(vscode.Uri.parse('https://linear.app/settings/api'));
    await vscode.window.showInformationMessage(
      'Create a new API key in Linear, then come back and click "Enter API Key".',
      'Enter API Key'
    );
  }

  if (choice === 'Enter API Key' || choice === 'Get API Key') {
    const apiKey = await vscode.window.showInputBox({
      prompt: 'Enter your Linear API key',
      password: true,
      placeHolder: 'lin_api_xxxxx',
      validateInput: (value) => {
        if (!value) {
          return 'API key is required';
        }
        if (!value.startsWith('lin_api_')) {
          return 'Linear API keys start with "lin_api_"';
        }
        return null;
      }
    });

    if (apiKey) {
      await vscode.workspace
        .getConfiguration('linearTrackerProvider')
        .update('apiKey', apiKey, vscode.ConfigurationTarget.Global);

      vscode.window.showInformationMessage('Linear API key saved successfully!');
    }
  }
}

async function setupGoogleDriveMCP(status: SetupStatus): Promise<void> {
  if (status.gdriveConfigured) {
    const reconfigure = await vscode.window.showInformationMessage(
      'Google Drive MCP is already configured. Do you want to reconfigure?',
      'Reconfigure',
      'Skip'
    );
    if (reconfigure !== 'Reconfigure') {
      return;
    }
  }

  const choice = await vscode.window.showInformationMessage(
    'Step 2: Google Drive Integration\n\nThis allows Claude to read/write Google Docs and Sheets.',
    'Setup Google Drive',
    'Skip'
  );

  if (choice !== 'Setup Google Drive') {
    return;
  }

  // Step 2a: Google Cloud Console
  const gcpChoice = await vscode.window.showInformationMessage(
    'First, you need OAuth credentials from Google Cloud Console.\n\n' +
    '1. Create a project (or use existing)\n' +
    '2. Enable Drive API, Sheets API, Docs API\n' +
    '3. Create OAuth Client ID (Desktop App)\n' +
    '4. Download the JSON credentials',
    'Open Google Cloud Console',
    'I have credentials',
    'Cancel'
  );

  if (gcpChoice === 'Open Google Cloud Console') {
    await vscode.env.openExternal(
      vscode.Uri.parse('https://console.cloud.google.com/apis/credentials')
    );

    const ready = await vscode.window.showInformationMessage(
      'After creating OAuth credentials and downloading the JSON file, click Continue.',
      'Continue',
      'Cancel'
    );

    if (ready !== 'Continue') {
      return;
    }
  } else if (gcpChoice === 'Cancel') {
    return;
  }

  // Get Client ID
  const clientId = await vscode.window.showInputBox({
    prompt: 'Enter your OAuth Client ID',
    placeHolder: 'xxxx.apps.googleusercontent.com',
    validateInput: (value) => {
      if (!value) {
        return 'Client ID is required';
      }
      if (!value.includes('.apps.googleusercontent.com')) {
        return 'Client ID should end with .apps.googleusercontent.com';
      }
      return null;
    }
  });

  if (!clientId) {
    return;
  }

  // Get Client Secret
  const clientSecret = await vscode.window.showInputBox({
    prompt: 'Enter your OAuth Client Secret',
    password: true,
    placeHolder: 'GOCSPX-xxxxx'
  });

  if (!clientSecret) {
    return;
  }

  // Credentials directory
  const defaultCredsDir = path.join(os.homedir(), '.gdrive-mcp');
  const credsDir = await vscode.window.showInputBox({
    prompt: 'Where should credentials be stored?',
    value: defaultCredsDir,
    validateInput: (value) => {
      if (!value) {
        return 'Path is required';
      }
      return null;
    }
  });

  if (!credsDir) {
    return;
  }

  // Create credentials directory if it doesn't exist
  if (!fs.existsSync(credsDir)) {
    fs.mkdirSync(credsDir, { recursive: true });
  }

  // Update Claude config
  const claudeConfigPath = path.join(os.homedir(), '.claude.json');
  let claudeConfig: Record<string, unknown> = {};

  if (fs.existsSync(claudeConfigPath)) {
    try {
      claudeConfig = JSON.parse(fs.readFileSync(claudeConfigPath, 'utf8'));
    } catch {
      // Start fresh if invalid
    }
  }

  if (!claudeConfig.mcpServers) {
    claudeConfig.mcpServers = {};
  }

  (claudeConfig.mcpServers as Record<string, unknown>).gdrive = {
    command: 'npx',
    args: ['-y', '@isaacphi/mcp-gdrive'],
    env: {
      GDRIVE_CREDS_DIR: credsDir,
      CLIENT_ID: clientId,
      CLIENT_SECRET: clientSecret
    }
  };

  fs.writeFileSync(claudeConfigPath, JSON.stringify(claudeConfig, null, 2));

  // Prompt to authenticate
  const authChoice = await vscode.window.showInformationMessage(
    'Configuration saved! You need to authenticate with Google once.\n\n' +
    'Run this in terminal to complete setup:\n' +
    `GDRIVE_CREDS_DIR="${credsDir}" CLIENT_ID="${clientId}" CLIENT_SECRET="${clientSecret}" npx @isaacphi/mcp-gdrive`,
    'Copy Command',
    'Done'
  );

  if (authChoice === 'Copy Command') {
    const command = `GDRIVE_CREDS_DIR="${credsDir}" CLIENT_ID="${clientId}" CLIENT_SECRET="${clientSecret}" npx @isaacphi/mcp-gdrive`;
    await vscode.env.clipboard.writeText(command);
    vscode.window.showInformationMessage('Command copied to clipboard! Paste in terminal to authenticate.');
  }
}
