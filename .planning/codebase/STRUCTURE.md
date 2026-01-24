# Codebase Structure

**Analysis Date:** 2026-01-24

## Directory Layout

```
dev-workflow-assistant-monorepo/
├── packages/                           # Monorepo workspace packages
│   ├── core/                           # Main VS Code extension (host)
│   │   ├── src/
│   │   │   ├── extension.ts            # Extension entry, command registration
│   │   │   ├── issues/
│   │   │   │   ├── tracker.ts          # IssueTracker interface definition
│   │   │   │   └── providerRegistry.ts # Provider discovery & management
│   │   │   ├── setup/
│   │   │   │   └── setupWizard.ts      # Setup wizard orchestration
│   │   │   └── test/
│   │   │       └── extension.test.ts   # Test suite (placeholder)
│   │   ├── dist/                       # Compiled output (generated)
│   │   ├── package.json                # Core extension manifest
│   │   ├── tsconfig.json               # TypeScript configuration
│   │   └── webpack.config.js           # Webpack bundling config
│   │
│   └── linear-provider/                # Linear issue tracker provider
│       ├── src/
│       │   ├── extension.ts            # Provider entry, API export
│       │   └── linearTracker.ts        # Linear API adapter implementation
│       ├── dist/                       # Compiled output (generated)
│       ├── package.json                # Provider extension manifest
│       ├── tsconfig.json               # TypeScript configuration
│       └── webpack.config.js           # Webpack bundling config
│
├── .planning/                          # GSD planning documentation
│   └── codebase/                       # Codebase analysis documents
│
├── .llms/                              # LLM context files
├── .claude/                            # Claude configuration
├── .vscode/                            # VS Code settings
├── package.json                        # Root monorepo manifest
├── eslint.config.mjs                   # Shared ESLint configuration
├── README.md                           # Project documentation
└── create-issues.sh                    # Utility scripts
```

## Directory Purposes

