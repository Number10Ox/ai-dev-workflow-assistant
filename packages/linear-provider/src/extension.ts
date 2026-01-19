import * as vscode from 'vscode';
import { LinearTracker, IssueTracker, Issue } from './linearTracker';

let tracker: LinearTracker | undefined;

export function activate(context: vscode.ExtensionContext): IssueTracker | undefined {
  console.log('Linear Tracker Provider is now active');

  const apiKey = vscode.workspace
    .getConfiguration('linearTrackerProvider')
    .get<string>('apiKey');

  if (apiKey) {
    tracker = new LinearTracker(apiKey);
    console.log('Linear tracker initialized');
  } else {
    console.log('Linear API key not configured');
  }

  // Listen for configuration changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('linearTrackerProvider.apiKey')) {
        const newApiKey = vscode.workspace
          .getConfiguration('linearTrackerProvider')
          .get<string>('apiKey');

        if (newApiKey) {
          tracker = new LinearTracker(newApiKey);
          console.log('Linear tracker reinitialized with new API key');
        } else {
          tracker = undefined;
          console.log('Linear tracker disabled - no API key');
        }
      }
    })
  );

  // Return the API for other extensions to consume
  return tracker ? {
    createIssue: (title: string, description: string, labels?: string[]) =>
      tracker!.createIssue(title, description, labels),
    updateIssue: (id: string, updates: Partial<Issue>) =>
      tracker!.updateIssue(id, updates),
    getIssue: (id: string) =>
      tracker!.getIssue(id),
    listIssues: (status?: string) =>
      tracker!.listIssues(status),
  } : undefined;
}

export function deactivate() {
  tracker = undefined;
}
