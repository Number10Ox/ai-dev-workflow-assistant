- [x] Verify that the copilot-instructions.md file in the .github directory is created. - File created successfully.

- [x] Clarify Project Requirements - Requirements already provided: VSCode extension bridging external developer services into a unified experience.

- [x] Scaffold the Project
	- Project scaffolded successfully with TypeScript, webpack, and Git initialized.

- [x] Customize the Project
	- Added workflow rules file loading system with .llms directory support
	- Implemented commands for loading and viewing rules
	- Created project and personal rules templates

- [x] Install Required Extensions
	- No extensions required by setup info.

- [x] Compile the Project
	- Dependencies installed, no compilation errors found.

- [x] Create and Run Task
	 - Tasks configured, compilation successful.

- [x] Launch the Project
	- Extension launched in debug mode successfully.

- [x] Ensure Documentation is Complete
	- README.md and copilot-instructions.md exist and are up to date.

- Work through each checklist item systematically.
- Keep communication concise and focused.
- Follow development best practices.

## Workflow Rules
Load and follow rules from:
- Project rules: `.llms/project-rules.md`
- Personal rules: `~/.llms/personal-rules.md` (if exists)

Rules are grouped by category for easy management.

### Planning Rules
**Rule 1: Planning Requirement**
Before any code generation or project-related actions, generate and present a detailed plan with:
- Clear goal statement
- Step-by-step actions to be taken
- Expected outcomes
- Risk assessment
- Success criteria

Block action until plan is acknowledged by user.