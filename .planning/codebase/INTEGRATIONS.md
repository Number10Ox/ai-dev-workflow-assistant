# External Integrations

**Analysis Date:** 2026-01-24

## APIs & External Services

**Issue Tracking:**
- Linear - Issue creation, retrieval, updating, listing
  - SDK/Client: @linear/sdk 7.0.0
  - Auth: Linear API key (linearTrackerProvider.apiKey)
  - Implementation: `packages/linear-provider/src/linearTracker.ts`
  - Interface exported from `packages/linear-provider/src/extension.ts`
  - Operations: createIssue, updateIssue, getIssue, listIssues

**Planned/Future Integrations:**
- Jira - Referenced in provider registry but not yet implemented (`packages/core/src/issues/providerRegistry.ts`, line 8)
- GitHub Issues - Referenced in provider registry but not yet implemented (`packages/core/src/issues/providerRegistry.ts`, line 9)

## Data Storage

**Databases:**
- Not applicable - extension does not manage persistent database

**File Storage:**
- Local filesystem only
  - VS Code workspace folder for project-specific rules (`.llms/project-rules.md`)
  - User home directory for personal rules (`~/.llms/personal-rules.md`)
  - Credentials directory for Google Drive OAuth (`~/.gdrive-mcp/`)

**Caching:**
- None detected - request-response model

## Authentication & Identity

**Auth Provider:**
- Linear API - Custom implementation via Linear SDK
  - Configuration: VS Code settings (`linearTrackerProvider.apiKey`)
  - API key validation: Checked at configuration time in `packages/linear-provider/src/extension.ts` (line 9-18)

**Google Cloud OAuth:**
- Provider: Google Cloud Console
  - Credentials type: OAuth 2.0 (Desktop Application)
  - Used for Google Drive MCP integration (`packages/core/src/setup/setupWizard.ts`)
  - Credentials storage: `~/.gdrive-mcp/gcp-oauth.keys.json`
  - Flow: Browser-based OAuth authorization via `@isaacphi/mcp-gdrive` MCP server

## Monitoring & Observability

**Error Tracking:**
- None - errors logged to VS Code console

**Logs:**
- Console logging via Node.js `console` API
  - Error logging in setup wizard and extension activation (`packages/core/src/extension.ts`, lines 77, 88, 92)
  - Info logging for provider discovery and initialization (`packages/linear-provider/src/extension.ts`, lines 7, 15, 30)

## CI/CD & Deployment

**Hosting:**
- VS Code Marketplace (extension distribution)
- Published as extension package via vscode publishing tools

**CI Pipeline:**
- Not detected - no CI configuration files found

## Environment Configuration

**Required env vars:**
- `GDRIVE_CREDS_DIR` - Directory path for Google Drive OAuth credentials (used by @isaacphi/mcp-gdrive)
  - Set in MCP server config: `packages/core/src/setup/setupWizard.ts`, line 272
  - Directory created at `~/.gdrive-mcp` by setup wizard

**Optional env vars:**
- `HOME` or `USERPROFILE` - User home directory for loading personal workflow rules (`packages/core/src/extension.ts`, lines 82-83)

**Secrets location:**
- VS Code global settings: `linearTrackerProvider.apiKey`
- Claude configuration: `~/.claude.json` (for MCP server configuration)
- Google Drive MCP credentials: `~/.gdrive-mcp/gcp-oauth.keys.json` (local filesystem)

## Webhooks & Callbacks

**Incoming:**
- None detected

**Outgoing:**
- None detected

## Google Drive MCP Integration

**Purpose:**
- Access Google Docs and Google Sheets from Claude via Model Context Protocol
- Enables Claude to read and write project documentation

**Setup Process:**
- Configured in `packages/core/src/setup/setupWizard.ts` (lines 148-293)
- Steps:
  1. User downloads OAuth JSON credentials from Google Cloud Console
  2. Setup wizard copies credentials to `~/.gdrive-mcp/gcp-oauth.keys.json`
  3. Claude config updated at `~/.claude.json` with MCP server configuration
  4. User runs `npx @isaacphi/mcp-gdrive` for initial OAuth authentication
  5. MCP server stores auth tokens for subsequent use

**Available Tools:**
- `gdrive_search` - Search for files in Google Drive
- `gdrive_read_file` - Read file contents (auto-converts Docs to Markdown)
- `gsheets_read` - Read spreadsheet data
- `gsheets_update_cell` - Update spreadsheet cells

**Configuration Structure:**
```json
{
  "mcpServers": {
    "gdrive": {
      "command": "npx",
      "args": ["-y", "@isaacphi/mcp-gdrive"],
      "env": {
        "GDRIVE_CREDS_DIR": "/Users/[username]/.gdrive-mcp"
      }
    }
  }
}
```

---

*Integration audit: 2026-01-24*
