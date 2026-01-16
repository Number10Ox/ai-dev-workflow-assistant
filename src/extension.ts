// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "ai-dev-workflow-assistant" is now active!');

	// Load workflow rules on activation
	loadWorkflowRules();

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('ai-dev-workflow-assistant.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from AI Dev Workflow Assistant!');
	});

	const loadRulesCommand = vscode.commands.registerCommand('ai-dev-workflow-assistant.loadRules', () => {
		loadWorkflowRules();
		vscode.window.showInformationMessage('Workflow rules reloaded!');
	});

	const viewRulesCommand = vscode.commands.registerCommand('ai-dev-workflow-assistant.viewRules', () => {
		viewWorkflowRules();
	});

	context.subscriptions.push(disposable, loadRulesCommand, viewRulesCommand);
}

// This method is called when your extension is deactivated
export function deactivate() {}

async function loadWorkflowRules() {
	try {
		// Load project rules
		const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
		if (workspaceFolder) {
			const projectRulesPath = path.join(workspaceFolder.uri.fsPath, '.llms', 'project-rules.md');
			if (fs.existsSync(projectRulesPath)) {
				const projectRules = fs.readFileSync(projectRulesPath, 'utf8');
				console.log('Loaded project workflow rules');
				// TODO: Integrate with Copilot API when available
			}
		}

		// Load personal rules
		const homeDir = process.env.HOME || process.env.USERPROFILE;
		if (homeDir) {
			const personalRulesPath = path.join(homeDir, '.llms', 'personal-rules.md');
			if (fs.existsSync(personalRulesPath)) {
				const personalRules = fs.readFileSync(personalRulesPath, 'utf8');
				console.log('Loaded personal workflow rules');
				// TODO: Integrate with Copilot API when available
			}
		}
	} catch (error) {
		console.error('Error loading workflow rules:', error);
	}
}

async function viewWorkflowRules() {
	const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
	if (!workspaceFolder) {
		vscode.window.showErrorMessage('No workspace folder open');
		return;
	}

	const rulesPath = path.join(workspaceFolder.uri.fsPath, '.llms', 'project-rules.md');
	if (fs.existsSync(rulesPath)) {
		const document = await vscode.workspace.openTextDocument(rulesPath);
		await vscode.window.showTextDocument(document);
	} else {
		vscode.window.showInformationMessage('No project rules file found. Create .llms/project-rules.md to get started.');
	}
}
