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