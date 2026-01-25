import * as vscode from 'vscode';
import { LinearTracker, IssueTracker, Issue, IssueCreateInput, IssueFilter } from './linearTracker';

// Re-export types for consumers
export { Issue, IssueCreateInput, IssueFilter } from './linearTracker';

// Define exported API interface
export interface IssueTrackerAPI {
  createIssue(input: IssueCreateInput): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue>;
  getIssue(id: string): Promise<Issue>;
  listIssues(filter?: IssueFilter): Promise<Issue[]>;
  queryByExternalId(externalId: string): Promise<Issue | null>;
}

let tracker: LinearTracker | undefined;

export function activate(context: vscode.ExtensionContext): IssueTrackerAPI | undefined {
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
    createIssue: (input: IssueCreateInput) =>
      tracker!.createIssue(input),
    updateIssue: (id: string, updates: Partial<Issue>) =>
      tracker!.updateIssue(id, updates),
    getIssue: (id: string) =>
      tracker!.getIssue(id),
    listIssues: (filter?: IssueFilter) =>
      tracker!.listIssues(filter),
    queryByExternalId: (externalId: string) =>
      tracker!.queryByExternalId(externalId),
  } : undefined;
}

export function deactivate() {
  tracker = undefined;
}
