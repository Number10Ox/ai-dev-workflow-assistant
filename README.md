# DevEx Service Bridge

A VS Code extension that bridges external developer services (issue trackers, documentation platforms, etc.) into a unified in-editor experience.

## Features

- **Issue Tracking Integration**: Create and manage issues via pluggable providers (Linear, Jira, etc.)
- **Workflow Rules**: Load and apply project-specific workflow rules from `.llms/project-rules.md`
- **Google Drive Integration**: Access project documentation via MCP server

## Monorepo Structure

```
packages/
├── core/                    # Main VS Code extension
└── linear-provider/         # Linear issue tracker provider
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Settings

Copy the settings template:
```bash
cp .vscode/settings.template.json .vscode/settings.json
```

Edit `.vscode/settings.json` and add your API keys.

### 3. Build

```bash
npm run compile
```

### 4. Run in Development

Press F5 in VS Code to launch the Extension Development Host.

Use **"Run All Extensions"** from the debug dropdown to test with all provider extensions.

## Issue Tracker Providers

### Linear Provider

1. Get your Linear API key from [Linear Settings > API](https://linear.app/settings/api)
2. Add to VS Code settings:
   ```json
   {
     "linearTrackerProvider.apiKey": "lin_api_xxxxx"
   }
   ```

## Google Drive MCP Server (Optional)

To access Google Docs/Sheets from Claude, set up the `@isaacphi/mcp-gdrive` MCP server.

### 1. Create Google Cloud OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable APIs:
   - Google Drive API
   - Google Sheets API
   - Google Docs API
4. Go to **Credentials** > **Create Credentials** > **OAuth Client ID**
5. Select **Desktop App**
6. Download the JSON file

### 2. Configure MCP Server

Add to your Claude Code settings (`~/.claude.json` or VS Code settings):

```json
{
  "mcpServers": {
    "gdrive": {
      "command": "npx",
      "args": ["-y", "@isaacphi/mcp-gdrive"],
      "env": {
        "GDRIVE_CREDS_DIR": "/path/to/credentials/dir",
        "CLIENT_ID": "your-client-id.apps.googleusercontent.com",
        "CLIENT_SECRET": "your-client-secret"
      }
    }
  }
}
```

### 3. Authenticate

Run the MCP server once to complete OAuth flow:
```bash
GDRIVE_CREDS_DIR=/path/to/creds CLIENT_ID=xxx CLIENT_SECRET=xxx npx @isaacphi/mcp-gdrive
```

This opens a browser for Google authentication. Credentials are saved for future use.

### Available MCP Tools

- `gdrive_search` - Search for files in Google Drive
- `gdrive_read_file` - Read file contents (Docs auto-convert to Markdown)
- `gsheets_read` - Read spreadsheet data
- `gsheets_update_cell` - Update spreadsheet cells

## Commands

- **Create Issue** - Create an issue using the configured tracker provider
- **Reload Workflow Rules** - Reload rules from `.llms/project-rules.md`
- **View Project Workflow Rules** - Open the project rules file

## Development

```bash
# Build all packages
npm run compile

# Build specific package
npm run compile:core
npm run compile:linear

# Watch mode
npm run watch
```

## License

MIT