**packages/**
- Purpose: Root directory for monorepo workspaces
- Contains: Two npm workspaces (core extension, provider extensions)
- Configured via: Root `package.json` workspaces field

**packages/core/**
- Purpose: Main VS Code extension - provides UI, commands, and plugin infrastructure
- Contains: Extension manifest, TypeScript source, tests, build config
- Key responsibility: Acts as host for discovery and execution of provider commands
- Main entry point: `src/extension.ts` → `dist/extension.js`

**packages/core/src/**
- Purpose: TypeScript source code directory
- Contains: Extension activation logic, provider registry, setup wizard
- Compiled to: `packages/core/dist/` via webpack

**packages/core/src/issues/**
- Purpose: Provider discovery and interface contracts
- Contains:
  - `tracker.ts`: IssueTracker interface (defines contract)
  - `providerRegistry.ts`: Registry for discovering and managing providers
- Pattern: Dependency inversion - core defines interface, providers implement

**packages/core/src/setup/**
- Purpose: User setup and configuration flows
- Contains: Multi-step wizard for Linear API key and Google Drive MCP setup
- Used by: setupWizard command registered in extension.ts

**packages/core/src/test/**
- Purpose: Test files for core extension
- Contains: Basic test suite scaffold (currently placeholder)
- Runner: VS Code Test CLI via `npm test`

**packages/linear-provider/**
- Purpose: Issue tracker implementation for Linear
- Contains: Linear SDK integration, issue mapping logic
- Main entry point: `src/extension.ts` → `dist/extension.js`
- Activation: `onStartupFinished` event - loads automatically

**packages/linear-provider/src/**
- Purpose: Linear provider implementation
- Contains:
  - `extension.ts`: Activates provider, exports IssueTracker API
  - `linearTracker.ts`: Adapter wrapping Linear SDK
- Compiled to: `packages/linear-provider/dist/` via webpack

**.planning/codebase/**
- Purpose: GSD codebase analysis documents
- Contains: ARCHITECTURE.md, STRUCTURE.md, TESTING.md, CONVENTIONS.md, etc.
- Used by: /gsd:plan-phase and /gsd:execute-phase commands

## Key File Locations

**Entry Points:**
- `packages/core/src/extension.ts`: Core extension entry, activates on startup
- `packages/core/dist/extension.js`: Compiled core extension (loaded by VS Code)
- `packages/linear-provider/src/extension.ts`: Linear provider entry
- `packages/linear-provider/dist/extension.js`: Compiled linear provider

**Configuration:**
- `packages/core/package.json`: Core extension manifest, commands, VS Code metadata
- `packages/linear-provider/package.json`: Linear provider manifest, configuration schema
- `packages/core/tsconfig.json`: TypeScript compiler options (strict mode enabled)
- `packages/linear-provider/tsconfig.json`: TypeScript compiler options

**Interfaces & Contracts:**
- `packages/core/src/issues/tracker.ts`: IssueTracker interface, Issue data model
- `packages/linear-provider/src/linearTracker.ts`: LinearTracker implementation, issue mapping

**Core Logic:**
- `packages/core/src/issues/providerRegistry.ts`: Provider discovery, validation, selection
- `packages/core/src/setup/setupWizard.ts`: Multi-step setup flow (Linear + Google Drive)
- `packages/linear-provider/src/linearTracker.ts`: Linear API client wrapper

**Testing:**
- `packages/core/src/test/extension.test.ts`: Test suite (placeholder)

## Naming Conventions

**Files:**
- TypeScript source: camelCase (e.g., `linearTracker.ts`, `providerRegistry.ts`, `setupWizard.ts`)
- Entry files: `extension.ts` (VS Code convention)
- Test files: `[module].test.ts` (standard Jest/Mocha pattern)

**Directories:**
- Feature/domain-based organization: `issues/`, `setup/`, `test/`
- No "utils" or "helpers" directories yet
- Lowercase with kebab-case for multi-word (not present, but would apply)

**Classes:**
- PascalCase for class names (e.g., `LinearTracker`, `IssueTrackerRegistry`)
- Implements interface pattern (e.g., LinearTracker implements IssueTracker)

**Interfaces:**
- PascalCase with "I" prefix NOT used (e.g., `IssueTracker` not `IIssueTracker`)
- Named by responsibility (e.g., IssueTracker, Issue)

**Functions:**
- camelCase for exported functions (e.g., `activate()`, `deactivate()`, `runSetupWizard()`)
- camelCase for private functions (e.g., `mapLinearIssueToIssue()`)

**Variables:**
- camelCase for local variables
- KNOWN_PROVIDERS for constants (SCREAMING_SNAKE_CASE)

## Where to Add New Code

**New Provider Implementation:**
- Primary code: Create new directory `packages/[provider-name-provider]/`
- Required files:
  - `src/extension.ts`: Entry point that exports IssueTracker API
  - `src/[provider-name].ts`: Implementation of IssueTracker interface
  - `package.json`: Extension manifest with configuration schema
  - `tsconfig.json`: Copy from linear-provider
  - `webpack.config.js`: Copy from linear-provider
- Registration: Add provider ID to KNOWN_PROVIDERS array in `packages/core/src/issues/providerRegistry.ts` line 4-10
- Contract: Must implement all methods from `packages/core/src/issues/tracker.ts` IssueTracker interface

**New Setup Step:**
- Location: Add function to `packages/core/src/setup/setupWizard.ts`
- Pattern: Follow setupLinear() and setupGoogleDriveMCP() functions
- Call from: runSetupWizard() function in proper sequence
- UI: Use vscode.window.showInformationMessage() and showInputBox() for UX

**New Command:**
- Location: `packages/core/src/extension.ts` activate() function
- Steps:
  1. Add command definition to package.json contributes.commands (line 15-36)
  2. Register command via vscode.commands.registerCommand() in activate()
  3. Add to context.subscriptions array (line 62)
- Access providers via trackerRegistry.selectProvider() or trackerRegistry.getProvider()

**New Utility Function:**
- For reusable logic: Add to appropriate module (e.g., new file in `src/utils/` if not domain-specific)
- For provider-specific: Keep in provider's implementation file
- For setup-related: Add to `packages/core/src/setup/setupWizard.ts` as private function

**Tests:**
- Location: `packages/core/src/test/` for core extension
- Pattern: Use Mocha + assert (current pattern)
- Compile: `npm run compile-tests` generates to `out/` directory

## Special Directories

**dist/ directories:**
- Purpose: Compiled JavaScript output from TypeScript + webpack
- Generated: Yes (created by webpack build process)
- Committed: No (ignored via .gitignore)
- Rebuild: `npm run compile` or `npm run watch`
- Entry point: webpack bundles `src/extension.ts` → `dist/extension.js`

**node_modules/**
- Purpose: npm dependencies
- Generated: Yes (created by npm install)
- Committed: No (.gitignore)
- Install: Run `npm install` in root directory

**.planning/ directories:**
- Purpose: GSD phase planning and codebase documentation
- Generated: Yes (created by /gsd commands)
- Committed: Yes (part of development workflow)
- Structure: `.planning/codebase/` for analysis docs, `.planning/phases/` for plans

**.llms/ directories:**
- Purpose: LLM context files and project rules
- Contains: `project-rules.md` loaded by extension
- Structure: User-managed, loaded from workspace root
- Also loaded from: `~/.llms/personal-rules.md` (home directory)

**dist/ and out/ (generated):**
- `packages/*/dist/`: Webpack compiled output
- `out/`: TypeScript test compilation output
- Both should be in .gitignore

---

*Structure analysis: 2026-01-24*
