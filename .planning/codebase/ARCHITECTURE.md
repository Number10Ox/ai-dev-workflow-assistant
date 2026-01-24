# Architecture

**Analysis Date:** 2026-01-24

## Pattern Overview

**Overall:** Plugin-based modular architecture with a core extension that acts as a host and provider extensions that implement specific integrations.

**Key Characteristics:**
- VS Code extension as the primary platform
- Plugin discovery and registry pattern for issue tracker providers
- Separation of core concerns (UI, commands, setup) from provider-specific logic
- Extension-to-extension communication via exported APIs
- Monorepo structure with workspace-scoped packages

## Layers

**Extension Activation Layer:**
- Purpose: Initialize the extension, register commands, and establish provider communication
- Location: `packages/core/src/extension.ts`
- Contains: VS Code command registrations, workflow rule loading, extension activation logic
- Depends on: VS Code API, IssueTrackerRegistry, setup wizard
- Used by: VS Code runtime

**Provider Registry & Discovery Layer:**
- Purpose: Discover available issue tracker providers and expose them for selection/use
- Location: `packages/core/src/issues/providerRegistry.ts`
- Contains: Provider discovery logic, extension API validation, provider selection UI
- Depends on: VS Code API, IssueTracker interface
- Used by: Extension layer for provider access

**Provider Interface & Contracts Layer:**
- Purpose: Define the contract that all issue tracker implementations must fulfill
- Location: `packages/core/src/issues/tracker.ts` and `packages/linear-provider/src/linearTracker.ts`
- Contains: IssueTracker interface, Issue data model
- Depends on: Nothing (pure contracts)
- Used by: Core extension, all provider implementations

**Setup & Configuration Layer:**
- Purpose: Guide users through integration setup (Linear API, Google Drive MCP)
- Location: `packages/core/src/setup/setupWizard.ts`
- Contains: Multi-step setup flows, configuration validation, file system operations
- Depends on: VS Code API, Node.js fs/path, vscode workspace configuration
- Used by: Extension activation layer

**Provider Implementation Layer:**
- Purpose: Implement issue tracker operations using a specific service (Linear)
- Location: `packages/linear-provider/src/linearTracker.ts`
- Contains: LinearTracker class, Linear API client initialization, issue mapping logic
- Depends on: @linear/sdk, IssueTracker interface
- Used by: Linear provider extension

**Provider Activation Layer:**
- Purpose: Activate provider and expose its API to consuming extensions
- Location: `packages/linear-provider/src/extension.ts`
- Contains: Provider instantiation, API export, configuration change listeners
- Depends on: VS Code API, LinearTracker implementation
- Used by: VS Code runtime and core extension registry

## Data Flow

**Issue Creation Flow:**

1. User invokes "Create Issue" command via VS Code command palette
2. `extension.ts` registerCommand handler (line 38-56) intercepts the request
3. IssueTrackerRegistry.selectProvider() (line 39) displays available providers
4. User selects a provider (or single provider auto-selected)
5. User prompted for issue title and description via input boxes
6. Core extension calls tracker.createIssue(title, description)
7. LinearTracker.createIssue() (lines 27-46 in linearTracker.ts):
   - Fetches first team from Linear workspace
   - Calls Linear API client.createIssue()
   - Maps Linear issue response to Issue interface
8. Issue created in Linear, URL displayed to user

**Provider Discovery Flow:**

1. Extension activates, calls trackerRegistry.discoverProviders() (line 18 in extension.ts)
2. Registry iterates KNOWN_PROVIDERS list (providerRegistry.ts lines 4-10)
3. For each provider ID, calls vscode.extensions.getExtension()
4. If extension exists and not active, activates it
5. Validates exported API matches IssueTracker interface contract
6. Stores successfully validated providers in Map

**Configuration State Flow:**

1. Setup wizard runs, user enters Linear API key
2. Configuration saved to VS Code workspace config (setupWizard.ts line 140-141)
   - Target: vscode.ConfigurationTarget.Global (user-level settings)
   - Key: linearTrackerProvider.apiKey
