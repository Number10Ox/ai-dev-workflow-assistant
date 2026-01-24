# Technology Stack

**Analysis Date:** 2026-01-24

## Languages

**Primary:**
- TypeScript 5.9.3 - Used across core extension and all provider packages

**Secondary:**
- JavaScript - Webpack configuration and ESLint config (eslint.config.mjs, webpack.config.js)

## Runtime

**Environment:**
- Node.js - VS Code extension runtime via Node16 module format

**Package Manager:**
- npm - with workspaces support for monorepo structure
- Lockfile: package-lock.json present

## Frameworks

**Core:**
- VS Code Extension API 1.108.1+ - Main platform for extension development
- webpack 5.104.1 - Module bundler for extension code

**Build/Dev:**
- ts-loader 9.5.4 - TypeScript loader for webpack
- TypeScript 5.9.3 - Language compiler and type checking

## Key Dependencies

**Critical:**
- @linear/sdk 7.0.0 - Linear issue tracker API client (`packages/linear-provider`)
- @types/vscode 1.108.1 - Type definitions for VS Code extension API (all packages)

**Infrastructure:**
- @isaacphi/mcp-gdrive - Model Context Protocol server for Google Drive integration (loaded dynamically via npx)
- webpack-cli 6.0.1 - Webpack command-line interface
- typescript-eslint 8.52.0 - ESLint TypeScript support
- eslint 9.39.2 - JavaScript/TypeScript linter

**Testing:**
- @vscode/test-cli 0.0.12 - VS Code test runner CLI
- @vscode/test-electron 2.5.2 - Electron test runner for extension testing
- @types/mocha 10.0.10 - TypeScript definitions for Mocha test framework
- assert - Node.js built-in assertion library (for tests)

## Configuration

**Environment:**
- TypeScript strict mode enabled across all packages
- ES2022 target and lib configuration
- Node16 module format for compatibility with VS Code extension host

**Build:**
- `webpack.config.js` - Custom configuration for each package (core and linear-provider)
- `tsconfig.json` - TypeScript compiler configuration in each package
- Output: CommonJS2 format with source maps
- Entry point: `src/extension.ts` for each package
- Output path: `dist/extension.js`

**Externals:**
- `vscode` module excluded from webpack bundle (provided by VS Code at runtime)
- Development environment uses ES modules via TypeScript compilation

## Platform Requirements

**Development:**
- VS Code 1.108.1 or higher
- Node.js (version supporting Node16 module format)
- npm for dependency management

**Production:**
- Deployment: VS Code Marketplace (extensions are installed as VS Code extensions)
- Runtime: VS Code with embedded Node.js environment
- Optional: Google Cloud OAuth credentials for Drive MCP integration
- Optional: Linear API key for issue tracking

---

*Stack analysis: 2026-01-24*
