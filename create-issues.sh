#!/bin/bash

# GitHub Issues Creation Script for AI Dev Workflow Assistant
# Run this after setting up your GitHub repository

# Prerequisites:
# 1. Install GitHub CLI: brew install gh (on macOS)
# 2. Authenticate: gh auth login
# 3. Set your repository: cd to your repo directory

echo "Creating GitHub Issues from Implementation Plan..."

# Phase 1: Core Rules System
gh issue create \
  --title "Phase 1.1: Define Rule Schema and Validation" \
  --body "## Description
Define the complete rule schema with categories (planning, coding, git, issues, ai-behavior, quality).

## Tasks
- Create TypeScript interfaces for rule structure
- Implement rule validation logic
- Add rule conflict resolution
- Create rule inheritance system (project → personal → global)

## Acceptance Criteria
- Rule schema supports all 6 categories
- Validation prevents invalid rules
- Inheritance works correctly
- Unit tests for validation logic

## Labels
phase-1, rules-system, enhancement" \
  --label "enhancement,phase-1"

gh issue create \
  --title "Phase 1.2: Rule Editor Webview Interface" \
  --body "## Description
Create a visual rule editor using VSCode webview panel.

## Tasks
- Design webview UI with React/Vue
- Implement rule CRUD operations
- Add template system for common rules
- Integrate with file system for persistence

## Acceptance Criteria
- Webview opens from command palette
- Can create/edit/delete rules visually
- Rules persist to .llms files
- Clean, intuitive interface

## Labels
phase-1, ui, rules-system" \
  --label "enhancement,phase-1"

# Phase 2: AI Chat Foundation
gh issue create \
  --title "Phase 2.1: Webview Chat Panel" \
  --body "## Description
Implement the core AI chat interface using VSCode webview.

## Tasks
- Create chat webview panel
- Implement message input/output
- Add conversation history storage
- Style with modern UI

## Acceptance Criteria
- Chat panel opens from command
- Messages display correctly
- History persists across sessions
- Responsive design

## Labels
phase-2, chat, ui" \
  --label "enhancement,phase-2"

gh issue create \
  --title "Phase 2.2: Context Integration and Rule Application" \
  --body "## Description
Integrate chat with development context and apply workflow rules.

## Tasks
- Extract context from open files/editors
- Apply workflow rules to chat responses
- Implement rule filtering for AI suggestions
- Add context-aware prompts

## Acceptance Criteria
- Chat understands current code context
- Rules filter inappropriate suggestions
- Context displayed in chat
- Rules applied in real-time

## Labels
phase-2, chat, ai, rules-system" \
  --label "enhancement,phase-2"

# Phase 3: GitHub Integration
gh issue create \
  --title "Phase 3.1: GitHub API Integration" \
  --body "## Description
Set up GitHub API client for repository operations.

## Tasks
- Implement GitHub API authentication
- Create API client wrapper
- Add rate limiting and error handling
- Test with repository operations

## Acceptance Criteria
- Authenticated API calls work
- Proper error handling
- Rate limits respected
- TypeScript types for API responses

## Labels
phase-3, github, api" \
  --label "enhancement,phase-3"

gh issue create \
  --title "Phase 3.2: PR Creation Assistant" \
  --body "## Description
Build PR creation workflow with template filling.

## Tasks
- Extract PR template from rules
- Pre-fill PR with context
- Validate PR against rules
- Submit PR via API

## Acceptance Criteria
- PR template auto-filled
- Rule validation prevents invalid PRs
- Branch/commit validation
- Success/error feedback

## Labels
phase-3, github, pr, workflow" \
  --label "enhancement,phase-3"

# Phase 4: Issue Tracking Integration
gh issue create \
  --title "Phase 4.1: Abstract Issue Tracker Interface" \
  --body "## Description
Create abstraction layer for multiple issue tracking systems.

## Tasks
- Define common interface for issue trackers
- Implement adapter pattern
- Add configuration for different systems
- Create mock implementation for testing

## Acceptance Criteria
- Interface supports CRUD operations
- Easy to add new trackers
- Configuration-driven
- Well-documented API

## Labels
phase-4, issues, architecture" \
  --label "enhancement,phase-4"

gh issue create \
  --title "Phase 4.2: GitHub Issues Adapter" \
  --body "## Description
Implement GitHub Issues integration.

## Tasks
- Create GitHub Issues adapter
- Implement issue CRUD operations
- Add label and milestone support
- Integrate with chat context

## Acceptance Criteria
- Create issues from chat
- Link issues to code changes
- Update issue status
- Search and filter issues

## Labels
phase-4, issues, github" \
  --label "enhancement,phase-4"

# Phase 5: Advanced Features
gh issue create \
  --title "Phase 5.1: Plugin Architecture" \
  --body "## Description
Make the system extensible with plugins.

## Tasks
- Define extension points
- Create plugin loading system
- Add plugin configuration
- Document plugin development

## Acceptance Criteria
- Third-party plugins can extend functionality
- Safe plugin loading
- Configuration management
- Developer documentation

## Labels
phase-5, architecture, extensibility" \
  --label "enhancement,phase-5"

# Phase 6: Polish and Testing
gh issue create \
  --title "Phase 6.1: Comprehensive Testing" \
  --body "## Description
Add thorough testing across the application.

## Tasks
- Unit tests for all components
- Integration tests for workflows
- E2E tests for critical paths
- Performance testing

## Acceptance Criteria
- >80% code coverage
- All critical paths tested
- CI/CD pipeline passing
- Performance benchmarks met

## Labels
phase-6, testing, quality" \
  --label "enhancement,phase-6"

echo "GitHub Issues created successfully!"
echo "View them at: https://github.com/YOUR_USERNAME/YOUR_REPO/issues"