3. Linear provider extension listens for config changes (extension.ts lines 21-37)
4. When config changes, reinitializes LinearTracker with new key
5. Registry can access provider at any time via getProvider()

## Key Abstractions

**IssueTracker Interface:**
- Purpose: Contract for all issue tracking implementations
- Examples: `packages/core/src/issues/tracker.ts`, `packages/linear-provider/src/linearTracker.ts`
- Pattern: Strategy pattern - allows swappable implementations
- Methods: createIssue(), updateIssue(), getIssue(), listIssues()

**LinearTracker Class:**
- Purpose: Concrete implementation of IssueTracker for Linear API
- Examples: `packages/linear-provider/src/linearTracker.ts`
- Pattern: Adapter pattern - wraps Linear SDK and transforms responses
- Maps Linear issue fields (state.name, assignee.id, labels.nodes) to Issue interface fields

**IssueTrackerRegistry:**
- Purpose: Manages provider lifecycle and selection
- Examples: `packages/core/src/issues/providerRegistry.ts`
- Pattern: Registry pattern with lazy activation
- Provides: discoverProviders(), getProvider(), selectProvider(), getAvailableProviders()

**Setup Wizard:**
- Purpose: Orchestrates multi-step configuration
- Examples: `packages/core/src/setup/setupWizard.ts`
- Pattern: Wizard/step-by-step flow
- Handles: Status checking, user prompts, file operations, config updates

## Entry Points

**Core Extension Entry Point:**
- Location: `packages/core/src/extension.ts`
- Triggers: VS Code activation (onStartupFinished or on-demand for commands)
- Responsibilities:
  - Load workflow rules from `.llms/project-rules.md` and `~/.llms/personal-rules.md`
  - Initialize IssueTrackerRegistry and discover providers
  - Register 5 commands: helloWorld, loadRules, viewRules, createIssue, setupWizard
  - Manage command lifecycle via context.subscriptions

**Linear Provider Entry Point:**
- Location: `packages/linear-provider/src/extension.ts`
- Triggers: onStartupFinished activation event
- Responsibilities:
  - Read Linear API key from configuration
  - Instantiate LinearTracker
  - Export IssueTracker interface for consumption by other extensions
  - Listen for API key configuration changes and reinitialize

## Error Handling

**Strategy:** Hierarchical error handling with user-facing messages

**Patterns:**

- **Provider Discovery Errors** (providerRegistry.ts lines 41-43): Caught and logged, gracefully continues to next provider
- **Issue Creation Errors** (extension.ts lines 50-55): Caught and displayed to user via error message box
- **Configuration Errors** (setupWizard.ts lines 241-245): Validated before saving, shows error if invalid
- **File System Errors** (setupWizard.ts lines 247-250): Caught with try/catch, user shown descriptive message
- **Linear API Errors** (linearTracker.ts lines 30-31, 40-41, 55-56, 64-65): Thrown as Error objects with descriptive messages

**Missing Error Recovery:**
- No retry logic for failed API calls
- No fallback providers if primary fails
- Linear API errors shown raw to user (not user-friendly)

## Cross-Cutting Concerns

**Logging:** Uses console.log/console.error throughout:
- Provider discovery: providerRegistry.ts lines 19, 25, 37, 42, 46
- Extension lifecycle: extension.ts lines 11, 76, 88, 92
- Setup wizard: setupWizard.ts logs at info/error level implicitly
- NOT using structured logging library

**Validation:**
- API key format validation in setupWizard.ts (lines 127-135)
- Provider interface validation in providerRegistry.ts (lines 49-60)
- OAuth credentials validation in setupWizard.ts (lines 241-245)
- Linear API response validation (lines 40-41, 55-56 in linearTracker.ts)

**Authentication:**
- Linear API key stored in VS Code workspace settings (encrypted on disk)
- Google Drive OAuth credentials stored in `~/.gdrive-mcp/gcp-oauth.keys.json`
- No in-memory credential caching
- Configuration listeners trigger reinitialization on changes

---

*Architecture analysis: 2026-01-24*
