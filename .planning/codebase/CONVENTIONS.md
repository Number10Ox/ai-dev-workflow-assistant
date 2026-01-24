# Coding Conventions

**Analysis Date:** 2026-01-24

## Naming Patterns

**Files:**
- Lowercase with camelCase for source files: `extension.ts`, `setupWizard.ts`, `linearTracker.ts`, `providerRegistry.ts`
- Test files follow pattern: `[name].test.ts`
- PascalCase for class names within files

**Functions:**
- camelCase for function names: `activate()`, `deactivate()`, `loadWorkflowRules()`, `viewWorkflowRules()`, `createIssue()`, `updateIssue()`
- Async functions: Use `async` keyword, return `Promise<T>`
- Helper/private functions: Prefixed with explicit private methods or underscore convention within classes
- Example from `src/extension.ts`: `loadWorkflowRules()`, `viewWorkflowRules()` are helper functions outside main activate function

**Variables:**
- camelCase for variable declarations: `const apiKey`, `const tracker`, `const workspaceFolder`, `const linearConfigured`
- Constants: PascalCase for exported constants or array constants: `KNOWN_PROVIDERS` in `src/issues/providerRegistry.ts`
- Boolean variables: Prefix with `is` or descriptive adjective: `linearConfigured`, `gdriveConfigured`, `hasProviders()`

**Types/Interfaces:**
- PascalCase for interfaces and types: `Issue`, `IssueTracker`, `SetupStatus`, `IssueTrackerRegistry`
- Interface naming convention: `I[Name]` is NOT used; plain `IssueTracker` is preferred
- Example from `src/issues/tracker.ts`:
  ```typescript
  export interface Issue {
    id: string;
    title: string;
    description: string;
    status: string;
    assignee?: string;
    labels?: string[];
    url?: string;
  }

  export interface IssueTracker {
    createIssue(title: string, description: string, labels?: string[]): Promise<Issue>;
    updateIssue(id: string, updates: Partial<Issue>): Promise<Issue>;
    getIssue(id: string): Promise<Issue>;
    listIssues(status?: string): Promise<Issue[]>;
  }
  ```

## Code Style

**Formatting:**
- No explicit Prettier configuration file; relies on ESLint for code style
- Indentation: Using 2 spaces (visible in tsconfig.json and source files)
- Line endings: Unix-style (LF)
- Trailing semicolons: Required (enforced by ESLint)

**Linting:**
- Tool: ESLint with `typescript-eslint` plugin
- Config file: `/eslint.config.mjs` (ESLint v9 flat config format)
- Key rules enforced:
  - `@typescript-eslint/naming-convention`: Import names must be camelCase or PascalCase
  - `curly`: Require braces for all control structures (warn level)
  - `eqeqeq`: Require strict equality (`===` and `!==`, warn level)
  - `no-throw-literal`: Don't throw plain strings, use Error objects (warn level)
  - `semi`: Require semicolons at end of statements (warn level)
- Command: `npm run lint` or `npm run lint:core`

## Import Organization

**Order:**
1. Node.js core modules: `import * as fs from 'fs'`, `import * as path from 'path'`, `import * as vscode from 'vscode'`
2. Third-party libraries: `import { LinearClient } from '@linear/sdk'`
3. Local project imports: `import { IssueTracker } from './issues/tracker'`, `import { runSetupWizard } from './setup/setupWizard'`
4. Example from `src/extension.ts`:
   ```typescript
   import * as fs from 'fs';
   import * as path from 'path';
   import * as vscode from 'vscode';

   import { IssueTrackerRegistry } from './issues/providerRegistry';
   import { runSetupWizard } from './setup/setupWizard';
   ```

**Path Aliases:**
- Not used; relative imports from current directory or explicit relative paths with `./`
- Pattern: `import { X } from './relative/path'`

## Error Handling

**Patterns:**
- Try-catch blocks with specific error handling
- Throw `Error` objects with descriptive messages, never throw literals
- Example from `src/issues/providerRegistry.ts`:
  ```typescript
  try {
    if (!ext.isActive) {
      await ext.activate();
    }
    // ...
  } catch (error) {
    console.error(`Failed to activate provider ${providerId}:`, error);
  }
  ```
- VSCode-specific: Use `vscode.window.showErrorMessage()` for user-facing errors
- Silent catch blocks are acceptable when error is not critical: `catch { return false; }`

## Logging

**Framework:** console (console.log, console.error)

**Patterns:**
- Use `console.log()` for informational messages: `console.log('Loaded project workflow rules')`
- Use `console.error()` for error conditions: `console.error('Error loading workflow rules:', error)`
- Include context in log messages: `console.log('Registered issue tracker provider: ${providerId}')`
- Example from `src/issues/providerRegistry.ts`:
  ```typescript
  console.log('All extensions:', vscode.extensions.all.map(e => e.id));
  console.log(`Provider ${providerId} not installed`);
  console.error(`Failed to activate provider ${providerId}:`, error);
  ```

## Comments

**When to Comment:**
- Minimal code comments; prefer self-documenting code with clear function names
- Comments used to explain non-obvious logic or business requirements
- TODO comments for future work: `// TODO: Integrate with Copilot API when available`
- Example from `src/extension.ts`:
  ```typescript
  // Load workflow rules on activation
  loadWorkflowRules();

  // This method is called when your extension is activated
  export async function activate(context: vscode.ExtensionContext) {
  ```

**JSDoc/TSDoc:**
- Not used systematically in codebase; minimal documentation strings
- Export statements may include brief descriptions when needed

## Function Design

**Size:** Functions are kept focused; average 10-30 lines for utility functions, up to 50 lines for orchestration functions

**Parameters:**
- Explicit parameter types with TypeScript
- Optional parameters use `?` notation: `status?: string`, `id?: string`
- No object spreading or destructuring in function signatures (explicit params)
- Example from `src/issues/tracker.ts`:
  ```typescript
  async createIssue(title: string, description: string, labels?: string[]): Promise<Issue>
  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue>
  ```

**Return Values:**
- All async functions explicitly return `Promise<T>`
- Public API methods have clear return types
- Early returns used to avoid deep nesting: `if (!value) { return; }` or `if (!value) { return undefined; }`
- Null/undefined returned for "not found" cases: `return undefined;`

## Module Design

**Exports:**
- Named exports for interfaces, classes, and functions
- Example from `src/issues/tracker.ts`:
  ```typescript
  export interface Issue { ... }
  export interface IssueTracker { ... }
  ```
- Single default export only for `activate()` and `deactivate()` in extension.ts files
- Example from `src/extension.ts`: `export async function activate(...)` and `export function deactivate() {}`

**Barrel Files:**
- Not used; imports are explicit to specific modules
- Each file has clear responsibility

## TypeScript Configuration

**Type Safety:**
- `strict: true` enabled in `tsconfig.json` (line 10)
- Target: ES2022
- Module: Node16
- Source maps enabled for debugging

**Async/Await:**
- Async/await preferred over Promise chains
- All async operations explicitly marked as async
- Error handling with try-catch for async operations

---

*Convention analysis: 2026-01-24*
