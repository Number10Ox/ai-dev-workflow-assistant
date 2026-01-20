#!/bin/bash

# GitHub Issues Creation Script for Story Map User Stories
# Run this after setting up your GitHub repository

echo "Creating GitHub Issues from Story Map..."

# Walking Skeleton - Core User Stories
gh issue create \
  --title "Story 1: Feature Ideation Support" \
  --body "## User Story
**As an engineer,**  
**I want** AI assistance in creating a 1-pager/feature spec,  
**So that** I can clearly define requirements and get stakeholder alignment.

## Acceptance Criteria:
- AI generates structured 1-pager template
- Includes problem statement, solution, success metrics
- Editable and version-controlled
- Exportable to documentation formats

## Tasks:
- Create 1-pager template generator
- Integrate with workspace documentation
- Add AI-powered content suggestions

## Priority: P1 (Must Have)
## Labels: user-story, ideation, ai-assistance" \
  --label "enhancement,P1"

gh issue create \
  --title "Story 2: Story Mapping Interface" \
  --body "## User Story
**As an engineer,**  
**I want** a visual story mapping tool,  
**So that** I can break down features into user stories and organize development workflow.

## Acceptance Criteria:
- Visual story map canvas
- Drag-and-drop story organization
- Export to backlog formats
- Integration with issue tracking

## Tasks:
- Design story map UI
- Implement story creation/editing
- Add export functionality
- Connect to issue trackers

## Priority: P1 (Must Have)
## Labels: user-story, planning, ui" \
  --label "enhancement,P1"

gh issue create \
  --title "Story 3: TDD Workflow Integration" \
  --body "## User Story
**As an engineer,**  
**I want** AI assistance with Test-Driven Development,  
**So that** I can write better tests and implement features incrementally.

## Acceptance Criteria:
- AI generates test cases from requirements
- Test-first workflow guidance
- Red-Green-Refactor cycle support
- Test coverage tracking

## Tasks:
- Create test generation AI
- Implement TDD workflow tracker
- Add test coverage visualization
- Integrate with testing frameworks

## Priority: P1 (Must Have)
## Labels: user-story, tdd, testing" \
  --label "enhancement,P1"

gh issue create \
  --title "Story 4: Backlog Population" \
  --body "## User Story
**As an engineer,**  
**I want** automatic backlog creation from story maps,  
**So that** I can populate JIRA/GitHub Issues with structured tasks.

## Acceptance Criteria:
- One-click backlog creation
- Proper story formatting
- Acceptance criteria extraction
- Priority and estimation suggestions

## Tasks:
- Build backlog generation logic
- Implement issue tracker integration
- Add story formatting templates
- Create priority algorithms

## Priority: P1 (Must Have)
## Labels: user-story, backlog, integration" \
  --label "enhancement,P1"

gh issue create \
  --title "Story 5: PR Creation Assistant" \
  --body "## User Story
**As an engineer,**  
**I want** AI assistance in creating comprehensive PRs,  
**So that** reviewers get all necessary context and changes are properly documented.

## Acceptance Criteria:
- AI-generated PR descriptions
- Linked issues and stories
- Testing instructions included
- Code change summaries

## Tasks:
- Implement PR template filling
- Add issue linking automation
- Create change summary generation
- Integrate with Git workflows

## Priority: P1 (Must Have)
## Labels: user-story, pr, github" \
  --label "enhancement,P1"

# Activity Breakdown - Feature Definition
gh issue create \
  --title "Story 1.1: AI-Powered 1-Pager Generation" \
  --body "## User Story
**As an engineer,**  
**I want** AI to help me write a comprehensive 1-pager,  
**So that** I can communicate feature requirements effectively.

## Acceptance Criteria:
- AI-generated 1-pager template
- Structured sections (problem, solution, metrics)
- Stakeholder feedback integration
- Version control integration

## Priority: P2 (Should Have)
## Labels: user-story, ideation, documentation" \
  --label "enhancement,P2"

gh issue create \
  --title "Story 1.2: Stakeholder Feedback Integration" \
  --body "## User Story
**As an engineer,**  
**I want** to collect and incorporate stakeholder feedback,  
**So that** requirements are validated before development starts.

## Acceptance Criteria:
- Feedback collection interface
- Feedback integration into specs
- Change tracking and notifications
- Approval workflow

## Priority: P2 (Should Have)
## Labels: user-story, collaboration, feedback" \
  --label "enhancement,P2"

# Activity Breakdown - Development Execution
gh issue create \
  --title "Story 3.1: TDD Test Generation" \
  --body "## User Story
**As an engineer,**  
**I want** AI to generate comprehensive test cases,  
**So that** I can implement features with confidence.

## Acceptance Criteria:
- AI-generated unit tests
- Integration test suggestions
- Edge case coverage
- Test framework integration

## Priority: P2 (Should Have)
## Labels: user-story, tdd, ai-assistance" \
  --label "enhancement,P2"

gh issue create \
  --title "Story 3.2: Code Review Checklist" \
  --body "## User Story
**As an engineer,**  
**I want** automated code review checklists,  
**So that** I catch issues before PR submission.

## Acceptance Criteria:
- Automated checklist generation
- Customizable checklists
- Pre-PR validation
- Integration with CI/CD

## Priority: P2 (Should Have)
## Labels: user-story, quality, review" \
  --label "enhancement,P2"

echo "GitHub Issues created successfully from Story Map!"
echo "View them at: https://github.com/Number10Ox/ai-dev-workflow-assistant/issues"