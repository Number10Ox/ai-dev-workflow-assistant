# Testing Patterns

**Analysis Date:** 2026-01-24

## Test Framework

**Runner:**
- VSCode Test CLI (@vscode/test-cli v0.0.12) - official test runner for VS Code extensions
- Test runner uses Mocha under the hood (evidenced by `@types/mocha` dependency)
- Config file: Embedded in `package.json` with `vscode-test` command
- Electron test environment via `@vscode/test-electron` (v2.5.2)

**Assertion Library:**
- Node.js built-in `assert` module
- Example from `packages/core/src/test/extension.test.ts`:
  ```typescript
  import * as assert from 'assert';
  assert.strictEqual(-1, [1, 2, 3].indexOf(5));
  ```

**Run Commands:**
```bash
npm test                        # Run all tests (runs: vscode-test)
npm run pretest                 # Compile tests and lint before test
npm run compile-tests           # Compile TypeScript tests to out/
npm run watch-tests             # Watch and compile tests
```

## Test File Organization

**Location:**
- Co-located with source code in test subdirectory: `packages/core/src/test/`
- Test files live alongside source but in dedicated `test/` folder

**Naming:**
- Pattern: `[name].test.ts`
- Example: `extension.test.ts` for testing `extension.ts`

**Structure:**
```
packages/core/
├── src/
│   ├── extension.ts
│   ├── issues/
│   ├── setup/
│   └── test/
│       └── extension.test.ts
```

## Test Structure

**Suite Organization:**
```typescript
suite('Extension Test Suite', () => {
  vscode.window.showInformationMessage('Start all tests.');

  test('Sample test', () => {
    assert.strictEqual(-1, [1, 2, 3].indexOf(5));
    assert.strictEqual(-1, [1, 2, 3].indexOf(0));
  });
});
```

**Patterns:**
- Using Mocha's `suite()` function to define test suites
- Using Mocha's `test()` function to define individual tests
- VSCode window API available in tests (`vscode.window.showInformationMessage()`)
- Setup/teardown hooks available but not currently used (Mocha `before()`, `after()`, `beforeEach()`, `afterEach()`)

## Mocking

**Framework:** Not explicitly configured in codebase

**Patterns:**
- Current tests do not demonstrate mocking patterns
- Direct assertions on Node.js primitives (Array.indexOf())
- VSCode API calls not mocked in sample test (showing UI message directly in test suite)

**What to Mock:**
- External API calls (Linear GraphQL API would be a candidate for mocking)
- VSCode extension APIs (window.showInformationMessage, workspace.getConfiguration)
- File system operations (fs.readFileSync, fs.writeFileSync)

**What NOT to Mock:**
- Built-in Node.js assertions
- Array/Object operations for unit testing
- Core business logic without external dependencies

## Fixtures and Factories

**Test Data:**
- Not currently used in existing tests
- Would need to create fixtures for:
  - Issue objects matching `Issue` interface
  - Linear API responses
  - VSCode configuration objects

**Location:**
- Recommended: `packages/core/src/test/fixtures/` for test data files
- Recommended: `packages/core/src/test/factories.ts` for factory functions

## Coverage

**Requirements:** Not enforced

**View Coverage:**
- No coverage configuration currently set up
- To add: Would require Istanbul/nyc tool configuration

## Test Types

**Unit Tests:**
- Scope: Individual functions and classes in isolation
- Current approach: Direct assertions on return values
- Example: Testing string matching, array indexOf operations
- Should cover: IssueTracker methods, SetupWizard functions, ProviderRegistry logic

**Integration Tests:**
- Scope: Multiple components working together
- Current gaps: No integration tests for extension activation
- Candidates: Extension activation → ProviderRegistry discovery → tracker selection flow
- Would require mocking VSCode APIs and file system

**E2E Tests:**
- Framework: Not explicitly used, but VSCode Test CLI supports E2E scenarios
- Current absence: No end-to-end tests exercising full extension workflows
- Candidates for E2E:
  - Full setup wizard flow with file system operations
  - Issue creation workflow from extension command to Linear API
  - Configuration persistence and reload

## Common Patterns

**Async Testing:**
```typescript
// Not yet demonstrated in test files
// Pattern would be:
test('async operation', async () => {
  const result = await someAsyncFunction();
  assert.strictEqual(result, expectedValue);
});
```

**Error Testing:**
```typescript
// Not yet demonstrated in test files
// Pattern would be:
test('throws on invalid input', () => {
  assert.throws(
    () => someFunction(null),
    /Expected error message/
  );
});

// For async:
test('rejects on failure', async () => {
  const promise = someAsyncFunction();
  await assert.rejects(promise, /error message/);
});
```

## Test Gaps and Recommendations

**Currently Untested:**
- Linear API integration (createIssue, updateIssue, getIssue, listIssues)
- IssueTrackerRegistry.discoverProviders() and provider detection
- SetupWizard flow and all its branches
- Extension activation and command registration
- File system operations in setupWizard
- Error handling paths

**Priority Test Additions:**
1. **High:** IssueTracker interface implementations (mock Linear API responses)
2. **High:** ProviderRegistry discovery and validation logic
3. **Medium:** SetupWizard validation input and error paths
4. **Medium:** Extension activation and deactivation
5. **Low:** VSCode window message display calls

## Build and Compilation

**Pre-test Compilation:**
- `npm run pretest` runs: compile tests + compile + lint
- `npm run compile-tests` → `tsc -p . --outDir out` (compiles TypeScript tests to out/)
- TypeScript configuration from tsconfig.json (strict mode enabled)

---

*Testing analysis: 2026-01-24*
